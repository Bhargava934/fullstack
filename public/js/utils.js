export function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => {
            if (container.contains(toast)) {
                container.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

export async function fetchAPI(url, options = {}) {
    try {
        const isFormData = options.body instanceof FormData;
        const headers = options.headers || {};

        if (!isFormData && !headers['Content-Type']) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(url, {
            ...options,
            headers
        });

        // Some responses might not be JSON (like downloading a file)
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") === -1) {
            if (!response.ok) throw new Error('Request failed');
            return response;
        }

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error((data && data.error) || 'An unexpected error occurred');
        }

        return data;
    } catch (err) {
        showToast(err.message, 'error');
        throw err;
    }
}
