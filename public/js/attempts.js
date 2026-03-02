import { fetchAPI } from './utils.js';

export async function loadMyAttempts() {
    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';

    try {
        const attempts = await fetchAPI('/api/attempts/my');
        if (attempts.length === 0) {
            content.innerHTML = '<div class="glass-panel text-center" style="padding: 2rem;"><p>You have no quiz attempts yet. Head over to Available Quizzes to get started!</p></div>';
            return;
        }

        let html = `
            <h3>My Attempts & Certificates</h3>
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Quiz Title</th>
                        <th>Score</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
        `;

        attempts.forEach(a => {
            const dateStr = new Date(a.attempted_at).toLocaleDateString({ year: 'numeric', month: 'short', day: 'numeric' });
            const badge = a.passed ? 'badge-success' : 'badge-danger';
            const statusStr = a.passed ? 'Passed' : 'Failed';

            let certLink = '<span style="color: var(--gray-200);">-</span>';
            if (a.passed && a.certificate_number) {
                certLink = `<a href="/api/certificates/${a.id}" target="_blank" class="btn btn-primary" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; width: auto; background: var(--emerald); text-decoration: none;">Download Certificate</a>`;
            }

            html += `
                <tr>
                    <td>${dateStr}</td>
                    <td><strong>${a.quiz_title}</strong></td>
                    <td style="font-weight: bold; color: ${a.passed ? 'var(--success)' : 'var(--danger)'}">${a.score}%</td>
                    <td><span class="badge ${badge}">${statusStr}</span></td>
                    <td>${certLink}</td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        content.innerHTML = html;
    } catch (err) {
        content.innerHTML = '<p class="text-center" style="color: var(--danger);">Failed to load attempts history.</p>';
    }
}

export async function loadAllAttemptsForQuiz(quizId) {
    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';

    try {
        const attempts = await fetchAPI(`/api/attempts/quiz/${quizId}`);

        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h3>Quiz Attempts</h3>
                <div>
                    <a href="/api/attempts/quiz/${quizId}?export=csv" class="btn btn-primary" target="_blank" style="width: auto; background: var(--success); margin-right: 1rem; text-decoration: none;">Export as CSV</a>
                    <button class="btn btn-primary" style="width: auto; background: var(--blue-light);" onclick="window.manageQuiz(${quizId})">Back to Quiz</button>
                </div>
            </div>
        `;

        if (attempts.length === 0) {
            html += '<div class="glass-panel text-center" style="padding: 2rem;"><p>No attempts recorded for this quiz yet.</p></div>';
        } else {
            html += `
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Student</th>
                            <th>Score</th>
                            <th>Status</th>
                            <th>Certificate Ver. No.</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            attempts.forEach(a => {
                const dateStr = new Date(a.attempted_at).toLocaleDateString({ year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                const badge = a.passed ? 'badge-success' : 'badge-danger';
                const statusStr = a.passed ? 'Passed' : 'Failed';

                html += `
                    <tr>
                        <td>${dateStr}</td>
                        <td>
                            <strong>${a.full_name}</strong><br>
                            <small style="color: var(--gray-200);">${a.email}</small>
                        </td>
                        <td style="font-weight: bold;">${a.score}%</td>
                        <td><span class="badge ${badge}">${statusStr}</span></td>
                        <td style="font-family: monospace; font-size: 0.85rem; color: var(--gold);">${a.certificate_number || '-'}</td>
                    </tr>
                `;
            });

            html += '</tbody></table>';
        }

        content.innerHTML = html;
    } catch (err) {
        content.innerHTML = '<p class="text-center" style="color: var(--danger);">Failed to load quiz attempts.</p>';
    }
}
