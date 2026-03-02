import { fetchAPI, showToast } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                await fetchAPI('/api/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                showToast('Login successful', 'success');
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            } catch (err) {
                // Handled in fetchAPI
            }
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fullName = document.getElementById('fullName').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            if (password !== confirmPassword) {
                return showToast('Passwords do not match', 'error');
            }

            try {
                const data = await fetchAPI('/api/auth/register', {
                    method: 'POST',
                    body: JSON.stringify({ full_name: fullName, email, password })
                });

                showToast(data.message, 'success');
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 2000);
            } catch (err) {
                // Handled in fetchAPI
            }
        });
    }

    // Check auth on non-auth pages
    const path = window.location.pathname;
    if (path.includes('dashboard.html')) {
        checkAuth();
    } else if (path === '/' || path.includes('index.html') || path.includes('register.html')) {
        redirectIfLoggedIn();
    }
});

async function checkAuth() {
    try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
            window.location.href = '/index.html';
        } else {
            const data = await res.json();
            window.currentUser = data.user;
            // Dispatch event for other scripts
            document.dispatchEvent(new CustomEvent('auth:ready', { detail: data.user }));
        }
    } catch (err) {
        window.location.href = '/index.html';
    }
}

async function redirectIfLoggedIn() {
    try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
            window.location.href = '/dashboard.html';
        }
    } catch (err) {
        // Not logged in, stay on page
    }
}

export function logout() {
    fetchAPI('/api/auth/logout', { method: 'POST' })
        .then(() => {
            window.location.href = '/index.html';
        });
}

// Attach logout globally so inline html can call it if needed
window.logout = logout;
