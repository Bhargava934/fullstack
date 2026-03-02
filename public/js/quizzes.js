import { fetchAPI, showToast } from './utils.js';

let timerInterval;

export async function loadAvailableQuizzes() {
    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';
    try {
        const quizzes = await fetchAPI('/api/quizzes');
        if (quizzes.length === 0) {
            content.innerHTML = '<p class="text-center">No published quizzes available at this time.</p>';
            return;
        }

        let html = '<div class="quiz-grid">';
        quizzes.forEach(q => {
            html += `
                <div class="glass-panel quiz-card">
                    <h3>${q.title}</h3>
                    <p>${q.description || 'No description provided.'}</p>
                    <div class="quiz-meta">
                        <span>⏱ ${q.time_limit} mins</span>
                        <span>🎯 Pass: ${q.passing_score}%</span>
                    </div>
                    <button class="btn btn-primary" onclick="window.startQuiz(${q.id}, ${q.time_limit})">Take Quiz</button>
                    <small class="mt-3 text-emerald" style="text-align: right;">Instructor: ${q.created_by_name}</small>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;
    } catch (err) {
        content.innerHTML = '<p class="text-center" style="color: var(--danger);">Failed to load quizzes.</p>';
    }
}

window.startQuiz = async (quizId, timeLimit) => {
    if (!confirm('Are you sure you want to start this quiz? The timer will begin immediately.')) return;

    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';

    try {
        const quiz = await fetchAPI(`/api/quizzes/${quizId}`);
        if (!quiz.questions || quiz.questions.length === 0) {
            showToast('This quiz has no questions.', 'error');
            loadAvailableQuizzes();
            return;
        }

        renderQuizUI(quiz);
    } catch (err) {
        loadAvailableQuizzes();
    }
};

let currentQuizObj = null;
let currentQuestionIndex = 0;
let userAnswers = {};
let timeLeft = 0;

function renderQuizUI(quiz) {
    currentQuizObj = quiz;
    currentQuestionIndex = 0;
    userAnswers = {};
    timeLeft = quiz.time_limit * 60; // seconds

    const content = document.getElementById('appContent');

    content.innerHTML = `
        <div class="glass-panel" style="padding: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--glass-border); padding-bottom: 1rem; margin-bottom: 2rem;">
                <h2>${quiz.title}</h2>
                <div style="font-size: 1.5rem; color: var(--danger); font-family: monospace; font-weight: bold;" id="quizTimer">
                    --:--
                </div>
            </div>
            <div id="quizContainer"></div>
            <div style="display: flex; justify-content: space-between; margin-top: 2rem;">
                <button class="btn btn-primary" id="prevBtn" style="width: auto; background: var(--blue-light);">Previous</button>
                <button class="btn btn-primary" id="nextBtn" style="width: auto;">Next</button>
                <button class="btn btn-primary" id="submitQuizBtn" style="width: auto; background: var(--success); display: none;">Submit Quiz</button>
            </div>
        </div>
    `;

    document.getElementById('prevBtn').addEventListener('click', () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderCurrentQuestion();
        }
    });

    document.getElementById('nextBtn').addEventListener('click', () => {
        if (currentQuestionIndex < currentQuizObj.questions.length - 1) {
            currentQuestionIndex++;
            renderCurrentQuestion();
        }
    });

    document.getElementById('submitQuizBtn').addEventListener('click', () => submitQuiz(false));

    startTimer();
    renderCurrentQuestion();
}

function startTimer() {
    updateTimerDisplay();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            showToast('Time is up! Auto-submitting quiz...', 'error');
            submitQuiz(true);
        }
    }, 1000);
}

function updateTimerDisplay() {
    const el = document.getElementById('quizTimer');
    if (!el) {
        clearInterval(timerInterval);
        return;
    }
    const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const secs = (timeLeft % 60).toString().padStart(2, '0');
    el.textContent = `${mins}:${secs}`;
}

function renderCurrentQuestion() {
    const container = document.getElementById('quizContainer');
    const q = currentQuizObj.questions[currentQuestionIndex];
    if (!q) return;

    let html = `
        <div style="margin-bottom: 1.5rem;">
            <h3 style="color: var(--gold); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.5rem;">
                Question ${currentQuestionIndex + 1} of ${currentQuizObj.questions.length}
            </h3>
            <p style="font-size: 1.2rem; margin-top: 1rem;">${q.question_text}</p>
            ${q.image_url ? `<img src="${q.image_url}" style="max-width: 100%; max-height: 300px; border-radius: 8px; margin-top: 1rem;">` : ''}
        </div>
        <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 2rem;">
    `;

    q.options.forEach(opt => {
        const isChecked = userAnswers[q.id] == opt.id ? 'checked' : '';
        html += `
            <label style="display: flex; align-items: center; gap: 1rem; background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px; cursor: pointer; border: 1px solid var(--glass-border); transition: 0.3s;" 
                   onmouseover="this.style.background='rgba(46,196,182,0.1)'" onmouseout="this.style.background='rgba(255,255,255,0.05)'">
                <input type="radio" name="question_${q.id}" value="${opt.id}" ${isChecked} onchange="window.saveAnswer(${q.id}, ${opt.id})">
                <span style="font-size: 1.1rem;">${opt.option_text}</span>
            </label>
        `;
    });

    html += `</div>`;
    container.innerHTML = html;

    document.getElementById('prevBtn').style.display = currentQuestionIndex === 0 ? 'none' : 'block';

    if (currentQuestionIndex === currentQuizObj.questions.length - 1) {
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('submitQuizBtn').style.display = 'block';
    } else {
        document.getElementById('nextBtn').style.display = 'block';
        document.getElementById('submitQuizBtn').style.display = 'none';
    }
}

window.saveAnswer = (qId, optId) => {
    userAnswers[qId] = optId;
};

async function submitQuiz(force = false) {
    if (!force) {
        const unanswered = currentQuizObj.questions.length - Object.keys(userAnswers).length;
        if (unanswered > 0) {
            if (!confirm(`You have ${unanswered} unanswered questions. Are you sure you want to submit?`)) return;
        } else {
            if (!confirm('Are you sure you want to submit your final answers?')) return;
        }
    }

    clearInterval(timerInterval);
    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';

    try {
        const data = await fetchAPI(`/api/attempts/${currentQuizObj.id}`, {
            method: 'POST',
            body: JSON.stringify({ answers: userAnswers })
        });

        let resultHtml = `
            <div class="glass-panel" style="padding: 3rem; text-align: center;">
                <h2>Quiz Results</h2>
                <div style="font-size: 4rem; margin: 2rem 0; color: ${data.passed ? 'var(--success)' : 'var(--danger)'};">
                    ${data.score}%
                </div>
                <h3>${data.passed ? '🎉 Congratulations, you passed!' : 'Better luck next time.'}</h3>
                ${data.certificateNumber ? `
                    <div style="margin-top: 2rem;">
                        <p>Your certificate has been generated successfully.</p>
                        <a href="/api/certificates/${data.attemptId}" class="btn btn-primary" target="_blank" style="margin-top: 1rem; width: auto;">Download PDF Certificate</a>
                        <p style="margin-top: 1rem; font-size: 0.9rem; font-family: monospace; color: var(--gold);">Verification ID: <br>${data.certificateNumber}</p>
                    </div>
                ` : ''}
                <button class="btn btn-primary" style="margin-top: 2rem; width: auto; background: var(--blue-light);" onclick="document.dispatchEvent(new CustomEvent('navToMyAttempts'))">View My Attempts</button>
            </div>
        `;

        content.innerHTML = resultHtml;
    } catch (err) {
        showToast('Failed to submit quiz', 'error');
        import('./dashboard.js').then(d => d.loadDashboardHome());
    }
}

export async function loadMyInstructorQuizzes() {
    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';

    try {
        const quizzes = await fetchAPI('/api/quizzes/my');
        if (quizzes.length === 0) {
            content.innerHTML = `
                <div class="glass-panel text-center" style="padding: 2rem;">
                    <p>You haven't created any quizzes yet.</p>
                    <button class="btn btn-primary mt-3" style="width:auto;" onclick="window.navToCreateQuiz()">Create Your First Quiz</button>
                </div>
            `;
            return;
        }

        let html = `
            <div style="display:flex; justify-content: space-between; align-items:center;">
                <h3>Manage Quizzes</h3>
                <button class="btn btn-primary" style="width:auto;" onclick="window.navToCreateQuiz()">+ New Quiz</button>
            </div>
            <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Questions</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
        `;

        quizzes.forEach(q => {
            html += `
                <tr>
                    <td>${q.title}</td>
                    <td>${q.question_count}</td>
                    <td>
                        <span class="badge ${q.is_published ? 'badge-success' : 'badge-danger'}">
                            ${q.is_published ? 'Published' : 'Draft'}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-primary" style="padding: 0.3rem 0.6rem; font-size:0.8rem; width:auto; background: ${q.is_published ? 'var(--blue-light)' : 'var(--success)'};" onclick="window.togglePublish(${q.id}, ${!q.is_published})">
                            ${q.is_published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button class="btn btn-primary" style="padding: 0.3rem 0.6rem; font-size:0.8rem; width:auto; margin-left: 0.5rem;" onclick="window.manageQuiz(${q.id})">
                            Manage
                        </button>
                    </td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        content.innerHTML = html;
    } catch (err) {
        content.innerHTML = '<p class="text-center" style="color: var(--danger);">Failed to load quizzes.</p>';
    }
}

window.navToCreateQuiz = () => {
    showCreateQuizForm();
};

window.togglePublish = async (id, status) => {
    try {
        await fetchAPI(`/api/quizzes/${id}/publish`, {
            method: 'PATCH',
            body: JSON.stringify({ is_published: status })
        });
        showToast(`Quiz ${status ? 'published' : 'unpublished'}`, 'success');
        loadMyInstructorQuizzes();
    } catch (e) { }
};

window.manageQuiz = async (quizId) => {
    const content = document.getElementById('appContent');
    content.innerHTML = '<div class="skeleton" style="height: 400px; width: 100%;"></div>';
    try {
        const quiz = await fetchAPI(`/api/quizzes/${quizId}`);
        const qCount = quiz.questions ? quiz.questions.length : 0;

        let html = `
            <div class="glass-panel" style="padding: 2rem;">
                <div style="display:flex; justify-content: space-between;">
                    <h2>${quiz.title} <small class="badge ${quiz.is_published ? 'badge-success' : 'badge-danger'}">${quiz.is_published ? 'Published' : 'Draft'}</small></h2>
                    <button class="btn btn-primary" style="width: auto; background: var(--blue-light);" onclick="window.loadMyInstructorQuizzes()">Back</button>
                </div>
                <p>${quiz.description}</p>
                <div style="margin-top: 2rem; border-top: 1px solid var(--glass-border); padding-top: 1rem;">
                    <h3>Questions (${qCount})</h3>
                    <div id="questionsList" style="margin-top: 1rem;"></div>
                    <button class="btn btn-primary mt-3" style="width: auto;" onclick="window.showAddQuestionForm(${quiz.id})">+ Add Question</button>
                    <button class="btn btn-primary mt-3" style="width: auto; background: var(--emerald); margin-left: 1rem;" onclick="window.viewAttempts(${quiz.id})">View User Attempts</button>
                </div>
            </div>
        `;
        content.innerHTML = html;

        const qList = document.getElementById('questionsList');
        if (qCount === 0) {
            qList.innerHTML = '<p style="color:var(--gray-200);">No questions added yet. Add questions before publishing.</p>';
        } else {
            let qHtml = '';
            quiz.questions.forEach((q, i) => {
                qHtml += `
                    <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                        <div style="display:flex; gap:1rem; align-items: flex-start;">
                            ${q.image_url ? `<img src="${q.image_url}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">` : ''}
                            <div style="flex:1;">
                                <strong style="color: var(--gold);">Q${i + 1}: ${q.question_text}</strong>
                                <ul style="margin-top: 0.5rem; padding-left: 1.5rem;">
                                    ${q.options.map(o => `<li style="color: ${o.is_correct ? 'var(--success)' : 'var(--white)'}">${o.option_text} ${o.is_correct ? '<strong>(Correct)</strong>' : ''}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>
                `;
            });
            qList.innerHTML = qHtml;
        }

    } catch (e) {
        showToast('Failed to load quiz management', 'error');
    }
};

window.viewAttempts = (quizId) => {
    import('./attempts.js').then(m => m.loadAllAttemptsForQuiz(quizId));
};

export function showCreateQuizForm() {
    const content = document.getElementById('appContent');
    content.innerHTML = `
        <div class="glass-panel" style="padding: 2rem; max-width: 600px; margin: 0 auto;">
            <h2 style="color: var(--emerald); margin-bottom: 1.5rem;">Create New Quiz</h2>
            <form id="createQuizForm">
                <div class="form-group">
                    <label>Quiz Title</label>
                    <input type="text" id="cqTitle" class="form-control" required>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea id="cqDesc" class="form-control" rows="3"></textarea>
                </div>
                <div style="display: flex; gap: 1rem;">
                    <div class="form-group" style="flex: 1;">
                        <label>Time Limit (minutes)</label>
                        <input type="number" id="cqTime" class="form-control" value="30" required>
                    </div>
                    <div class="form-group" style="flex: 1;">
                        <label>Passing Score (%)</label>
                        <input type="number" id="cqPass" class="form-control" value="60" required>
                    </div>
                </div>
                <div class="form-group" style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="checkbox" id="cqPublish" style="width: 20px; height: 20px;">
                    <label style="margin-bottom: 0; font-size: 1.1rem; cursor: pointer;" for="cqPublish">Publish immediately</label>
                </div>
                <button type="submit" class="btn btn-primary" style="margin-top: 1rem;">Create Quiz</button>
            </form>
        </div>
    `;

    document.getElementById('createQuizForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('cqTitle').value;
        const description = document.getElementById('cqDesc').value;
        const time_limit = document.getElementById('cqTime').value;
        const passing_score = document.getElementById('cqPass').value;
        const is_published = document.getElementById('cqPublish').checked;

        try {
            const data = await fetchAPI('/api/quizzes', {
                method: 'POST',
                body: JSON.stringify({ title, description, time_limit, passing_score, is_published })
            });
            showToast('Quiz created successfully', 'success');
            window.manageQuiz(data.id);
        } catch (err) { }
    });
}

window.showAddQuestionForm = (quizId) => {
    const container = document.getElementById('modalContainer');
    container.innerHTML = `
        <div class="modal">
            <div class="glass-panel modal-content">
                <h3 style="color: var(--emerald); margin-bottom: 1rem;">Add Question</h3>
                <form id="addQForm">
                    <div class="form-group">
                        <label>Question Text</label>
                        <textarea id="aqText" class="form-control" rows="2" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Image Upload (optional)</label>
                        <input type="file" id="aqImage" class="form-control" accept="image/*" style="background: rgba(255,255,255,0.05); padding: 0.5rem; border-radius: 8px;">
                    </div>
                    
                    <h4 style="margin: 1rem 0; color: var(--gold);">Answer Options</h4>
                    <p style="font-size: 0.85rem; color: var(--gray-200); margin-bottom: 1rem;">Select the radio button next to the correct answer.</p>
                    <div id="optionsContainer">
                        ${[1, 2, 3, 4].map(i => `
                            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.8rem;">
                                <input type="radio" name="correctOpt" value="${i - 1}" ${i === 1 ? 'checked' : ''} title="Mark as correct" style="width: 20px; height: 20px; cursor: pointer;">
                                <input type="text" class="form-control opt-input" placeholder="Option ${i} text" required>
                            </div>
                        `).join('')}
                    </div>

                    <div class="modal-actions">
                        <button type="button" class="btn btn-primary" style="background: var(--blue-light); width: auto;" onclick="document.getElementById('modalContainer').innerHTML=''">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="width: auto;">Save Question</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.getElementById('addQForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const qText = document.getElementById('aqText').value;
        const correctIndex = document.querySelector('input[name="correctOpt"]:checked').value;
        const optInputs = document.querySelectorAll('.opt-input');

        const options = Array.from(optInputs).map((input, idx) => ({
            option_text: input.value,
            is_correct: parseInt(correctIndex) === idx
        }));

        const formData = new FormData();
        formData.append('question_text', qText);
        formData.append('options', JSON.stringify(options));

        const imageFile = document.getElementById('aqImage').files[0];
        if (imageFile) {
            formData.append('image', imageFile);
        }

        try {
            await fetchAPI(`/api/quizzes/${quizId}/questions`, {
                method: 'POST',
                body: formData
            });
            showToast('Question added', 'success');
            document.getElementById('modalContainer').innerHTML = '';
            window.manageQuiz(quizId);
        } catch (err) { }
    });
};

document.addEventListener('navToMyAttempts', () => {
    const a = document.querySelectorAll('.nav-link');
    a.forEach(n => {
        if (n.textContent.includes('My Attempts')) {
            n.click();
        }
    });
});

window.loadAvailableQuizzes = loadAvailableQuizzes;
window.loadMyInstructorQuizzes = loadMyInstructorQuizzes;
