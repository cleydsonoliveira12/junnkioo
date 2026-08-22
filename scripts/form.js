// ========================================
// FORMULARIO (Adicionar / Editar)
// ========================================
import { showToast, compressImage } from './utils.js';
import { renderProducts } from './card.js';

let uploadedImage = null;
let imageWasRemoved = false;
let editingId = null;

const addPanel = document.getElementById('addPanel');
const addForm = document.getElementById('addForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const fileInput = document.getElementById('fileInput');
const uploadZone = document.getElementById('uploadZone');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const uploadPreview = document.getElementById('uploadPreview');
const previewImg = document.getElementById('previewImg');
const removeImgBtn = document.getElementById('removeImg');

export function openAddPanel() {
    editingId = null;
    formTitle.textContent = 'Novo Produto';
    submitBtn.textContent = 'Salvar Produto';
    resetForm();
    addPanel.classList.add('open');
    setTimeout(() => addPanel.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
}

export function openEditPanel(id) {
    const p = findProduct(id);
    if (!p) return;
    editingId = id;
    formTitle.textContent = 'Editar Produto';
    submitBtn.textContent = 'Salvar Alteracoes';

    document.getElementById('fName').value = p.name || '';
    document.getElementById('fPrice').value = p.price || '';
    document.getElementById('fOldPrice').value = p.oldPrice || '';
    document.getElementById('fDesc').value = p.description || '';
    document.getElementById('fBadge').value = p.badge || '';
    document.getElementById('fLink').value = p.link || '';

    if (p.image) {
        uploadedImage = p.image;
        imageWasRemoved = false;
        previewImg.src = p.image;
        uploadPlaceholder.style.display = 'none';
        uploadPreview.classList.add('active');
    } else {
        clearImage();
    }

    addPanel.classList.add('open');
    setTimeout(() => addPanel.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
}

export function closeAddPanel() {
    addPanel.classList.remove('open');
    resetForm();
}

export function resetForm() {
    addForm.reset();
    editingId = null;
    uploadedImage = null;
    imageWasRemoved = false;
    fileInput.value = '';
    previewImg.src = '';
    uploadPreview.classList.remove('active');
    uploadPlaceholder.style.display = '';
}

function showPreview(src) {
    uploadedImage = src;
    imageWasRemoved = false;
    previewImg.src = src;
    uploadPlaceholder.style.display = 'none';
    uploadPreview.classList.add('active');
}

function clearImage() {
    uploadedImage = null;
    imageWasRemoved = true;
    fileInput.value = '';
    previewImg.src = '';
    uploadPreview.classList.remove('active');
    uploadPlaceholder.style.display = '';
}

function findProduct(id) {
    for (const p of window.PRODUCTS_DATA) {
        if (p.id === id) return p;
    }
    return null;
}

function getNextId() {
    let m = 0;
    for (const p of window.PRODUCTS_DATA) {
        if (p.id > m) m = p.id;
    }
    return m + 1;
}

function generateAndDownload() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', window.location.href, true);
    xhr.responseType = 'text';
    xhr.onload = function() {
        if (xhr.status !== 200 && xhr.status !== 0) {
            doDownload(document.documentElement.outerHTML);
            return;
        }
        doDownload(xhr.responseText);
    };
    xhr.onerror = function() {
        doDownload(document.documentElement.outerHTML);
    };
    xhr.send();
}

function doDownload(html) {
    if (html.indexOf('<!DOCTYPE') === -1) {
        html = '<!DOCTYPE html>
' + html;
    }
    const newData = 'var PRODUCTS_DATA = ' + JSON.stringify(window.PRODUCTS_DATA) + ';
var ADMIN_PASSWORD = ' + JSON.stringify(window.ADMIN_PASSWORD) + ';
';
    const startMark = '/* MARCADOR: os dados ficam aqui dentro do script */';
    const endMark = '/* MARCADOR_FIM_DADOS */';
    const startIdx = html.indexOf(startMark);
    const endIdx = html.indexOf(endMark);
    if (startIdx !== -1 && endIdx !== -1) {
        html = html.substring(0, startIdx) + startMark + '
' + newData + endMark + html.substring(endIdx + endMark.length);
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
}

// Event Listeners
fileInput.addEventListener('change', async function() {
    const file = this.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
        const c = await compressImage(file);
        showPreview(c);
    } catch (e) { showToast('Erro ao processar imagem'); }
});

removeImgBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    clearImage();
});

uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('dragover');
});

uploadZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
});

uploadZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        try { showPreview(await compressImage(file)); }
        catch (err) { showToast('Erro ao processar imagem'); }
    }
});

document.getElementById('closeAdd').addEventListener('click', closeAddPanel);
document.getElementById('clearForm').addEventListener('click', resetForm);

addForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const badge = document.getElementById('fBadge').value;
    if (!badge) { showToast('Selecione uma categoria'); return; }

    const name = document.getElementById('fName').value.trim();
    const price = document.getElementById('fPrice').value.trim();
    const oldPrice = document.getElementById('fOldPrice').value.trim() || null;
    const description = document.getElementById('fDesc').value.trim() || null;
    const link = document.getElementById('fLink').value.trim();

    if (!name || !price || !link) { showToast('Preencha os campos obrigatorios'); return; }

    if (editingId !== null) {
        const idx = window.PRODUCTS_DATA.findIndex(p => p.id === editingId);
        if (idx === -1) return;

        let finalImage;
        if (uploadedImage && !imageWasRemoved) finalImage = uploadedImage;
        else if (imageWasRemoved) finalImage = null;
        else finalImage = window.PRODUCTS_DATA[idx].image;

        window.PRODUCTS_DATA[idx] = {
            id: editingId,
            name,
            price,
            oldPrice,
            image: finalImage,
            description,
            badge,
            link
        };

        generateAndDownload();
        renderProducts(document.getElementById('searchInput')?.value || '');
        closeAddPanel();
        showToast('Produto atualizado - baixe o arquivo');

    } else {
        window.PRODUCTS_DATA.push({
            id: getNextId(),
            name,
            price,
            oldPrice,
            image: uploadedImage || null,
            description,
            badge,
            link
        });

        generateAndDownload();
        renderProducts(document.getElementById('searchInput')?.value || '');
        closeAddPanel();
        showToast('Produto adicionado - baixe o arquivo');

        setTimeout(() => {
            const el = document.getElementById('sec-' + badge);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 200);
    }
});
