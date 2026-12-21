const ArabicReshaper = require('arabic-reshaper');
const bidi = require('bidi-js');

window.ArabicReshaper = ArabicReshaper;
window.bidi = bidi;

window.fixArabic = function(text) {
    if (text === null || text === undefined || text === '') return text;
    const str = String(text);
    // If no Arabic characters, preserve as-is without reshaper overhead
    if (!/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(str)) {
        return str;
    }
    try {
        const bidiEngine = bidi();
        // 1. Reshape standard Arabic characters into presentation forms
        const reshaped = ArabicReshaper.convertArabic(str);
        // 2. Compute proper Unicode Bidi embedding levels (handles RTL runs, numbers, neutrals)
        const embeddingLevels = bidiEngine.getEmbeddingLevels(reshaped, 'rtl');
        // 3. Reorder into visual order for LTR canvas/PDF drawing
        const out = bidiEngine.getReorderedString(reshaped, embeddingLevels);
        return out;
    } catch(e) {
        console.error('Arabic reshaper error:', e);
        return text;
    }
};

// Helper to clean conflicting jsPDF internal bidi/reshaper hooks
window.cleanJsPDFEvents = function(doc) {
    if (!doc || !doc.internal || !doc.internal.events) return doc;
    try {
        const topics = doc.internal.events.getTopics();
        if (topics.preProcessText) {
            delete topics.preProcessText;
        }
        if (topics.postProcessText) {
            for (let key in topics.postProcessText) {
                const fnStr = topics.postProcessText[key][0].toString();
                if (fnStr.includes('doBidiReorder') || fnStr.includes('bidiEngine') || fnStr.includes('isInputVisual')) {
                    delete topics.postProcessText[key];
                }
            }
        }
    } catch(e) {
        console.warn('Could not clean jsPDF events:', e);
    }
    return doc;
};

// Automatically disable conflicting bidi hooks from jsPDF API if jsPDF is loaded
function disableJsPDFInternalBidi() {
    try {
        const jspdfObj = window.jspdf || (typeof jsPDF !== 'undefined' ? { jsPDF: jsPDF } : null);
        if (jspdfObj && jspdfObj.jsPDF && jspdfObj.jsPDF.API) {
            if (Array.isArray(jspdfObj.jsPDF.API.events)) {
                jspdfObj.jsPDF.API.events = jspdfObj.jsPDF.API.events.filter(function(ev) {
                    if (!ev || !ev[1]) return true;
                    const fnStr = ev[1].toString();
                    if (ev[0] === 'preProcessText') return false;
                    if (ev[0] === 'postProcessText' && (fnStr.includes('doBidiReorder') || fnStr.includes('bidiEngine') || fnStr.includes('isInputVisual'))) return false;
                    return true;
                });
            }
        }
    } catch(e) {
        console.warn('Could not auto-disable jsPDF internal bidi:', e);
    }
}

disableJsPDFInternalBidi();
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', disableJsPDFInternalBidi);
    } else {
        disableJsPDFInternalBidi();
    }
}
