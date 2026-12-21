'use strict';

// Branch Configuration Dictionary — shared across Order (A4) and Retail POS (Thermal Receipt)
const BRANCH_CONFIG = {
    1: {
        name: 'مركز القدس 1 للمستلزمات والاجهزة الطبية',
        address: 'اسوان - النفق - عماره الدكتور عبد الحميد',
        phones: '01114459296 - 01152950806'
    },
    2: {
        name: 'مركز القدس 2 للمستلزمات والأجهزة الطبية',
        address: 'اسوان - السيل - شارع المشرحه بجوار مستشفي اسوان الجامعي - مركز القدس 2',
        phones: '01155675246- 01221884709- 01220212028 - 01227831253'
    }
};

/**
 * Resolve branch display metadata (name, address, phones) for a given branch_id.
 * Uses BRANCH_CONFIG for known branches (1 & 2) so receipts/invoices always match
 * the canonical branch header, address, and phone numbers, falling back to DB row
 * or Branch 2 metadata if an unknown branch ID is encountered.
 *
 * @param {number|string} branchId
 * @param {object} [dbBranch]
 * @returns {{ branch_id: number, branch_display_name: string, branch_display_address: string, branch_display_phones: string }}
 */
function resolveBranchMetadata(branchId, dbBranch = {}) {
    const id = parseInt(branchId, 10) || 1;
    const cfg = BRANCH_CONFIG[id];
    const fallback = BRANCH_CONFIG[2];

    if (cfg) {
        return {
            branch_id: id,
            branch_display_name: cfg.name,
            branch_display_address: cfg.address,
            branch_display_phones: cfg.phones
        };
    }

    return {
        branch_id: id,
        branch_display_name: (dbBranch && (dbBranch.branch_db_name || dbBranch.name)) || fallback.name,
        branch_display_address: (dbBranch && (dbBranch.branch_db_address || dbBranch.address)) || fallback.address,
        branch_display_phones: (dbBranch && (dbBranch.branch_db_phones || dbBranch.phone)) || fallback.phones
    };
}

module.exports = {
    BRANCH_CONFIG,
    resolveBranchMetadata
};
