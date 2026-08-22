// ========================================
// MAIN - Ponto de entrada
// ========================================
import { renderProducts } from './card.js';
import { openAddPanel } from './form.js';
import './admin.js';

// ========================================
// BUSCA
// ========================================
const searchInput = document.getElementById('searchInput');
let searchTimer;

searchInput.addEventListener('input', function() {
    clearTimeout(searchTimer);
    const val = this.value;
    searchTimer = setTimeout(() => renderProducts(val), 250);
});

// ========================================
// NAV SCROLL
// ========================================
const mainNav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
    mainNav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ========================================
// DOWNLOAD MANUAL
// ========================================
document.getElementById('downloadBtn').addEventListener('click', function() {
    generateAndDownload();
    showToast('Arquivo baixado! Suba no GitHub/Vercel para publicar');
});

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

// ========================================
// INICIALIZACAO
// ========================================
renderProducts();
document.getElementById('footerYear').textContent = new Date().getFullYear();

// Botao "Novo Produto" na barra admin
document.getElementById('openAddForm').addEventListener('click', openAddPanel);
