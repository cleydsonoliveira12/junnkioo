// ========================================
// UTILITARIOS
// ========================================

export function showToast(msg) {
    const box = document.getElementById('toastBox');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { if (t.parentNode) t.remove(); }, 3000);
}

export function calcDiscount(priceStr, oldPriceStr) {
    if (!oldPriceStr) return null;
    const p = parseFloat(priceStr.replace(/[^\d,]/g, '').replace(',', '.'));
    const o = parseFloat(oldPriceStr.replace(/[^\d,]/g, '').replace(',', '.'));
    if (!p || !o || o <= p) return null;
    return Math.round((1 - p / o) * 100);
}

export function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let w = img.width;
                let h = img.height;
                const maxW = 500;
                const maxH = 500;
                if (w > maxW) { h = h * (maxW / w); w = maxW; }
                if (h > maxH) { w = w * (maxH / h); h = maxH; }
                canvas.width = Math.round(w);
                canvas.height = Math.round(h);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.6));
            };
            img.onerror = reject;
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}
