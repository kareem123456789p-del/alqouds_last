/**
 * Al-Quds Medical ERP — Catalog-Only Import Script (Al-Quds 2, 2026 — Batch 3)
 *
 * Inserts catalog definitions ONLY into `products` (no stock, no prices,
 * no suppliers, no purchase/sales orders, no transactions).
 *
 * Usage:
 *   node scripts/import-alquds2-catalog-2026-batch3.js           # Dry-run (default, read-only)
 *   node scripts/import-alquds2-catalog-2026-batch3.js --dry-run # Explicit dry-run
 *   node scripts/import-alquds2-catalog-2026-batch3.js --apply   # Execute inserts in a transaction
 */

const db = require('../db');

/** Explicit exclusions approved for Batch 3 source-list hygiene (row -> reason) */
const EXCLUDED_ROWS = new Map([
    ['57', 'Practical duplicate of Batch 1 ("جهاز ضغط ساعة روز ماكس")'],
    ['93', 'Practical duplicate of Batch 2 ("ماكنتوش خف") [مش واضح]'],
    ['108', 'Practical duplicate of Batch 2 ("وصلة سيباب حديثي الولادة") [مش واضح]'],
    ['109', 'Unclear item ("جبسونا 10 سم") [مش واضح] pending verification'],
    ['123', 'Unclear item ("بالطو هيلث برو") [مش واضح] pending verification']
]);

const RAW_ENTRIES = [
    ['1', 'جوانتي أنتي فيرس مقاسات'],
    ['2', 'آي باتش كبار علبة [راجع]'],
    ['3', 'جمع بول كبار الترا'],
    ['4', 'درسنج 10×25 معقم بالعلبة'],
    ['5', 'قسطرة غسيل كلى أميكاث [راجع]'],
    ['6', 'قسطرة CVB م 7 [راجع]'],
    ['7', 'جوانتي معقم م 7 الترا'],
    ['8', 'حجامة 12 كاس مستورد'],
    ['9', 'حجامة 12 كاس مصري'],
    ['10', 'قسطرة فولي م 16'],
    ['11', 'جهاز محلول الدولية [راجع]'],
    ['12', 'جوانتي معقم م 7 ألترا [راجع]'],
    ['13', 'جوانتي معقم م 7.50 ألترا [راجع]'],
    ['14', 'جوانتي معقم م 8 ألترا [راجع]'],
    ['15', 'شفاط جراحي م 12 ألترا [راجع]'],
    ['16', 'شفاط جراحي م 14 ألترا [راجع]'],
    ['17', 'شفاط جراحي م 16 ألترا [راجع]'],
    ['18', 'شفاط جراحي م 18 ألترا [راجع]'],
    ['19', 'أنبوبة حنجرية م 2 بدون'],
    ['20', 'أنبوبة حنجرية م 2.50 بدون [راجع]'],
    ['21', 'أنبوبة حنجرية م 3 بدون [راجع]'],
    ['22', 'أنبوبة حنجرية م 4 بدون'],
    ['23', 'أنبوبة حنجرية م 4.50 بدون'],
    ['24', 'أنبوبة حنجرية م 5 بدون'],
    ['25', 'أنبوبة حنجرية م 5.50 بدون'],
    ['26', 'رايل ملفوف م 8 [راجع]'],
    ['27', 'رايل ملفوف م 10 [راجع]'],
    ['28', 'رايل ملفوف م 16 [راجع]'],
    ['29', 'رايل ملفوف م 18 [راجع]'],
    ['30', 'طقم فرشة ألات [راجع]'],
    ['31', 'جلدة عكاز'],
    ['32', 'أنبوبة حنجرية بكف م 2.50'],
    ['33', 'أنبوبة حنجرية بكف م 3.50'],
    ['34', 'أنبوبة حنجرية بكف م 4'],
    ['35', 'أنبوبة حنجرية بكف م 4.50'],
    ['36', 'أنبوبة حنجرية بكف م 5'],
    ['37', 'أنبوبة حنجرية بكف م 5.50'],
    ['38', 'أنبوبة حنجرية بكف م 6'],
    ['39', 'أنبوبة حنجرية بكف م 6.50'],
    ['40', 'أنبوبة حنجرية بكف م 7'],
    ['41', 'أنبوبة حنجرية بكف م 7.50'],
    ['42', 'أنبوبة حنجرية بكف م 8'],
    ['43', 'أنبوبة حنجرية بكف م 8.50'],
    ['44', 'ماسك فينتوري'],
    ['45', 'نيزل حديثي الولادة [راجع]'],
    ['46', 'نيزل كبار [راجع]'],
    ['47', 'دايل فلو [راجع]'],
    ['48', 'سلوسيت 150 مللي'],
    ['49', 'مشبك سرة'],
    ['50', 'إير واي'],
    ['51', 'ماسك نبوليزر أطفال'],
    ['52', 'كانيولا م 18 ألترا [راجع]'],
    ['53', 'كانيولا م 20 ألترا [راجع]'],
    ['54', 'كانيولا م 22 ألترا [راجع]'],
    ['55', 'كانيولا م 24 ألترا [راجع]'],
    ['56', 'كانيولا م 26 ألترا [راجع]'],
    ['57', 'جهاز ضغط ساعة روزماكس'],
    ['58', 'كانيولا هندي م 22'],
    ['59', 'كانيولا هندي م 24'],
    ['60', 'نقل دم ألترا [راجع]'],
    ['61', 'ماسك نبوليزر صيني كبار [راجع]'],
    ['62', 'ماسك نبوليزر صيني أطفال [راجع]'],
    ['63', 'قسطرة فولي م 6'],
    ['64', 'قسطرة فولي م 8'],
    ['65', 'قسطرة فولي م 10'],
    ['66', 'قسطرة فولي م 12'],
    ['67', 'قسطرة فولي م 14 [راجع]'],
    ['67b', 'قسطرة فولي م 16'],
    ['68', 'قسطرة فولي م 18'],
    ['69', 'قسطرة فولي م 20'],
    ['70', 'قسطرة فولي م 22'],
    ['71', 'قسطرة سيليكون م 6'],
    ['72', 'قسطرة سيليكون م 8'],
    ['73', 'قسطرة سيليكون م 10'],
    ['74', 'قسطرة سيليكون م 12'],
    ['75', 'قسطرة سيليكون م 14'],
    ['76', 'قسطرة سيليكون م 16'],
    ['77', 'قسطرة سيليكون م 18'],
    ['78', 'قسطرة سيليكون م 20'],
    ['79', 'قسطرة سيليكون م 22'],
    ['80', 'قسطرة سيليكون ثلاثية م 24'],
    ['81', 'قسطرة نيلتون م 6'],
    ['82', 'قسطرة نيلتون م 8'],
    ['83', 'قسطرة نيلتون م 10'],
    ['84', 'قسطرة نيلتون م 12'],
    ['85', 'قسطرة نيلتون م 14'],
    ['86', 'قسطرة نيلتون م 16'],
    ['87', 'قسطرة نيلتون م 18'],
    ['88', 'قسطرة نيلتون م 20'],
    ['89', 'قسطرة نيلتون م 22'],
    ['90', 'قسطرة تغذية بغطاء م 6'],
    ['91', 'قسطرة تغذية بغطاء م 8'],
    ['92', 'أدراج تخزين 5 رف'],
    ['93', 'ماكنتوش خفيف [مش واضح]'],
    ['94', 'ترمومتر حرارة ورطوبة'],
    ['95', 'بالطو باتمان [راجع]'],
    ['96', 'أسكراب'],
    ['97', 'جهاز نبوليزر ستار'],
    ['98', 'برطمان شفاط بالوصلات'],
    ['99', 'حامل ذراع بمخدة'],
    ['100', 'جبيرة عصعص [راجع]'],
    ['101', 'جبيرة تيبيا'],
    ['102', 'كوع بلاستيك زاوية 90'],
    ['103', 'حزام صلب'],
    ['104', 'فرش سيليكون'],
    ['105', 'كعب سيليكون'],
    ['106', 'قاعدة عصعص مصري'],
    ['107', 'مخدة نوم مصرية'],
    ['108', 'وصلة سباب حديث الولادة [مش واضح]'],
    ['109', 'جبسونا 10 سم [مش واضح]'],
    ['110', 'جبسونا 15 سم [راجع]'],
    ['111', 'عكاز كرسي'],
    ['112', 'كورة أعصاب بالدستة [راجع]'],
    ['113', 'حزام حوض حورس'],
    ['114', 'حزام حوض فخذ'],
    ['115', 'ركبة رباط صليبي'],
    ['116', 'حزام ظهر كامل'],
    ['117', 'رقبة فيلادلفيا'],
    ['118', 'صندل سكري'],
    ['119', 'شبشب سكري'],
    ['120', 'حذاء سكري'],
    ['121', 'مخدة نوم مستورد'],
    ['122', 'شلتة بواسير مصري'],
    ['123', 'بالطو هيلث برو [مش واضح]'],
    ['124', 'ترمومتر بيرور ديجيتال'],
    ['125', 'سرنجة 10سم'],
    ['126', 'سرنجة أنسولين أميكو'],
    ['127', 'أوتوكلاف درم']
];

function parseEntry(row, raw) {
    const hasReview = /\[راجع\]/.test(raw);
    const hasUnclear = /\[مش واضح\]/.test(raw);
    const clean = String(raw)
        .replace(/\[راجع\]/g, '')
        .replace(/\[مش واضح\]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return { row, raw, clean, hasReview, hasUnclear };
}

/** Normalized key for duplicate matching (preserves word boundaries; unifies الترا/ألترا via alef normalization). */
function normalizeForMatch(name) {
    return String(name)
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .toLowerCase();
}

function normalizeCompact(name) {
    return normalizeForMatch(name).replace(/\s+/g, '');
}

function normalizeLoose(name) {
    return normalizeForMatch(name)
        .replace(/نيبولايزر|نبوليزر|نيبوليزر/g, 'نيبوليزر')
        .replace(/سيباب|سباب/g, 'سيباب')
        .replace(/درسنج|درسينج/g, 'درسينج')
        .replace(/(\d+)\s*سم/g, '$1سم')
        .replace(/(\d+)\s*مللي/g, '$1مللي');
}

function extractSizeSignature(normName) {
    const matches = normName.match(/\d+(?:[.,×x]\d+)*|\b(?:2xl|xl|l|m|s)\b/gi);
    return matches ? matches.join('|').toLowerCase() : '';
}

function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
    }
    return dp[m][n];
}

function findNearDuplicates(items, existingProducts) {
    const warnings = [];
    const seenPairs = new Set();

    const addWarning = (type, aLabel, bLabel, reason) => {
        const key = [type, aLabel, bLabel].sort().join('||');
        if (seenPairs.has(key)) return;
        seenPairs.add(key);
        warnings.push({ type, a: aLabel, b: bLabel, reason });
    };

    // 1. Within Batch 3
    for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
            const A = items[i];
            const B = items[j];
            if (A.norm === B.norm) continue;

            if (A.compact === B.compact) {
                addWarning('IN_BATCH_SPACING', `#${A.row} "${A.clean}"`, `#${B.row} "${B.clean}"`, 'Identical when spaces collapsed');
                continue;
            }
            if (A.sizeSig !== B.sizeSig) continue;
            const dist = levenshtein(A.loose, B.loose);
            const maxLen = Math.max(A.loose.length, B.loose.length);
            if (maxLen >= 6 && (dist <= 2 || (maxLen >= 14 && dist / maxLen <= 0.18))) {
                addWarning('IN_BATCH_SIMILAR', `#${A.row} "${A.clean}"`, `#${B.row} "${B.clean}"`, `Similar text (edit distance=${dist})`);
            }
        }
    }

    // 2. Against existing DB products (Batches 1 & 2)
    for (const item of items) {
        for (const dbProd of existingProducts) {
            const dbNorm = normalizeForMatch(dbProd.name);
            if (item.norm === dbNorm) continue;

            const dbCompact = normalizeCompact(dbProd.name);
            const dbLoose = normalizeLoose(dbProd.name);
            const dbSize = extractSizeSignature(dbNorm);

            if (item.compact === dbCompact) {
                addWarning('DB_SPACING', `#${item.row} "${item.clean}"`, `DB#${dbProd.id} "${dbProd.name}"`, 'Matches existing DB product when spaces collapsed');
                continue;
            }

            if (item.loose === dbLoose) {
                addWarning('DB_VARIANT', `#${item.row} "${item.clean}"`, `DB#${dbProd.id} "${dbProd.name}"`, 'Matches existing DB product under spelling/spacing normalization');
                continue;
            }

            if (item.sizeSig === dbSize) {
                const dist = levenshtein(item.loose, dbLoose);
                const maxLen = Math.max(item.loose.length, dbLoose.length);
                if (maxLen >= 8 && dist <= 3 && dist / maxLen <= 0.25) {
                    addWarning('DB_SIMILAR', `#${item.row} "${item.clean}"`, `DB#${dbProd.id} "${dbProd.name}"`, `Similar to existing DB product (edit distance=${dist})`);
                    continue;
                }
            }

            if (dbNorm.length >= 6 && (item.norm.startsWith(dbNorm + ' ') || dbNorm.startsWith(item.norm + ' '))) {
                addWarning('DB_PREFIX', `#${item.row} "${item.clean}"`, `DB#${dbProd.id} "${dbProd.name}"`, 'Prefix overlap with existing DB product');
            }
        }
    }

    return warnings;
}

async function main() {
    const args = process.argv.slice(2);
    const isApply = args.includes('--apply');
    const mode = isApply ? 'APPLY' : 'DRY-RUN';

    console.log(`\n=== Al-Quds 2 (2026) Catalog-Only Import — Batch 3 [${mode}] ===`);

    const [dbInfo] = await db.query('SELECT current_database() AS db_name');
    console.log(`Target database: ${dbInfo[0].db_name}`);

    const [beforeCountRows] = await db.query(
        'SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_active = 1 AND is_deleted = 0)::int AS active FROM products'
    );
    console.log(`Existing products before run: total=${beforeCountRows[0].total}, active=${beforeCountRows[0].active}`);

    const uniqueItems = [];
    const seenNorm = new Map();
    const inListDuplicates = [];
    const explicitlyExcluded = [];
    const reviewItems = [];
    const unclearItems = [];

    for (const [row, raw] of RAW_ENTRIES) {
        const parsed = parseEntry(row, raw);

        if (parsed.hasReview) reviewItems.push({ row, clean: parsed.clean });
        if (parsed.hasUnclear) unclearItems.push({ row, clean: parsed.clean });

        if (EXCLUDED_ROWS.has(row)) {
            explicitlyExcluded.push({
                row,
                clean: parsed.clean,
                reason: EXCLUDED_ROWS.get(row)
            });
            continue;
        }

        const norm = normalizeForMatch(parsed.clean);
        const compact = normalizeCompact(parsed.clean);
        const loose = normalizeLoose(parsed.clean);
        const sizeSig = extractSizeSignature(norm);

        if (seenNorm.has(norm)) {
            inListDuplicates.push({
                row,
                clean: parsed.clean,
                duplicateOfRow: seenNorm.get(norm)
            });
            continue;
        }
        seenNorm.set(norm, row);
        uniqueItems.push({ ...parsed, norm, compact, loose, sizeSig });
    }

    const [existingProducts] = await db.query('SELECT id, name, is_active, is_deleted FROM products ORDER BY id');
    const existingByNorm = new Map();
    for (const p of existingProducts) {
        const norm = normalizeForMatch(p.name);
        if (!existingByNorm.has(norm)) {
            existingByNorm.set(norm, p);
        }
    }

    const toInsert = [];
    const alreadyInDb = [];

    for (const item of uniqueItems) {
        if (existingByNorm.has(item.norm)) {
            alreadyInDb.push({ item, existing: existingByNorm.get(item.norm) });
        } else {
            toInsert.push(item);
        }
    }

    const nearDuplicates = findNearDuplicates(uniqueItems, existingProducts);

    console.log(`\nSource items:               ${RAW_ENTRIES.length}`);
    console.log(`Explicitly excluded:        ${explicitlyExcluded.length}`);
    console.log(`In-batch exact duplicates:  ${inListDuplicates.length}`);
    console.log(`Unique normalized items:    ${uniqueItems.length}`);
    console.log(`Already exists in DB:       ${alreadyInDb.length}`);
    console.log(`${isApply ? 'To insert' : 'Would insert'}:                  ${toInsert.length}`);
    console.log(`Items marked [راجع]:        ${reviewItems.length}`);
    console.log(`Items marked [مش واضح]:     ${unclearItems.length}`);
    console.log(`Near-duplicate warnings:    ${nearDuplicates.length}`);

    if (explicitlyExcluded.length > 0) {
        console.log('\n--- Explicitly Excluded Items ---');
        for (const e of explicitlyExcluded) {
            console.log(`  - #${e.row} "${e.clean}" (${e.reason})`);
        }
    }

    if (inListDuplicates.length > 0) {
        console.log('\n--- In-Batch Exact/Normalized Duplicates (auto-excluded) ---');
        for (const d of inListDuplicates) {
            console.log(`  - #${d.row} "${d.clean}" (duplicate of #${d.duplicateOfRow})`);
        }
    }

    if (alreadyInDb.length > 0) {
        console.log('\n--- Already Exists in DB (auto-skipped) ---');
        for (const { item, existing } of alreadyInDb) {
            const flags = [item.hasReview ? '[راجع]' : '', item.hasUnclear ? '[مش واضح]' : ''].filter(Boolean).join(' ');
            console.log(`  - #${item.row} "${item.clean}" ${flags} -> matches DB#${existing.id} "${existing.name}" (active=${existing.is_active}, deleted=${existing.is_deleted})`);
        }
    }

    if (nearDuplicates.length > 0) {
        console.log('\n--- Near-Duplicate Warnings (for manual review) ---');
        for (const w of nearDuplicates) {
            console.log(`  - [${w.type}] ${w.a}  <-->  ${w.b}  (${w.reason})`);
        }
    }

    if (unclearItems.length > 0) {
        console.log('\n--- Items Flagged [مش واضح] in Source Document ---');
        for (const u of unclearItems) {
            console.log(`  - #${u.row} "${u.clean}"`);
        }
    }

    if (reviewItems.length > 0) {
        console.log('\n--- Items Flagged [راجع] in Source Document ---');
        for (const r of reviewItems) {
            console.log(`  - #${r.row} "${r.clean}"`);
        }
    }

    if (!isApply) {
        console.log('\n[DRY-RUN] No changes written to PostgreSQL. Re-run with --apply to insert.');
        process.exit(0);
    }

    const conn = await db.getConnection();
    let insertedCount = 0;
    let skippedAtApply = 0;

    try {
        await conn.beginTransaction();

        const [txExisting] = await conn.query('SELECT id, name FROM products');
        const txNormSet = new Set(txExisting.map((r) => normalizeForMatch(r.name)));

        for (const item of toInsert) {
            if (txNormSet.has(item.norm)) {
                skippedAtApply++;
                continue;
            }
            await conn.execute(
                `INSERT INTO products
                    (name, quantity, price, purchase_price, expiry_date, conversion_factor, is_deleted, is_active)
                 VALUES (?, 0, 0.00, 0.00, NULL, 1.0000, 0, 1)`,
                [item.clean]
            );
            txNormSet.add(item.norm);
            insertedCount++;
        }

        await conn.commit();
        console.log(`\n[APPLY] Committed transaction. Inserted: ${insertedCount}, Skipped: ${skippedAtApply + alreadyInDb.length + inListDuplicates.length + explicitlyExcluded.length}`);
    } catch (err) {
        await conn.rollback();
        console.error('\n[APPLY] Error occurred, transaction rolled back:', err.message);
        process.exit(1);
    } finally {
        conn.release();
    }

    const [afterCountRows] = await db.query(
        'SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_active = 1 AND is_deleted = 0)::int AS active FROM products'
    );
    console.log(`Products after apply: total=${afterCountRows[0].total}, active=${afterCountRows[0].active}`);
    process.exit(0);
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
