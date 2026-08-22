// ========================================
// SISTEMA DE ADMIN / SENHA
// ========================================
import { showToast } from './utils.js';
import { renderProducts } from './card.js';
import { openAddPanel } from './form.js';

export let isAdmin = false;

const adminBtn = document.getElementById('adminBtn');
const passwordModal = document.getElementById('passwordModal');
const passwordInput = document.getElementById('passwordInput');
const passwordError = document.getElementById('passwordError');
const modalConfirm = document.getElementById('modalConfirm');
const modalCancel = document.getElementById('modalCancel');
const adminBar = document.getElementById('adminBar');

export function openPasswordModal() {
    passwordInput.value = '';
    passwordError.textContent = '';
    passwordModal.classList.add('open');
    setTimeout(() => passwordInput.focus(), 150);
}

export function closePasswordModal() {
    passwordModal.classList.remove('open');
}

export function login() {
    if (passwordInput.value === window.ADMIN_PASSWORD) {
        isAdmin = true;
        window.__isAdmin = true;
        closePasswordModal();
        adminBar.classList.add('open');
        renderProducts(document.getElementById('searchInput')?.value || '');
        showToast('Logado com sucesso');
    } else {
        passwordError.textContent = 'Senha incorreta';
        passwordInput.value = '';
        passwordInput.focus();
        passwordInput.style.animation = 'none';
        void passwordInput.offsetHeight;
        passwordInput.style.animation = 'shake 0.4s ease';
    }
}

export function logout() {
    isAdmin = false;
    window.__isAdmin = false;
    adminBar.classList.remove('open');
    const addPanel = document.getElementById('addPanel');
    if (addPanel) addPanel.classList.remove('open');
    renderProducts(document.getElementById('searchInput')?.value || '');
    showToast('Sessao encerrada');
}

adminBtn.addEventListener('click', () => {
    if (isAdmin) { openAddPanel(); } else { openPasswordModal(); }
});

modalConfirm.addEventListener('click', login);
modalCancel.addEventListener('click', closePasswordModal);
document.getElementById('logoutBtn').addEventListener('click', logout);

passwordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') login();
    if (e.key === 'Escape') closePasswordModal();
    passwordError.textContent = '';
});

passwordModal.addEventListener('click', (e) => {
    if (e.target === passwordModal) closePasswordModal();
});
