/**
 * Al-Quds Medical ERP — Catalog-Only Import Script (Al-Quds 2, 2026 — Batch 2)
 *
 * Inserts catalog definitions ONLY into `products` (no stock, no prices,
 * no suppliers, no purchase/sales orders, no transactions).
 *
 * Usage:
 *   node scripts/import-alquds2-catalog-2026-batch2.js           # Dry-run (default, read-only)
 *   node scripts/import-alquds2-catalog-2026-batch2.js --dry-run # Explicit dry-run
 *   node scripts/import-alquds2-catalog-2026-batch2.js --apply   # Execute inserts in a transaction
 */

const db = require('../db');

/** Explicit exclusions approved for Batch 2 source-list hygiene (row -> reason) */
const EXCLUDED_ROWS = new Map([
    [16, 'Practical duplicate of Batch 1 ("جهاز نيبولايزر محمول يوويل")'],
    [26, 'Practical duplicate of Batch 1 ("سرنجة 20 سم أروميد")'],
    [65, 'Practical duplicate of Batch 1 ("حفاظات بيدو 36ق")'],
    [139, 'Excluded ambiguous item ("سرنجة 10 سم (ممكن تكون 3 سم)") pending confirmation']
]);

const RAW_ENTRIES = [
    [1, 'كابل دياثرمي'],
    [2, 'كحول اسبراي بالدستة'],
    [3, 'اسبيروميتر تدريب تنفس'],
    [4, 'بيبي تشيك [راجع]'],
    [5, 'منظم بالمرطب'],
    [6, 'خافض لسان'],
    [7, 'شدة جلدية كبار'],
    [8, 'سن قلم انسولين مقاسات'],
    [9, 'بلاستر مدور'],
    [10, 'بلاستر فارمافيكس'],
    [11, 'شكاكة قلم'],
    [12, 'آي باتش أطفال'],
    [13, 'حزام تخسيس أزرق [راجع]'],
    [14, 'قربة مياه سخنة'],
    [15, 'وصلة شفاط'],
    [16, 'نيبوليزر محمول يوويل'],
    [17, 'كرتونة محلول ملح 20 أمبول'],
    [18, 'كرتونة محلول رينجر20أمبول'],
    [19, 'جركن سيتروستريل'],
    [20, 'جركن غسيل كلى 20 لتر'],
    [21, 'سرنجات 3 سم رضع أروميد [راجع]'],
    [22, 'سرنجات 3 سم أطفال أروميد'],
    [23, 'سرنجات 3 سم كبار أروميد'],
    [24, 'سرنجات 5 سم أروميد'],
    [25, 'سرنجات 10 سم أروميد'],
    [26, 'سرنجات 20 سم أروميد'],
    [27, 'سرنجات 50 سم بسن [راجع]'],
    [28, 'سرنجات 50 سم بوز رايل أميكو [راجع]'],
    [29, 'ايروكر صغير [راجع]'],
    [30, 'ايروكر كبير [راجع]'],
    [31, 'كوك أب فردة [راجع]'],
    [32, 'كبسولة غسيل كلي 5008'],
    [33, 'كبسولة غسيل كلي 4008'],
    [34, 'لاين غسيل جي إم إس'],
    [35, 'فلتر غسيل كلي FX80'],
    [36, 'فلتر غسيل F40s [راجع]'],
    [37, 'لاين غسيل 5008'],
    [38, 'لاين 4008 إي جي'],
    [39, 'فلتر غسيل بيدياتريك'],
    [40, 'فلتر دياسيف'],
    [41, 'وصلة شفاط الحناوي [راجع]'],
    [42, 'حفاضات شورت ساني M [راجع]'],
    [43, 'حفاضات شورت ساني L [راجع]'],
    [44, 'حفاضات شورت ساني XL [راجع]'],
    [45, 'حفاضات شورت ساني 2XL [راجع]'],
    [46, 'حفاضات جيجلز M 30 قطعة [راجع]'],
    [47, 'حفاضات جيجلز L 30 قطعة [راجع]'],
    [48, 'حفاضات جيجلز XL 30 قطعة [راجع]'],
    [49, 'حفاضات جيجلز 9ق M [راجع]'],
    [50, 'حفاضات جيجلز 8ق L [راجع]'],
    [51, 'حفاضات جيجلز 7ق XL [راجع]'],
    [52, 'وصلة فينت كبار'],
    [53, 'وصلة فينت حديثي الولادة'],
    [54, 'حفاضات شورة دراي بلاس [راجع]'],
    [55, 'حفاضات شورة فريش لايف [راجع]'],
    [56, 'مفارش دراي بلص 60×90'],
    [57, 'مفارش دراي بلص 90×180'],
    [58, 'مفارش بينوتكس 90×180'],
    [59, 'مفارش ميجا 90×180'],
    [60, 'حفاضات أطفال م 2 برافو'],
    [61, 'حفاضات أطفال م 7 برافو [راجع]'],
    [62, 'حفاضات أطفال م 4 برافو'],
    [63, 'إبرة فستولا فاركو م 16 [راجع]'],
    [64, 'ميزان أطوال مؤشر'],
    [65, 'حفاضات بيدو 36 [راجع]'],
    [66, 'حفاضات جيرمني L 36 [راجع]'],
    [67, 'مفارش جيجلز 60×90 [راجع]'],
    [68, 'حفاضات بينوتكس 10 قطع'],
    [69, 'حفاضات كير 10 قطع'],
    [70, 'K.Y جل'],
    [71, 'نقل دم EG'],
    [72, 'إبرة فستولا جي إم إس'],
    [73, 'إبرة فستولا EG'],
    [74, 'عصاية ثلاثية'],
    [75, 'عصاية رباعية'],
    [76, 'مشاية مستوردة'],
    [77, 'كرسي استندر [راجع]'],
    [78, 'كرسي حمام عجل كبير'],
    [79, 'كرسي حمام صغير'],
    [80, 'سرنجات 50 سم بسن [راجع]'],
    [81, 'جركن جل'],
    [82, 'سيفتي بوكس'],
    [83, 'وصلة سيباب حديثي الولادة'],
    [84, 'ركبة سيليكون [راجع]'],
    [85, 'جركن جل برفيكتا'],
    [86, 'محلول جلايسين لتر'],
    [87, 'جهاز نيبوليزر روزماكس NE100 [راجع]'],
    [90, 'أرثوباد 15 سم [راجع]'],
    [91, 'أرثوباد 10 سم'],
    [92, 'بيتادين النيل جركن [راجع]'],
    [93, 'فورمالين جركن'],
    [94, 'توب شاش تراي ام [راجع]'],
    [95, 'توب شاش أبيكس'],
    [96, 'بلاستر 10 سم'],
    [97, 'بلاستر 7.5 سم'],
    [98, 'بلاستر 5 سم'],
    [99, 'بلاستر 2.5 سم'],
    [100, 'بلاستر 2×2 سم [راجع]'],
    [101, 'بلاستر 1¼ سم'],
    [102, 'بلاستر 7 سم بدون علبة'],
    [103, 'بلاستر 10 سم بدون علبة'],
    [104, 'شاش 5 سم تراي ام [راجع]'],
    [105, 'شاش 10 سم تراي ام [راجع]'],
    [106, 'كحول قارورة 5 لتر 70%'],
    [107, 'كحول قارورة 5لتر 99%'],
    [108, 'كحول لتر 70%'],
    [109, 'درسنج غير معقم أبيكس'],
    [110, 'جاون معقم'],
    [111, 'طقم عمليات معقم'],
    [112, 'شاش محلة 10 سم'],
    [113, 'سفنجة غيار فاك [راجع]'],
    [114, 'كوب بغطاء أحمر'],
    [115, 'فوطة بطن 2 طبقة'],
    [116, 'مبولة رجالي'],
    [117, 'فانوس أشعة 3 فيلم'],
    [118, 'فانوس أشعة 2 فيلم'],
    [119, 'فانوس أشعة 1 فيلم'],
    [120, 'قصرية سرير'],
    [121, 'ماكنتوش خف [راجع]'],
    [122, 'ماكنتوش ثقيل [راجع]'],
    [123, 'نيبوليزر بيور جرانزيا'],
    [124, 'ترمومتر ديجيتال جرانزيا'],
    [125, 'ميزان 150 ك جرانزيا [راجع]'],
    [126, 'جهاز نيبوليزر جرانزيا كمباتو [راجع]'],
    [127, 'مرتبة هوائية فقط'],
    [128, 'نيبوليزر محمول ريتمومش جرانزيا [راجع]'],
    [129, 'ترمومتر جبهة NC6 جرانزيا [راجع]'],
    [130, 'جهاز ضغط استروماكس جرانزيا [راجع]'],
    [131, 'ماسك سيباب جرانزيا'],
    [132, 'خرطوم سيباب جرانزيا'],
    [133, 'ميزان أطفال ديلكيتو صغير [راجع]'],
    [135, 'ترمومتر بريما'],
    [136, 'ترمومتر سيليا'],
    [138, 'سرنجة انسولين أميكو'],
    [139, 'سرنجة 10 سم (ممكن تكون 3 سم) [راجع]'],
    [140, 'شاش جمال تكس 5 سم [راجع]'],
    [141, 'شاش جمال تكس 7 سم [راجع]'],
    [142, 'شاش جمال تكس 10 سم [راجع]'],
    [143, 'شاش جمال تكس 15 سم [راجع]'],
    [144, 'وصلة شفاط الترا [راجع]'],
    [146, 'عصاية حرف T'],
    [147, 'عكاز مستورد بالفردة'],
    [148, 'عكاز تحت الإبط جوز'],
    [150, 'مولد 10 لتر صامت جرانزيا [راجع]'],
    [151, 'مولد 10 لتر جرانزيا'],
    [152, 'مولد 5 لتر جرانزيا'],
    [153, 'درسينج 10×10 معقم بالعلبة'],
    [154, 'درسينج 10×20 معقم بالعلبة'],
    [155, 'درسينج 15×25 معقم بالعلبة']
];

/** Extract `[راجع]` flag and return clean display name. */
function parseEntry(row, raw) {
    const hasReviewFlag = /\[راجع\]/.test(raw);
    const clean = String(raw)
        .replace(/\[راجع\]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return { row, raw, clean, hasReviewFlag };
}

/** Normalized key for duplicate matching (preserves word boundaries). */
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

/** Space-collapsed key for catching missing-space duplicates. */
function normalizeCompact(name) {
    return normalizeForMatch(name).replace(/\s+/g, '');
}

/** Loose phonetic/token normalization for near-duplicate detection (singular/plural, ظ/ض, ي/ا, spacing). */
function normalizeLoose(name) {
    return normalizeForMatch(name)
        .replace(/حفاضات|حفاظات/g, 'حفاض')
        .replace(/سرنجات|سرنجه/g, 'سرنجه')
        .replace(/نيبولايزر|نيبوليزر/g, 'نيبوليزر')
        .replace(/درسنج|درسينج/g, 'درسينج')
        .replace(/(\d+)\s*ق\b/g, '$1')
        .replace(/(\d+)\s*قطعه/g, '$1')
        .replace(/(\d+)\s*سم/g, '$1سم')
        .replace(/(\d+)\s*لتر/g, '$1لتر');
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

    // 1. Within Batch 2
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

    // 2. Against existing DB products (including Batch 1)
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
                addWarning('DB_VARIANT', `#${item.row} "${item.clean}"`, `DB#${dbProd.id} "${dbProd.name}"`, 'Matches existing DB product under singular/plural or unit normalization');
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

    console.log(`\n=== Al-Quds 2 (2026) Catalog-Only Import — Batch 2 [${mode}] ===`);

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

    for (const [row, raw] of RAW_ENTRIES) {
        const parsed = parseEntry(row, raw);

        if (parsed.hasReviewFlag) {
            reviewItems.push({ row, clean: parsed.clean });
        }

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
            const flag = item.hasReviewFlag ? ' [راجع]' : '';
            console.log(`  - #${item.row} "${item.clean}"${flag} -> matches DB#${existing.id} "${existing.name}" (active=${existing.is_active}, deleted=${existing.is_deleted})`);
        }
    }

    if (nearDuplicates.length > 0) {
        console.log('\n--- Near-Duplicate Warnings (for manual review) ---');
        for (const w of nearDuplicates) {
            console.log(`  - [${w.type}] ${w.a}  <-->  ${w.b}  (${w.reason})`);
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
