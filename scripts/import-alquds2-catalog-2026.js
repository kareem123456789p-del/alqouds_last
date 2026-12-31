/**
 * Al-Quds Medical ERP — Catalog-Only Import Script (Al-Quds 2, 2026)
 *
 * Inserts catalog definitions ONLY into `products` (no stock, no prices,
 * no suppliers, no purchase/sales orders, no transactions).
 *
 * Usage:
 *   node scripts/import-alquds2-catalog-2026.js           # Dry-run (default, read-only)
 *   node scripts/import-alquds2-catalog-2026.js --dry-run # Explicit dry-run
 *   node scripts/import-alquds2-catalog-2026.js --apply   # Execute inserts in a transaction
 */

const db = require('../db');

/** Explicit exclusions approved for source-list hygiene (1-based index -> reason) */
const EXCLUDED_INDICES = new Map([
    [13, 'Excluded in favor of #50 ("سرنجة أشرية مقاس 5")'],
    [47, 'Excluded as spacing-duplicate of #19 ("سرنجة أنسولين الدوليه بالكيس")']
]);

const RAW_ITEMS = [
    'حزام بطن ستار وان سايز',
    'حزام بطن زولا  وان سايز',
    'شراب دوالي فينوسان',
    'أنكل لينكو',
    'شراب دوالي النهر',
    'حزام فقرات زولا',
    'حزام  ترقوه النهر',
    'حزام بطن هورس',
    'ركبة مفصلية هورس',
    'حامل ذراع كبار هورس',
    'حامل ذراع بمثبت',
    'ركبة وان سايز هورس',
    'سرنجة  اشربه مقاس 5',
    'سرنجة  اشربهمقاس 10',
    'سرنجة أنسولين كوري بالكيس',
    'كاندوم M',
    'كاندوم L',
    'كاندوم XL',
    'سرنجة أنسولين  الدوليه بالكيس',
    'سرنجة أنسولين  وليان بالكيس',
    'إبرة  بذل مقاس 22',
    'إبرة  بذل  مقاس 25',
    'حزام  ساند فقرات هورس صغير',
    'حزام  ساند فقرات ستار',
    'ترمومتر زئبقي بالقطعة',
    'حامل ذراع أطفال مقاسات',
    'حامل ذراع زولا مقاسات',
    'رست صباع هورس',
    'أنكل زولا مقاسات',
    'ركبة زولا مقاسات',
    'ركبة بريس زولا مقاسات',
    'رقبة إسفنجية زولا',
    'أنكل هورس  بدعامه',
    'حامل ذراع لوكس ستار',
    'جبيرة  صباع هورس صغيرة',
    'جبيرة صباع هورس كبيرة',
    'رست صباع زولا مقاسات',
    ' رست برايس هورس',
    'رست برايس ستار',
    'تنس إلبو هورس',
    'كوع هورس',
    'حزام  صره زولا مقاسات',
    'رافع خصبة زولا',
    'شراب دوالي  إيطالي',
    'بيتادين زجاجة 120 مللي أكسترا',
    'كمامة N95 بالقطعة',
    'سرنجة أنسولين الدوليهبالكيس',
    'صندل جبس هاي ميديك',
    'رقبة بلاستيك هايفيديك',
    'سرنجة أشرية مقاس 5',
    'كمامة استيك مغلفه بالعلبه',
    'كمامة رباط',
    'ضاغط زولا 6',
    'ضاغط زولا 8',
    'ضاغط زولا 10',
    'جبيرة سقوط خارجية',
    'جبيرة سقوط داخلية',
    'كمامة  استيك غير مغلفه',
    'جهاز محلول ألترا',
    'ماسك نيبولايزر ألترا كبار',
    'جوانتي لاتكس أزرق بالعلبة',
    'جوانتي لاتكس ماليزي',
    'ترنوكيه',
    'نيبولايزر يوويل جهاز',
    'جهاز سكر يوويل',
    'شرائط سكر يوويل علبة',
    'جهاز سكر بيرفيكتا',
    'شرائط وان كول بلس',
    'بالونة مقاس 7.50',
    ' هيما شيلد',
    'مرتبة هوائية  ايروليف جرانزيا',
    'مرتبه هوائية  شرائح صغيره',
    'سماعة  جرانزيا كلاسيكو',
    'جهاز ضغط التيرا برو',
    'شرائط  بيرفيكتا بينكا',
    'قطن الصفا 500 جم',
    'قطن الصفا 250 جم',
    'قطن الصفا 100 جم',
    'قطن الصفا 50 جم',
    'قطن الصفا 25 جم',
    'قطن1000 جم',
    'سرنجة 50 مللي',
    'مرتبة هوائية بيدو',
    'مرتبة هوائية سيليا',
    'ترمومتر ديجيتال بريما بالقطعة',
    'ميزان روز ماكس 180 كجم',
    'أكياس حفظ لبن بالعلبة',
    'ميزان اشخاص صيني',
    'سماعة  سبريت',
    'سماعة روز ماكس',
    'جهاز ضغط ساعة روز ماكس',
    'جهاز ضغط ديجيتال روز ماكس شاحن',
    'جهاز ضغط ديجيتال يوويل660D',
    'جهاز سكر سندا كير',
    'جهاز سكر بايونيم',
    'جهاز سكر يوويل',
    'شرائط سكر يوويل جديد',
    'شرائط سكر روز ماكس',
    'جهاز سكر رابتو تيست +50شريط',
    'شرائط سكر ساندكير',
    'ضاغط زولا 15سم',
    'شرائط سكر  بايونيم أخضر',
    'شرائط سكر  بايونيم أصفر',
    'شرائط  رباتو تيست',
    'شفاط لبن سوتيا إيز',
    'شفاط لبن سلوفيد',
    'أمبوباج كبار',
    'مرتبة هوائية جرانزيا ايرويفا',
    'جهاز نيبولايزر روز ماكس 0NL10',
    'جهاز نيبولايزر محمول يوويل',
    'أنبوب  شق حنجري دائمة مقاس 6',
    'أنبوب شق حنجري دائمة مقاس 7',
    'أنبوب  شق حنجريدائمة مقاس 8',
    'أنبوب  شق حنجري دائمة مقاس 9',
    'شرائح زجاجية بالعلبة',
    'حامل أنابيب بلاستيك كبير',
    'ورقة شيلر 7×8',
    'ورقة شيلر 9×9',
    'تبس أزرق بالكيس',
    'تبس أصفر  بالكيس',
    'مشرط جراحي مقاسات',
    'أنابيب  كرايو 500 مللي',
    'ماصه  بلاستيك 100 مللي',
    'حفاظات هاي كير 36',
    'سواب اخذ عينه',
    'وزر مان  بلاستك بالكيس',
    'أبندورف بالكيس',
    'تيب تعقيم  الحناوي',
    'جهاز سباب',
    'أنابيب سرعه  ترسيب',
    'حفاظات  بيدو  36ق',
    'حفاظات دراي بلس  36ق',
    'حفاظات كير  36 ق',
    'راك موف',
    'سرنجة 20 سم  أروميد',
    'ملح 3 لتر بالكيس',
    'كحول إسبيري 70% دسته',
    'درسينج لاصق 6×8 علبه 75ق',
    ' درسينج لاصق 10×12 علبة 20ق',
    ' درسينج لاصق 10×18 علبة 20ق',
    'درسينج لاصق 10×25 علبة 20ق',
    'درسينج لاصق 10×35 علبة 20ق',
    'شاش فازلين 10×10 بالقطعة',
    'شاش فازلين 10×20 بالقطعة',
    'شاش فازلين 10×30 بالقطعة',
    'تيمب كول خافض حرارة',
    ' أرضي دياثرمي',
    'قاعدة كلوستومي كولو بلاست مقاس 70',
    'كيس قاعدة كلوستومي مفتوح مقاس 70',
    'بيبي  تشيك',
    'بلاستر مدور',
    'كف جهاز ضغط زئبقي',
    'بمب جهاز ضغط',
    'كف جهاز ضغط كبير'
];

/** Clean display name: trim and collapse multiple whitespace characters. */
function cleanDisplayName(name) {
    return String(name).replace(/\s+/g, ' ').trim();
}

/** Normalized key for duplicate matching (preserves word boundaries). */
function normalizeForMatch(name) {
    return cleanDisplayName(name)
        .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // strip tashkeel & tatweel
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .toLowerCase();
}

/** Space-collapsed key for catching missing-space near-duplicates (e.g. "الدوليه بالكيس" vs "الدوليهبالكيس"). */
function normalizeCompact(name) {
    return normalizeForMatch(name).replace(/\s+/g, '');
}

/** Extract numeric/dimension tokens so size-only variants aren't falsely flagged as near-duplicates. */
function extractSizeSignature(normName) {
    const matches = normName.match(/\d+(?:[.,×x]\d+)*|\b(?:xl|l|m|s)\b/gi);
    return matches ? matches.join('|').toLowerCase() : '';
}

/** Simple Levenshtein distance for short Arabic product names. */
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
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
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

    // 1. In-list near-duplicates (excluding exact normalized duplicates already handled)
    for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
            const A = items[i];
            const B = items[j];
            if (A.norm === B.norm) continue;

            if (A.compact === B.compact) {
                addWarning(
                    'IN_LIST_SPACING',
                    `#${A.index} "${A.clean}"`,
                    `#${B.index} "${B.clean}"`,
                    'Identical when spaces are collapsed'
                );
                continue;
            }

            if (A.sizeSig !== B.sizeSig) continue;
            const maxLen = Math.max(A.norm.length, B.norm.length);
            if (maxLen < 6) continue;
            const dist = levenshtein(A.norm, B.norm);
            if (dist <= 2 || (maxLen >= 14 && dist / maxLen <= 0.15)) {
                addWarning(
                    'IN_LIST_SIMILAR',
                    `#${A.index} "${A.clean}"`,
                    `#${B.index} "${B.clean}"`,
                    `Similar text (edit distance=${dist})`
                );
            }
        }
    }

    // 2. Against existing DB products
    for (const item of items) {
        for (const dbProd of existingProducts) {
            const dbNorm = normalizeForMatch(dbProd.name);
            if (item.norm === dbNorm) continue;

            const dbCompact = normalizeCompact(dbProd.name);
            if (item.compact === dbCompact) {
                addWarning(
                    'DB_SPACING',
                    `#${item.index} "${item.clean}"`,
                    `DB#${dbProd.id} "${dbProd.name}"`,
                    'Matches existing DB product when spaces are collapsed'
                );
                continue;
            }

            // Catch short/generic existing catalog names contained in new names (e.g., "جهاز سكر" vs "جهاز سكر يوويل")
            if (dbNorm.length >= 6 && (item.norm.startsWith(dbNorm + ' ') || dbNorm.startsWith(item.norm + ' '))) {
                addWarning(
                    'DB_PREFIX',
                    `#${item.index} "${item.clean}"`,
                    `DB#${dbProd.id} "${dbProd.name}"`,
                    'Prefix overlap with existing DB product'
                );
            }
        }
    }

    return warnings;
}

async function main() {
    const args = process.argv.slice(2);
    const isApply = args.includes('--apply');
    const mode = isApply ? 'APPLY' : 'DRY-RUN';

    console.log(`\n=== Al-Quds 2 (2026) Catalog-Only Import [${mode}] ===`);

    const [dbInfo] = await db.query('SELECT current_database() AS db_name');
    console.log(`Target database: ${dbInfo[0].db_name}`);

    const [beforeCountRows] = await db.query(
        'SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_active = 1 AND is_deleted = 0)::int AS active FROM products'
    );
    console.log(`Existing products before run: total=${beforeCountRows[0].total}, active=${beforeCountRows[0].active}`);

    // Prepare source items & deduplicate exact/normalized duplicates in source list
    const uniqueItems = [];
    const seenNorm = new Map();
    const inListDuplicates = [];
    const explicitlyExcluded = [];

    RAW_ITEMS.forEach((raw, idx) => {
        const index = idx + 1;
        const clean = cleanDisplayName(raw);

        if (EXCLUDED_INDICES.has(index)) {
            explicitlyExcluded.push({
                index,
                clean,
                reason: EXCLUDED_INDICES.get(index)
            });
            return;
        }

        const norm = normalizeForMatch(clean);
        const compact = normalizeCompact(clean);
        const sizeSig = extractSizeSignature(norm);

        if (seenNorm.has(norm)) {
            inListDuplicates.push({
                index,
                clean,
                duplicateOfIndex: seenNorm.get(norm)
            });
            return;
        }
        seenNorm.set(norm, index);
        uniqueItems.push({ index, raw, clean, norm, compact, sizeSig });
    });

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

    console.log(`\nSource items:               ${RAW_ITEMS.length}`);
    console.log(`Explicitly excluded:        ${explicitlyExcluded.length}`);
    console.log(`In-list exact duplicates:   ${inListDuplicates.length}`);
    console.log(`Unique normalized items:    ${uniqueItems.length}`);
    console.log(`Already exists in DB:       ${alreadyInDb.length}`);
    console.log(`${isApply ? 'To insert' : 'Would insert'}:                  ${toInsert.length}`);
    console.log(`Near-duplicate warnings:    ${nearDuplicates.length}`);

    if (explicitlyExcluded.length > 0) {
        console.log('\n--- Explicitly Excluded Items ---');
        for (const e of explicitlyExcluded) {
            console.log(`  - #${e.index} "${e.clean}" (${e.reason})`);
        }
    }

    if (inListDuplicates.length > 0) {
        console.log('\n--- In-List Normalized Duplicates (auto-skipped) ---');
        for (const d of inListDuplicates) {
            console.log(`  - #${d.index} "${d.clean}" (duplicate of #${d.duplicateOfIndex})`);
        }
    }

    if (alreadyInDb.length > 0) {
        console.log('\n--- Already Exists in DB (skipped) ---');
        for (const { item, existing } of alreadyInDb) {
            console.log(`  - #${item.index} "${item.clean}" -> matches DB#${existing.id} "${existing.name}" (active=${existing.is_active}, deleted=${existing.is_deleted})`);
        }
    }

    if (nearDuplicates.length > 0) {
        console.log('\n--- Near-Duplicate Warnings (for manual review) ---');
        for (const w of nearDuplicates) {
            console.log(`  - [${w.type}] ${w.a}  <-->  ${w.b}  (${w.reason})`);
        }
    }

    if (!isApply) {
        console.log('\n[DRY-RUN] No changes written to PostgreSQL. Re-run with --apply to insert.');
        process.exit(0);
    }

    // Apply mode: run inside a transaction and re-verify existence before each insert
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
