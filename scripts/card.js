// ========================================
// RENDERIZACAO DE CARDS
// ========================================
import { GRID_IDS, BADGE_LABELS } from './config.js';
import { showToast, calcDiscount } from './utils.js';
import { openEditPanel } from './form.js';

export function renderProducts(search = '') {
    const isAdmin = window.__isAdmin || false;
    const t = search.toLowerCase().trim();

    for (const key of GRID_IDS) {
        const grid = document.getElementById('grid-' + key);
        const count = document.getElementById('count-' + key);
        if (!grid) continue;

        grid.innerHTML = '';
        const items = [];

        for (const p of window.PRODUCTS_DATA) {
            if (p.badge !== key) continue;
            if (t && p.name.toLowerCase().indexOf(t) === -1 &&
                (p.description ? p.description.toLowerCase().indexOf(t) === -1 : true)) continue;
            items.push(p);
        }

        if (count) count.textContent = items.length;

        if (!items.length) {
            grid.innerHTML = '<div class="section-empty"><span>📦</span>Nenhum produto nesta categoria' + (t ? ' com esse filtro' : ' ainda') + '</div>';
        } else {
            for (let j = 0; j < items.length; j++) {
                grid.appendChild(makeCard(items[j], j, isAdmin));
            }
        }
    }

    updateTotalCount();
}

function updateTotalCount() {
    const el = document.getElementById('productCount');
    if (el) el.textContent = window.PRODUCTS_DATA.length;
}

export function makeCard(p, delay, isAdmin) {
    const card = document.createElement('article');
    card.className = 'card';
    card.style.animationDelay = Math.min(delay * 0.07, 0.5) + 's';

    const disc = calcDiscount(p.price, p.oldPrice);

    if (p.badge && BADGE_LABELS[p.badge]) {
        const badge = document.createElement('div');
        badge.className = 'card-badge ' + p.badge;
        badge.textContent = BADGE_LABELS[p.badge];
        card.appendChild(badge);
    }

    const imgDiv = document.createElement('div');
    imgDiv.className = 'card-img';
    if (p.image) {
        const img = document.createElement('img');
        img.src = p.image;
        img.alt = p.name;
        img.loading = 'lazy';
        img.onerror = function() { this.parentElement.innerHTML = '<div class="card-img-fallback">🧴</div>'; };
        imgDiv.appendChild(img);
    } else {
        imgDiv.innerHTML = '<div class="card-img-fallback">🧴</div>';
    }
    card.appendChild(imgDiv);

    const body = document.createElement('div');
    body.className = 'card-body';

    const nameEl = document.createElement('h3');
    nameEl.className = 'card-name';
    nameEl.textContent = p.name;
    body.appendChild(nameEl);

    if (p.description) {
        const descEl = document.createElement('p');
        descEl.className = 'card-desc';
        descEl.textContent = p.description;
        body.appendChild(descEl);
    }

    const pr = document.createElement('div');
    pr.className = 'card-price-row';

    const priceEl = document.createElement('span');
    priceEl.className = 'card-price';
    priceEl.textContent = p.price;
    pr.appendChild(priceEl);

    if (p.oldPrice) {
        const op = document.createElement('span');
        op.className = 'card-old-price';
        op.textContent = p.oldPrice;
        pr.appendChild(op);
    }

    if (disc) {
        const d = document.createElement('span');
        d.className = 'card-discount';
        d.textContent = '-' + disc + '%';
        pr.appendChild(d);
    }
    body.appendChild(pr);

    const btn = document.createElement('a');
    btn.className = 'btn-buy';
    btn.href = p.link;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Comprar na Shopee';
    body.appendChild(btn);

    const adminDiv = document.createElement('div');
    adminDiv.className = 'card-admin' + (isAdmin ? ' visible' : '');

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit-card';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openEditPanel(p.id);
    });
    adminDiv.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete-card';
    delBtn.textContent = 'Remover';
    delBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (confirm('Remover "' + p.name + '"?')) {
            window.PRODUCTS_DATA = window.PRODUCTS_DATA.filter(x => x.id !== p.id);
            generateAndDownload();
            renderProducts(document.getElementById('searchInput')?.value || '');
            showToast('Produto removido - baixe o arquivo');
        }
    });
    adminDiv.appendChild(delBtn);

    body.appendChild(adminDiv);
    card.appendChild(body);
    return card;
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
