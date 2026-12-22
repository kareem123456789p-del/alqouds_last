const crypto = require('crypto');
const bcrypt = require('bcrypt');
const db = require('../db');

const isProductionCookie = () =>
    process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT === 'production';

// Lazy idempotent table bootstrap so fresh or unmigrated DBs work seamlessly
let sessionsTableReady = null;

function ensureSessionsTable() {
    if (!sessionsTableReady) {
        sessionsTableReady = (async () => {
            await db.query(`
                CREATE TABLE IF NOT EXISTS user_sessions (
                    token               VARCHAR(128) PRIMARY KEY,
                    user_id             INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
                    registration_number VARCHAR(100) NOT NULL,
                    name                VARCHAR(255),
                    role                VARCHAR(100) NOT NULL DEFAULT 'EMPLOYEE',
                    assigned_branch_id  INTEGER,
                    active_branch_id    INTEGER,
                    permissions         JSONB NOT NULL DEFAULT '[]'::jsonb,
                    created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    expires_at          TIMESTAMPTZ NOT NULL
                )
            `);
            await db.query(`CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions (expires_at)`);
            await db.query(`CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions (user_id)`);
        })().catch((err) => {
            sessionsTableReady = null;
            throw err;
        });
    }
    return sessionsTableReady;
}

/**
 * Retrieve an active (non-expired) session from PostgreSQL by token.
 * Expired sessions are deleted automatically.
 */
async function getSession(token) {
    if (!token) return null;
    await ensureSessionsTable();

    const [rows] = await db.query(
        `SELECT token, user_id, registration_number, name, role,
                assigned_branch_id, active_branch_id, permissions,
                created_at, expires_at
         FROM user_sessions
         WHERE token = $1`,
        [token]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    const expiresAtMs = new Date(row.expires_at).getTime();

    if (Date.now() > expiresAtMs) {
        await db.query('DELETE FROM user_sessions WHERE token = $1', [token]).catch(() => {});
        return null;
    }

    let perms = row.permissions || [];
    if (typeof perms === 'string') {
        try { perms = JSON.parse(perms); } catch (_e) { perms = []; }
    }

    return {
        token: row.token,
        userId: row.user_id,
        registration_number: row.registration_number,
        name: row.name,
        role: row.role,
        assigned_branch_id: row.assigned_branch_id,
        active_branch_id: row.active_branch_id,
        permissions: Array.isArray(perms) ? perms : [],
        createdAt: new Date(row.created_at).getTime(),
        expiresAt: expiresAtMs
    };
}

/**
 * Delete all persisted sessions (used by test helpers).
 */
async function clearAllSessions() {
    try {
        await ensureSessionsTable();
        await db.query('DELETE FROM user_sessions');
    } catch (err) {
        // Non-fatal if DB is not yet provisioned during test teardown
        console.error('clearAllSessions warning:', err.message);
    }
}

/**
 * POST /api/auth/login
 * Validates credentials against db and persists a session token in PostgreSQL.
 */
const login = async (req, res) => {
    try {
        const { registration_number, password, remember } = req.body;

        if (!registration_number || !password) {
            return res.status(400).json({ success: false, error: 'Registration number and password are required.' });
        }

        // Fetch user by registration_number
        const [users] = await db.query('SELECT * FROM staff WHERE registration_number = $1', [registration_number]);

        if (users.length === 0) {
            return res.status(401).json({ success: false, error: 'Invalid credentials. Please check your registration number and password.' });
        }

        const user = users[0];

        if (user.status && user.status !== 'active') {
            return res.status(401).json({ success: false, error: 'User account is not active.' });
        }

        if (!user.password_hash) {
            return res.status(401).json({ success: false, error: 'User does not have a password set.' });
        }

        // Validate password using bcrypt
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials. Please check your registration number and password.' });
        }

        // Fetch permissions
        const [permsResult] = await db.query('SELECT permission_key FROM staff_permissions WHERE staff_id = $1', [user.id]);
        const permissions = permsResult.map(p => p.permission_key);

        // Generate session token
        const token = crypto.randomBytes(32).toString('hex');
        const maxAge = remember ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000; // 7 days or 1 day
        const expiresAt = new Date(Date.now() + maxAge);
        const displayName = user.staff_name || user.emp_name || user.full_name || user.name || user.username || user.display_name || null;
        const userRole = user.role || 'EMPLOYEE';

        console.log(`[LOGIN DEBUG] User: ${user.name} (${user.registration_number}), Assigned Branch ID: ${user.branch_id}`);

        await ensureSessionsTable();
        await db.query(
            `INSERT INTO user_sessions
                (token, user_id, registration_number, name, role, assigned_branch_id, active_branch_id, permissions, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
            [
                token,
                user.id,
                user.registration_number,
                displayName,
                userRole,
                user.branch_id,
                user.branch_id,
                JSON.stringify(permissions),
                expiresAt
            ]
        );

        // Opportunistic non-blocking cleanup of expired sessions
        db.query('DELETE FROM user_sessions WHERE expires_at <= CURRENT_TIMESTAMP').catch(() => {});

        // Set HTTP-only cookie
        res.cookie('session_token', token, {
            httpOnly: true,
            secure: isProductionCookie(),
            sameSite: 'lax',
            maxAge: maxAge,
            path: '/'
        });

        // Role-based redirect: ADMIN → admin dashboard, all others → main operational system
        const upperRole = userRole.toUpperCase();
        const isAdmin = (upperRole === 'ADMIN' || upperRole === 'SUPER ADMIN');
        const redirectUrl = isAdmin ? '/dashboard' : '/index.html';

        res.json({
            success: true,
            message: 'Login successful',
            role: userRole,
            redirect: redirectUrl
        });

    } catch (err) {
        console.error('Auth error:', err);
        res.status(500).json({ success: false, error: 'Internal server error.' });
    }
};

/**
 * GET /api/auth/check
 * Validates the current session token against PostgreSQL.
 * Always fetches LIVE permissions and role from the database
 * so that admin changes take effect without requiring re-login.
 */
const checkSession = async (req, res) => {
    try {
        const token = req.cookies?.session_token;
        const session = await getSession(token);

        if (!session) {
            return res.status(401).json({ authenticated: false });
        }

        // Fetch LIVE permissions from DB (not stale session cache)
        try {
            const [permsResult] = await db.query('SELECT permission_key FROM staff_permissions WHERE staff_id = $1', [session.userId]);
            session.permissions = permsResult.map(p => p.permission_key);
        } catch (e) {
            console.error('Error fetching live permissions in checkSession', e);
        }

        // Fetch LIVE role from DB (in case admin changed it)
        try {
            const [staffRows] = await db.query('SELECT role FROM staff WHERE id = $1', [session.userId]);
            if (staffRows.length > 0) {
                session.role = staffRows[0].role;
            }
        } catch (e) {
            console.error('Error fetching live role in checkSession', e);
        }

        // Sync live role & permissions back to persisted session row
        await db.query(
            'UPDATE user_sessions SET permissions = $1::jsonb, role = $2 WHERE token = $3',
            [JSON.stringify(session.permissions || []), session.role, token]
        ).catch((e) => console.error('Error syncing session row in checkSession', e));

        // Fetch branch names
        let assigned_branch_name = 'Unknown';
        let active_branch_name = 'Unknown';
        try {
            const [branches] = await db.query('SELECT id, name FROM branches WHERE id IN ($1, $2)', [session.assigned_branch_id, session.active_branch_id]);
            for (const b of branches) {
                if (b.id === session.assigned_branch_id) assigned_branch_name = b.name;
                if (b.id === session.active_branch_id) active_branch_name = b.name;
            }
        } catch (e) { console.error('Error fetching branch names in checkSession', e); }

        console.log(`[CHECK SESSION] User ${session.userId} (${session.name}) — role: ${session.role}, perms: ${JSON.stringify(session.permissions)}`);

        res.json({
            authenticated: true,
            userId: session.userId,
            registration_number: session.registration_number,
            name: session.name,
            role: session.role,
            assigned_branch_id: session.assigned_branch_id,
            active_branch_id: session.active_branch_id,
            assigned_branch_name,
            active_branch_name,
            permissions: session.permissions || []
        });
    } catch (err) {
        console.error('checkSession error:', err);
        res.status(500).json({ authenticated: false, error: 'Internal server error.' });
    }
};

/**
 * POST /api/auth/logout
 * Destroys the session in PostgreSQL and clears the cookie.
 */
const logout = async (req, res) => {
    try {
        const token = req.cookies?.session_token;
        if (token) {
            await ensureSessionsTable();
            await db.query('DELETE FROM user_sessions WHERE token = $1', [token]);
        }
        res.clearCookie('session_token', {
            httpOnly: true,
            secure: isProductionCookie(),
            sameSite: 'lax',
            path: '/'
        });
        res.json({ success: true, message: 'Logged out successfully.' });
    } catch (err) {
        console.error('Logout error:', err);
        res.status(500).json({ success: false, error: 'Internal server error.' });
    }
};

/**
 * Middleware: requireAuth
 * Protects routes — redirects to login.html if not authenticated.
 */
const requireAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.session_token;
        const isApiRequest = req.path.startsWith('/api/') || req.originalUrl.startsWith('/api/');

        const session = await getSession(token);
        if (!session) {
            if (!isApiRequest && req.accepts('html')) {
                return res.redirect('/login.html');
            }
            return res.status(401).json({ error: 'Authentication required.' });
        }

        req.user = {
            userId: session.userId,
            registration_number: session.registration_number,
            name: session.name,
            role: session.role,
            assigned_branch_id: session.assigned_branch_id,
            active_branch_id: session.active_branch_id,
            permissions: session.permissions || []
        };
        next();
    } catch (err) {
        next(err);
    }
};

/**
 * Middleware: checkPermission
 * Checks if user is ADMIN or has the required permission key
 */
const checkPermission = (permissionKey) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized.' });
        }
        const role = req.user.role ? req.user.role.toUpperCase() : '';
        if (role === 'ADMIN' || role === 'SUPER ADMIN') {
            return next();
        }
        if (req.user.permissions && req.user.permissions.includes(permissionKey)) {
            return next();
        }
        return res.status(403).json({ error: `Forbidden. Requires permission: ${permissionKey}` });
    };
};

/**
 * Middleware: requireAdmin
 * Blocks non-admin users from accessing admin-only routes (e.g., /dashboard, /api/admin/*).
 * For HTML page requests → redirects to main system (/index.html).
 * For API requests → returns 403 JSON.
 */
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        const isApiRequest = req.path.startsWith('/api/') || req.originalUrl.startsWith('/api/');
        if (!isApiRequest && req.accepts('html')) {
            return res.redirect('/login.html');
        }
        return res.status(401).json({ error: 'Authentication required.' });
    }

    const role = req.user.role ? req.user.role.toUpperCase() : '';
    const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');

    if (isAdmin) {
        return next();
    }

    // Non-admin user trying to access admin resources
    const isApiRequest = req.path.startsWith('/api/') || req.originalUrl.startsWith('/api/');
    if (!isApiRequest && req.accepts('html')) {
        return res.redirect('/index.html');
    }
    return res.status(403).json({ error: 'Access denied. Admins only.' });
};

/**
 * POST /api/auth/refresh-permissions
 * Refreshes the current session's permissions array from the DB
 */
const refreshPermissions = async (req, res) => {
    try {
        const token = req.cookies?.session_token;
        const session = await getSession(token);
        if (!session) {
            return res.status(401).json({ error: 'Not authenticated.' });
        }

        const [permsResult] = await db.query('SELECT permission_key FROM staff_permissions WHERE staff_id = $1', [session.userId]);
        const permissions = permsResult.map(p => p.permission_key);

        // Update user role & branch just in case
        let role = session.role;
        let assignedBranchId = session.assigned_branch_id;
        const [users] = await db.query('SELECT role, branch_id FROM staff WHERE id = $1', [session.userId]);
        if (users.length > 0) {
            role = users[0].role;
            assignedBranchId = users[0].branch_id;
        }

        await db.query(
            `UPDATE user_sessions
             SET permissions = $1::jsonb, role = $2, assigned_branch_id = $3
             WHERE token = $4`,
            [JSON.stringify(permissions), role, assignedBranchId, token]
        );

        res.json({ success: true, permissions });
    } catch (err) {
        console.error('Refresh permissions error:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

/**
 * POST /api/auth/switch-branch
 * Admins only: updates the active_branch_id in the persisted session
 */
const switchBranch = async (req, res) => {
    try {
        const { branch_id } = req.body;
        const token = req.cookies?.session_token;
        const session = await getSession(token);

        if (!session) {
            return res.status(401).json({ error: 'Not authenticated.' });
        }

        // Ensure user is an admin
        const role = (session.role || '').toUpperCase();
        if (role !== 'ADMIN' && role !== 'SUPER ADMIN') {
            return res.status(403).json({ error: 'Only admins can switch branches.' });
        }

        const parsedBranchId = parseInt(branch_id, 10);
        if (isNaN(parsedBranchId) || parsedBranchId <= 0) {
            return res.status(400).json({ error: 'Invalid branch ID.' });
        }

        // Validate branch exists
        const [branches] = await db.query('SELECT id FROM branches WHERE id = $1', [parsedBranchId]);
        if (branches.length === 0) {
            return res.status(404).json({ error: 'Branch not found.' });
        }

        await db.query(
            'UPDATE user_sessions SET active_branch_id = $1 WHERE token = $2',
            [parsedBranchId, token]
        );

        res.json({ success: true, active_branch_id: parsedBranchId });
    } catch (error) {
        console.error('switchBranch error:', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

/**
 * Middleware: attachBranchScope
 * Injects req.branchId from the session so downstream handlers can scope queries easily.
 */
const attachBranchScope = (req, res, next) => {
    if (req.user && req.user.active_branch_id) {
        req.branchId = req.user.active_branch_id;
    }
    next();
};

// Backwards-compatible shim for any legacy code referencing sessions.clear()
const sessions = {
    clear: () => { clearAllSessions(); }
};

module.exports = {
    login,
    checkSession,
    logout,
    requireAuth,
    requireAdmin,
    checkPermission,
    refreshPermissions,
    switchBranch,
    attachBranchScope,
    getSession,
    clearAllSessions,
    ensureSessionsTable,
    sessions
};
