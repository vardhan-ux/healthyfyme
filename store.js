/* =========================================================
   GYM TRACKER — Data Store (localStorage backed)
   Keys are namespaced per-user so multiple accounts on the
   same browser don't collide.
   ========================================================= */
const Store = (() => {
  const USERS_KEY = 'gt_users';
  const SESSION_KEY = 'gt_session';

  function _readUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  }
  function _writeUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function signup({ name, email, password, age, height, weight }) {
    const users = _readUsers();
    if (users[email]) return { ok: false, error: 'An account with this email already exists.' };
    users[email] = {
      name, email, password, age: age || null,
      height: height || null, weight: weight || null,
      createdAt: Date.now()
    };
    _writeUsers(users);
    localStorage.setItem(`gt_workouts_${email}`, JSON.stringify([]));
    localStorage.setItem(`gt_activeplan_${email}`, JSON.stringify(null));
    return { ok: true };
  }

  function login(email, password) {
    const users = _readUsers();
    const u = users[email];
    if (!u || u.password !== password) return { ok: false, error: 'Invalid email or password.' };
    localStorage.setItem(SESSION_KEY, email);
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function currentUser() {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const users = _readUsers();
    return users[email] || null;
  }

  function updateUser(email, patch) {
    const users = _readUsers();
    if (!users[email]) return;
    users[email] = { ...users[email], ...patch };
    _writeUsers(users);
  }

  function requireAuth() {
    const u = currentUser();
    if (!u) window.location.href = 'index.html';
    return u;
  }

  // ---- Workouts ----
  function getWorkouts(email) {
    return JSON.parse(localStorage.getItem(`gt_workouts_${email}`) || '[]');
  }
  function addWorkout(email, entry) {
    const list = getWorkouts(email);
    list.unshift({ id: Date.now().toString(36), ...entry });
    localStorage.setItem(`gt_workouts_${email}`, JSON.stringify(list));
  }
  function deleteWorkout(email, id) {
    const list = getWorkouts(email).filter(w => w.id !== id);
    localStorage.setItem(`gt_workouts_${email}`, JSON.stringify(list));
  }

  // ---- Active plan ----
  function getActivePlan(email) {
    return JSON.parse(localStorage.getItem(`gt_activeplan_${email}`) || 'null');
  }
  function setActivePlan(email, plan) {
    localStorage.setItem(`gt_activeplan_${email}`, JSON.stringify(plan));
  }

  return {
    signup, login, logout, currentUser, updateUser, requireAuth,
    getWorkouts, addWorkout, deleteWorkout,
    getActivePlan, setActivePlan
  };
})();

/* ---------- Workout plan templates (static seed data) ---------- */
const PLAN_TEMPLATES = [
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    tag: '6-day split',
    goal: 'Hypertrophy',
    days: [
      { day: 'Push', exercises: ['Bench Press 4x8', 'Overhead Press 3x10', 'Incline DB Press 3x10', 'Tricep Pushdown 3x12'] },
      { day: 'Pull', exercises: ['Deadlift 3x5', 'Pull-ups 4x8', 'Barbell Row 3x10', 'Bicep Curl 3x12'] },
      { day: 'Legs', exercises: ['Squat 4x6', 'Romanian Deadlift 3x10', 'Leg Press 3x12', 'Calf Raise 4x15'] }
    ]
  },
  {
    id: 'fullbody',
    name: 'Full Body Strength',
    tag: '3-day split',
    goal: 'Strength',
    days: [
      { day: 'Day A', exercises: ['Squat 5x5', 'Bench Press 5x5', 'Barbell Row 5x5'] },
      { day: 'Day B', exercises: ['Deadlift 1x5', 'Overhead Press 5x5', 'Pull-ups 4x8'] }
    ]
  },
  {
    id: 'bbsplit',
    name: 'Bro Split',
    tag: '5-day split',
    goal: 'Muscle isolation',
    days: [
      { day: 'Chest', exercises: ['Bench Press 4x10', 'Incline Fly 3x12', 'Cable Crossover 3x15'] },
      { day: 'Back', exercises: ['Lat Pulldown 4x10', 'Seated Row 3x12', 'Hyperextension 3x15'] },
      { day: 'Shoulders', exercises: ['Overhead Press 4x10', 'Lateral Raise 4x15', 'Rear Delt Fly 3x15'] },
      { day: 'Arms', exercises: ['Barbell Curl 4x10', 'Skull Crusher 4x10', 'Hammer Curl 3x12'] },
      { day: 'Legs', exercises: ['Squat 4x10', 'Lunges 3x12', 'Leg Curl 3x12'] }
    ]
  },
  {
    id: 'beginner',
    name: 'Beginner Foundations',
    tag: '3-day split',
    goal: 'Form & habit building',
    days: [
      { day: 'Day A', exercises: ['Goblet Squat 3x10', 'Push-ups 3x10', 'Plank 3x30s'] },
      { day: 'Day B', exercises: ['DB Row 3x10', 'Glute Bridge 3x12', 'Standing Curl 3x12'] }
    ]
  }
];
