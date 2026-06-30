/* =========================================================
   GYM TRACKER — Dashboard logic
   ========================================================= */
const user = Store.requireAuth();

if (user) {
  document.getElementById('sidebarName').textContent = user.name;
  document.getElementById('greeting').textContent = `Welcome back, ${user.name.split(' ')[0]}`;
}

/* ---------- Tab navigation ---------- */
const navItems = document.querySelectorAll('.nav-item');
const panels = document.querySelectorAll('.tab-panel');
const mobileNav = document.getElementById('mobileNav');

function activateTab(tab) {
  panels.forEach(p => p.style.display = (p.id === `tab-${tab}`) ? 'block' : 'none');
  navItems.forEach(n => n.classList.toggle('active', n.dataset.tab === tab));
  mobileNav.value = tab;
  if (tab === 'progress') renderProgressCharts();
}

navItems.forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.tab)));
mobileNav.addEventListener('change', () => activateTab(mobileNav.value));

document.getElementById('logoutBtn').addEventListener('click', (e) => {
  e.preventDefault();
  Store.logout();
  window.location.href = 'index.html';
});

/* ---------- Toast helper ---------- */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Overview ---------- */
function renderOverview() {
  const workouts = Store.getWorkouts(user.email);
  document.getElementById('statTotal').textContent = workouts.length;

  const plan = Store.getActivePlan(user.email);
  document.getElementById('statPlan').textContent = plan ? plan.name : 'None';

  // streak ring: unique days trained in last 7 days
  const today = new Date();
  const last7 = new Set();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    last7.add(d.toDateString());
  }
  const daysTrained = new Set(
    workouts
      .map(w => new Date(w.date).toDateString())
      .filter(d => last7.has(d))
  );
  const count = daysTrained.size;
  const circumference = 264;
  const offset = circumference - (count / 7) * circumference;
  document.getElementById('ringFg').style.strokeDashoffset = offset;
  document.getElementById('ringLabel').textContent = `${count}/7`;

  const tbody = document.querySelector('#recentTable tbody');
  tbody.innerHTML = '';
  const recent = workouts.slice(0, 5);
  document.getElementById('recentEmpty').style.display = recent.length ? 'none' : 'block';
  document.getElementById('recentTable').style.display = recent.length ? 'table' : 'none';
  recent.forEach(w => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${formatDate(w.date)}</td><td>${escapeHtml(w.exercise)}</td><td>${w.sets}</td><td>${w.reps}</td><td>${w.weight} kg</td>`;
    tbody.appendChild(tr);
  });
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Log Workout ---------- */
const logForm = document.getElementById('logForm');
logForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const exercise = document.getElementById('exExercise').value.trim();
  const sets = Number(document.getElementById('exSets').value);
  const reps = Number(document.getElementById('exReps').value);
  const weight = Number(document.getElementById('exWeight').value);
  if (!exercise || !sets || !reps || weight < 0) return;

  Store.addWorkout(user.email, {
    date: new Date().toISOString(),
    exercise, sets, reps, weight
  });
  logForm.reset();
  document.getElementById('exExercise').focus();
  showToast('Workout logged ✓');
  renderLogTable();
  renderOverview();
});

function renderLogTable() {
  const workouts = Store.getWorkouts(user.email);
  const tbody = document.querySelector('#logTable tbody');
  tbody.innerHTML = '';
  document.getElementById('logEmpty').style.display = workouts.length ? 'none' : 'block';
  document.getElementById('logTable').style.display = workouts.length ? 'table' : 'none';

  workouts.forEach(w => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(w.date)}</td>
      <td>${escapeHtml(w.exercise)}</td>
      <td>${w.sets}</td>
      <td>${w.reps}</td>
      <td>${w.weight} kg</td>
      <td><button class="del-btn" data-id="${w.id}">Remove</button></td>`;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Store.deleteWorkout(user.email, btn.dataset.id);
      showToast('Entry removed');
      renderLogTable();
      renderOverview();
    });
  });
}

/* ---------- Plans ---------- */
function renderPlans() {
  const grid = document.getElementById('plansGrid');
  const activePlan = Store.getActivePlan(user.email);
  grid.innerHTML = '';

  PLAN_TEMPLATES.forEach(plan => {
    const isActive = activePlan && activePlan.id === plan.id;
    const card = document.createElement('div');
    card.className = 'plan-card';
    card.innerHTML = `
      <span class="tag">${plan.tag}</span>
      <h3>${plan.name}</h3>
      <div style="color:var(--muted);font-size:0.82rem;">${plan.goal}</div>
      <ul>
        ${plan.days.map(d => `<li><strong>${d.day}:</strong> ${d.exercises.join(', ')}</li>`).join('')}
      </ul>
      <button class="use-btn" data-id="${plan.id}">${isActive ? '✓ Active Plan' : 'Set as Active'}</button>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('.use-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = PLAN_TEMPLATES.find(p => p.id === btn.dataset.id);
      Store.setActivePlan(user.email, plan);
      showToast(`"${plan.name}" set as active plan`);
      renderPlans();
      renderOverview();
    });
  });
}

/* ---------- BMI ---------- */
document.getElementById('bmiHeight').value = user.height || '';
document.getElementById('bmiWeight').value = user.weight || '';

document.getElementById('bmiCalcBtn').addEventListener('click', () => {
  const h = Number(document.getElementById('bmiHeight').value);
  const w = Number(document.getElementById('bmiWeight').value);
  if (!h || !w) return;

  const hM = h / 100;
  const bmi = w / (hM * hM);
  let category, color;
  if (bmi < 18.5) { category = 'Underweight'; color = 'var(--volt)'; }
  else if (bmi < 25) { category = 'Normal weight'; color = 'var(--volt)'; }
  else if (bmi < 30) { category = 'Overweight'; color = '#ffb23a'; }
  else { category = 'Obese'; color = 'var(--coral)'; }

  document.getElementById('bmiValue').textContent = bmi.toFixed(1);
  document.getElementById('bmiCategory').textContent = category;
  document.getElementById('bmiResult').style.display = 'block';

  Store.updateUser(user.email, { height: h, weight: w });
});

/* ---------- Progress charts ---------- */
let freqChartInstance, weightChartInstance;

function renderProgressCharts() {
  const workouts = Store.getWorkouts(user.email);
  document.getElementById('progressEmpty').style.display = workouts.length ? 'none' : 'block';
  if (!workouts.length) return;

  // Frequency: last 14 days
  const days = [];
  const counts = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const key = d.toDateString();
    const c = workouts.filter(w => new Date(w.date).toDateString() === key).length;
    days.push(label);
    counts.push(c);
  }

  const freqCtx = document.getElementById('freqChart');
  if (freqChartInstance) freqChartInstance.destroy();
  freqChartInstance = new Chart(freqCtx, {
    type: 'bar',
    data: {
      labels: days,
      datasets: [{ label: 'Sessions', data: counts, backgroundColor: '#c8ff00', borderRadius: 4 }]
    },
    options: chartOptions(false)
  });

  // Exercise weight progression
  const exercises = [...new Set(workouts.map(w => w.exercise))];
  const select = document.getElementById('progressExerciseSelect');
  const prevValue = select.value;
  select.innerHTML = exercises.map(ex => `<option value="${escapeHtml(ex)}">${escapeHtml(ex)}</option>`).join('');
  if (exercises.includes(prevValue)) select.value = prevValue;

  function drawWeightChart(exercise) {
    const points = workouts
      .filter(w => w.exercise === exercise)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    const labels = points.map(p => formatDate(p.date));
    const data = points.map(p => p.weight);

    const ctx = document.getElementById('weightChart');
    if (weightChartInstance) weightChartInstance.destroy();
    weightChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: exercise, data,
          borderColor: '#ff5a36', backgroundColor: 'rgba(255,90,54,0.15)',
          tension: 0.3, fill: true, pointRadius: 3
        }]
      },
      options: chartOptions(true)
    });
  }

  if (exercises.length) {
    drawWeightChart(select.value || exercises[0]);
    select.onchange = () => drawWeightChart(select.value);
  }
}

function chartOptions(showLegend) {
  return {
    responsive: true,
    plugins: { legend: { display: showLegend, labels: { color: '#8a9099' } } },
    scales: {
      x: { ticks: { color: '#8a9099' }, grid: { color: '#2e353c' } },
      y: { ticks: { color: '#8a9099' }, grid: { color: '#2e353c' }, beginAtZero: true }
    }
  };
}

/* ---------- Init ---------- */
renderOverview();
renderLogTable();
renderPlans();

const params = new URLSearchParams(window.location.search);
if (params.get('welcome')) showToast(`Welcome to IRONLOG, ${user.name.split(' ')[0]}!`);
