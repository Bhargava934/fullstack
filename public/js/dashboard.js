import { fetchAPI } from './utils.js';
import { loadAvailableQuizzes, showCreateQuizForm, loadMyInstructorQuizzes } from './quizzes.js';
import { loadMyAttempts } from './attempts.js';

let currentUser = null;

document.addEventListener('auth:ready', (e) => {
    currentUser = e.detail;
    initDashboard();
});

function initDashboard() {
    document.getElementById('userNameDisplay').textContent = `Welcome, ${currentUser.full_name}`;
    renderSidebar();
    loadDashboardHome();
}

function renderSidebar() {
    const nav = document.getElementById('sidebarNav');
    nav.innerHTML = '';

    // Common Links
    nav.appendChild(createNavLink('Dashboard', () => loadDashboardHome(), true));

    if (currentUser.role === 'student' || currentUser.role === 'admin') {
        nav.appendChild(createNavLink('Available Quizzes', () => loadAvailableQuizzes()));
    }

    if (currentUser.role === 'student') {
        nav.appendChild(createNavLink('My Attempts & Certificates', () => loadMyAttempts()));
    }

    if (currentUser.role === 'instructor' || currentUser.role === 'admin') {
        nav.appendChild(createNavLink('Create Quiz', () => showCreateQuizForm()));
        nav.appendChild(createNavLink('Manage Quizzes', () => loadMyInstructorQuizzes()));
    }
}

function createNavLink(text, onClick, isActive = false) {
    const a = document.createElement('a');
    a.className = `nav-link ${isActive ? 'active' : ''}`;
    a.textContent = text;
    a.onclick = (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
        a.classList.add('active');
        document.getElementById('pageTitle').textContent = text;
        onClick();
    };
    return a;
}

export async function loadDashboardHome() {
    const content = document.getElementById('appContent');

    let statsHtml = `
        <div class="stats-grid">
            <div class="glass-panel stat-card">
                <h3>Role</h3>
                <div class="value" style="font-size: 1.5rem;">${currentUser.role.toUpperCase()}</div>
            </div>
        </div>
        <div class="glass-panel" style="padding: 2rem; margin-top: 2rem;">
            <h3>Welcome to Quiz Engine</h3>
            <p style="color: var(--gray-200); margin-top: 1rem;">Use the sidebar navigation to access your features.</p>
        </div>
    `;

    content.innerHTML = statsHtml;
}
