// Condition definitions matching the 3 assessment score bands
const PLAN_CONFIG = {
  severe: {
    label: 'SEVERE CONDITION (Score 1.0 – 3.5)',
    loginRule: 'Daily login required',
    durationRule: '2 Months (60 days)',
    focus: 'Gentle daily grounding, mood check-in & emotional support',
    targetLogins: 60,
    unitLabel: 'days',
    tasks: [
      {
        id: 's1',
        title: '5-Minute Deep Breathing (4-7-8)',
        detail: 'Slowly calm your nervous system once a day.'
      },
      {
        id: 's2',
        title: 'Daily Mood & 1-Line Check-In',
        detail: 'Write down how you are feeling today in one short sentence.'
      },
      {
        id: 's3',
        title: '10-Minute Sunlight & Hydration Break',
        detail: 'Drink a glass of water and step into fresh air.'
      },
      {
        id: 's4',
        title: 'Reach Out to One Trusted Person',
        detail: 'Send a short message or talk to a friend or family member.'
      },
      {
        id: 's5',
        title: '30-Minute Screen-Free Sleep Wind-Down',
        detail: 'Rest your mind before bedtime without phone scrolling.'
      }
    ]
  },
  moderate: {
    label: 'MODERATE CONDITION (Score 3.6 – 7.0)',
    loginRule: '3 times login per week',
    durationRule: '2 Months (8 weeks / 24 sessions)',
    focus: 'Stress management, guided reflection & steady balance',
    targetLogins: 24,
    unitLabel: 'sessions',
    tasks: [
      {
        id: 'm1',
        title: '10-Minute Guided Mindfulness / Breathing',
        detail: 'Take 10 quiet minutes to reset your focus.'
      },
      {
        id: 'm2',
        title: 'Write One Journal Reflection',
        detail: 'Note what caused stress today and one helpful thought.'
      },
      {
        id: 'm3',
        title: '20-Minute Walk or Light Stretching',
        detail: 'Move your body to release built-up tension.'
      },
      {
        id: 'm4',
        title: 'Short Self-Reflection Check-In',
        detail: 'Identify your main emotion and pick one calming activity.'
      },
      {
        id: 'm5',
        title: '1-Hour Evening Digital Detox',
        detail: 'Take a break from social feeds and notifications.'
      }
    ]
  },
  good: {
    label: 'ABOVE 7 – 10 CONDITION (Score 7.1 – 10.0)',
    loginRule: '3 times login per week',
    durationRule: '1 Month (4 weeks / 12 sessions)',
    focus: 'Positive habit maintenance, gratitude & personal growth',
    targetLogins: 12,
    unitLabel: 'sessions',
    tasks: [
      {
        id: 'g1',
        title: 'Write 3 Gratitude Moments',
        detail: 'Capture three good things from your day.'
      },
      {
        id: 'g2',
        title: '15-Minute Creative Hobby or Reading',
        detail: 'Spend focused time on something you enjoy.'
      },
      {
        id: 'g3',
        title: 'Positive Social Connection',
        detail: 'Check in with a friend, classmate, or family member.'
      },
      {
        id: 'g4',
        title: 'Review Weekly Mood & Sleep Habits',
        detail: 'Notice what kept your energy balanced this week.'
      },
      {
        id: 'g5',
        title: 'Celebrate One Weekly Personal Win',
        detail: 'Acknowledge something you handled well this week.'
      }
    ]
  }
};

const STORAGE_KEY = 'mindmitra_standalone_task_planner_v1';

function getDefaultState() {
  return {
    score: 5.5,
    activeBand: null,
    lastAppliedDate: null,
    completedTasks: {
      severe: [],
      moderate: [],
      good: []
    },
    loginCounts: {
      severe: 0,
      moderate: 0,
      good: 0
    },
    lastCheckInDate: {
      severe: null,
      moderate: null,
      good: null
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultState(),
      ...parsed,
      completedTasks: { ...getDefaultState().completedTasks, ...parsed.completedTasks },
      loginCounts: { ...getDefaultState().loginCounts, ...parsed.loginCounts },
      lastCheckInDate: { ...getDefaultState().lastCheckInDate, ...parsed.lastCheckInDate }
    };
  } catch {
    return getDefaultState();
  }
}

function saveState(nextState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
}

// 1 - 3.5 => severe | 3.6 - 7 => moderate | above 7 - 10 => good
function getBandFromScore(score) {
  if (score <= 3.5) return 'severe';
  if (score <= 7.0) return 'moderate';
  return 'good';
}

function clampScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 5.5;
  return Math.min(10, Math.max(1, Math.round(num * 10) / 10));
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

let state = loadState();
let hasAppliedScore = false;
let activeTaskPageBand = null;

function renderSummaryPage() {
  const scoreInput = document.getElementById('scoreInput');
  const scoreRange = document.getElementById('scoreRange');
  const summaryBox = document.getElementById('activeSummary');
  const summaryRules = document.getElementById('summaryRules');
  const summaryScoreWrap = document.getElementById('summaryScoreWrap');
  const openTabLink = document.getElementById('openTasksTabLink');

  if (!scoreInput || !summaryBox) return;

  scoreInput.value = state.score;
  scoreRange.value = state.score;

  if (!hasAppliedScore) {
    summaryBox.className = 'active-summary pending';
    document.getElementById('summaryBadge').textContent = 'WAITING FOR SCORE';
    summaryScoreWrap.innerHTML =
      'Enter a score (1–10) and click <strong>Apply Score</strong> to open your tasks in a new tab';
    summaryRules.classList.add('hidden');
    if (openTabLink) openTabLink.classList.add('hidden');
    return;
  }

  const band = getBandFromScore(state.score);
  const config = PLAN_CONFIG[band];

  summaryBox.className = `active-summary band-${band}`;
  document.getElementById('summaryBadge').textContent = config.label;
  summaryScoreWrap.innerHTML = `Applied Score: <strong id="summaryScore">${state.score.toFixed(1)}</strong> / 10`;
  document.getElementById('summaryLogin').textContent = config.loginRule;
  document.getElementById('summaryDuration').textContent = config.durationRule;
  document.getElementById('summaryFocus').textContent = config.focus;
  summaryRules.classList.remove('hidden');

  if (openTabLink) {
    openTabLink.href = `tasks.html?score=${state.score.toFixed(1)}`;
    openTabLink.classList.remove('hidden');
  }
}

function updateScore(newScore) {
  // Reload latest progress from localStorage so checkmarks made in the tasks tab are preserved
  state = loadState();

  const clamped = clampScore(newScore);
  const newBand = getBandFromScore(clamped);
  const today = new Date().toISOString().split('T')[0];

  // Clear previous field's checkmarks ONLY when a different task field is applied on the same day
  let clearedPrevious = false;
  if (
    state.activeBand &&
    state.activeBand !== newBand &&
    state.lastAppliedDate === today
  ) {
    state.completedTasks[state.activeBand] = [];
    clearedPrevious = true;
  }

  state.score = clamped;
  state.activeBand = newBand;
  state.lastAppliedDate = today;
  hasAppliedScore = true;
  saveState(state);
  renderSummaryPage();
  return clearedPrevious;
}

function initScorePage() {
  const scoreForm = document.getElementById('scoreForm');
  const scoreInput = document.getElementById('scoreInput');
  const scoreRange = document.getElementById('scoreRange');

  scoreInput.addEventListener('input', () => {
    const val = Number(scoreInput.value);
    if (!Number.isNaN(val) && val >= 1 && val <= 10) {
      scoreRange.value = val;
    }
  });

  scoreRange.addEventListener('input', (e) => {
    scoreInput.value = e.target.value;
  });

  scoreForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const clearedPrevious = updateScore(scoreInput.value);
    const targetUrl = `tasks.html?score=${state.score.toFixed(1)}`;
    const newTab = window.open(targetUrl, '_blank');

    if (!newTab || newTab.closed) {
      showToast('Pop-up blocked — click "Open Tasks in New Tab" in the summary box.');
    } else if (clearedPrevious) {
      showToast(`Score ${state.score.toFixed(1)} applied — opened new tab & cleared previous today's checkmarks.`);
    } else {
      showToast(`Score ${state.score.toFixed(1)} applied — opened tasks in a new tab.`);
    }
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      scoreInput.value = btn.dataset.score;
      scoreRange.value = btn.dataset.score;
      showToast(`Score ${btn.dataset.score} selected — click Apply Score to open tasks.`);
    });
  });

  renderSummaryPage();
}

function getScoreForTasksPage() {
  const params = new URLSearchParams(window.location.search);
  const urlScore = params.get('score');
  if (urlScore !== null && urlScore.trim() !== '' && !Number.isNaN(Number(urlScore))) {
    return clampScore(urlScore);
  }
  if (state.activeBand) {
    return clampScore(state.score);
  }
  return null;
}

function renderTaskList(band) {
  const listEl = document.getElementById(`tasks-${band}`);
  if (!listEl) return;

  const config = PLAN_CONFIG[band];
  const doneIds = state.completedTasks[band] || [];
  const isActive = band === activeTaskPageBand;

  listEl.innerHTML = '';

  config.tasks.forEach((task) => {
    const isChecked = doneIds.includes(task.id);

    const li = document.createElement('li');
    li.className = `task-item${isChecked ? ' completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${band}-${task.id}`;
    checkbox.checked = isChecked;
    checkbox.disabled = !isActive;

    const textWrap = document.createElement('label');
    textWrap.htmlFor = `${band}-${task.id}`;
    textWrap.style.cursor = isActive ? 'pointer' : 'not-allowed';
    textWrap.innerHTML = `
      <span class="task-text">${task.title}</span>
      <span class="task-sub">${task.detail}</span>
    `;

    checkbox.addEventListener('change', () => {
      if (!isActive) return;
      toggleTask(band, task.id);
    });

    li.addEventListener('click', (e) => {
      if (!isActive) return;
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'LABEL') {
        checkbox.checked = !checkbox.checked;
        toggleTask(band, task.id);
      }
    });

    li.appendChild(checkbox);
    li.appendChild(textWrap);
    listEl.appendChild(li);
  });

  const checkInBtn = document.querySelector(`.btn-checkin[data-band="${band}"]`);
  if (checkInBtn) {
    checkInBtn.disabled = !isActive;
  }

  document.getElementById(`task-done-${band}`).textContent =
    `${doneIds.length} / ${config.tasks.length} tasks done`;

  const count = state.loginCounts[band] || 0;
  const pct = Math.min(100, Math.round((count / config.targetLogins) * 100));
  document.getElementById(`login-count-${band}`).textContent =
    `${count} / ${config.targetLogins} ${config.unitLabel}`;
  document.getElementById(`login-bar-${band}`).style.width = `${pct}%`;
}

function renderTaskPage() {
  state = loadState();
  const pageScore = getScoreForTasksPage();
  const noScoreState = document.getElementById('noScoreState');
  const fieldsSection = document.getElementById('fieldsSection');
  const scoreLabel = document.getElementById('taskPageScore');

  if (pageScore === null) {
    activeTaskPageBand = null;
    if (noScoreState) noScoreState.classList.remove('hidden');
    if (fieldsSection) fieldsSection.classList.add('hidden');
    return;
  }

  const band = getBandFromScore(pageScore);
  const config = PLAN_CONFIG[band];
  activeTaskPageBand = band;

  if (noScoreState) noScoreState.classList.add('hidden');
  if (fieldsSection) fieldsSection.classList.remove('hidden');
  if (scoreLabel) scoreLabel.textContent = pageScore.toFixed(1);
  document.title = `MindMitra – ${config.label}`;

  ['severe', 'moderate', 'good'].forEach((b) => {
    const card = document.getElementById(`field-${b}`);
    if (!card) return;
    const isMatch = b === band;
    card.classList.toggle('hidden', !isMatch);
    card.classList.toggle('is-active', isMatch);
    if (isMatch) {
      renderTaskList(b);
    }
  });
}

function toggleTask(band, taskId) {
  if (band !== activeTaskPageBand) return;
  state = loadState();
  const current = state.completedTasks[band] || [];
  if (current.includes(taskId)) {
    state.completedTasks[band] = current.filter((id) => id !== taskId);
  } else {
    state.completedTasks[band] = [...current, taskId];
  }
  saveState(state);
  renderTaskList(band);
}

function handleCheckIn(band) {
  if (band !== activeTaskPageBand) return;
  state = loadState();
  const today = new Date().toISOString().split('T')[0];
  const config = PLAN_CONFIG[band];

  if (state.lastCheckInDate[band] === today) {
    showToast(`Already logged check-in for ${band.toUpperCase()} today.`);
    return;
  }

  if (state.loginCounts[band] < config.targetLogins) {
    state.loginCounts[band] += 1;
  }
  state.lastCheckInDate[band] = today;
  saveState(state);
  renderTaskList(band);
  showToast(`Check-in saved (${state.loginCounts[band]}/${config.targetLogins} ${config.unitLabel}).`);
}

function initTasksPage() {
  document.querySelectorAll('.btn-checkin').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleCheckIn(btn.dataset.band);
    });
  });

  const resetBtn = document.getElementById('resetAllBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state = loadState();
      const keepScore = state.score;
      const keepBand = state.activeBand;
      const keepDate = state.lastAppliedDate;
      state = getDefaultState();
      state.score = keepScore;
      state.activeBand = keepBand;
      state.lastAppliedDate = keepDate;
      saveState(state);
      renderTaskPage();
      showToast('Task and login progress reset.');
    });
  }

  // Keep open task tabs synced if a new score is applied in the main tab
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      renderTaskPage();
    }
  });

  renderTaskPage();
}

if (document.getElementById('scoreForm')) {
  initScorePage();
}

if (document.getElementById('taskPageRoot')) {
  initTasksPage();
}