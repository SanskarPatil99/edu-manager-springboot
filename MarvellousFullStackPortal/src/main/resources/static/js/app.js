/* Marvellous Portal — dashboard logic */
const $ = id => document.getElementById(id);
const state = { students: [], courses: [], enrollments: [], announcements: [], stats: null, page: 'dashboard' };

const PAGES = {
  dashboard:     { title: 'Dashboard',     sub: 'Your institute at a glance', action: null },
  students:      { title: 'Students',      sub: 'Manage everyone who learns with you', action: '＋ Add student' },
  courses:       { title: 'Courses',       sub: 'Your course catalog', action: '＋ Add course' },
  enrollments:   { title: 'Enrollments',   sub: 'Enroll students and track their progress', action: null },
  announcements: { title: 'Notice board',  sub: 'Share news with everyone', action: '＋ New announcement' }
};

const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/* ---------------- boot ---------------- */
(async function init() {
  try {
    const me = await api('/api/auth/me');
    $('uName').textContent = me.fullName;
    $('uRole').textContent = me.role;
    $('avatar').textContent = initials(me.fullName);
  } catch (e) { return; }           // api() already redirects to login on 401
  await loadAll();
  const start = location.hash.replace('#', '');
  go(PAGES[start] ? start : 'dashboard');
})();

async function loadAll() {
  try {
    const [students, courses, enrollments, announcements, stats] = await Promise.all([
      api('/api/students'), api('/api/courses'), api('/api/enrollments'), api('/api/announcements'), api('/api/dashboard/stats')
    ]);
    Object.assign(state, { students, courses, enrollments, announcements, stats });
  } catch (e) { toast(e.message, 'error'); }
  renderAll();
}

function renderAll() {
  renderDashboard(); renderStudents(); renderCourses(); renderEnrollments(); renderAnnouncements();
}

/* ---------------- navigation ---------------- */
function go(page) {
  state.page = page;
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
  document.querySelectorAll('#menu button').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  const cfg = PAGES[page];
  $('pageTitle').textContent = cfg.title;
  $('pageSub').textContent = cfg.sub;
  const btn = $('primaryAction');
  btn.style.display = cfg.action ? '' : 'none';
  btn.textContent = cfg.action || '';
  $('sidebar').classList.remove('open');
  history.replaceState(null, '', '#' + page);
  if (page === 'dashboard') renderDashboard();
}
$('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.page); });
$('menuToggle').onclick = () => $('sidebar').classList.toggle('open');
$('primaryAction').onclick = () => {
  ({ students: () => studentModal(), courses: () => courseModal(), announcements: () => annModal() }[state.page] || (() => {}))();
};
$('logout').onclick = async () => {
  try { await api('/api/auth/logout', 'POST'); } catch (e) {}
  location.href = '/login.html';
};

/* ---------------- modal helpers ---------------- */
function openModal(html) { $('modal').innerHTML = html; $('overlay').classList.add('open'); const f = $('modal').querySelector('input,select,textarea'); if (f) f.focus(); }
function closeModal() { $('overlay').classList.remove('open'); }
$('overlay').addEventListener('mousedown', e => { if (e.target === $('overlay')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function confirmBox(message, onYes) {
  openModal(`<h3>Are you sure?</h3><p style="color:var(--muted);line-height:1.6;margin-bottom:22px">${esc(message)}</p>
    <div class="modal-actions"><button class="btn ghost" id="cNo">Cancel</button><button class="btn danger" id="cYes">Yes, delete</button></div>`);
  $('cNo').onclick = closeModal;
  $('cYes').onclick = async () => { closeModal(); await onYes(); };
}

async function run(promise, okMsg) {
  try { await promise; if (okMsg) toast(okMsg, 'success'); await loadAll(); return true; }
  catch (e) { toast(e.message, 'error'); return false; }
}

/* ---------------- DASHBOARD ---------------- */
function renderDashboard() {
  const s = state.stats; if (!s) return;
  countUp($('sStudents'), s.students);
  countUp($('sCourses'), s.courses);
  countUp($('sEnroll'), s.enrollments);
  countUp($('sRevenue'), s.revenue, { prefix: '₹', duration: 1500 });
  $('avgBadge').textContent = `avg progress ${s.avgProgress}% · ${s.completed} completed`;

  const entries = Object.entries(s.perCourse || {});
  const max = Math.max(1, ...entries.map(([, v]) => v));
  $('bars').innerHTML = entries.length ? entries.map(([k, v]) => `
    <div class="bar-row"><div class="top"><span>${esc(k)}</span><span>${v} student${v === 1 ? '' : 's'}</span></div>
    <div class="bar"><i data-w="${(v / max) * 100}"></i></div></div>`).join('')
    : `<div class="empty"><span class="em">📭</span>No courses yet</div>`;
  requestAnimationFrame(() => setTimeout(() =>
    document.querySelectorAll('#bars .bar i').forEach(i => (i.style.width = i.dataset.w + '%')), 60));

  $('dashAnn').innerHTML = annHtml(state.announcements.slice(0, 3), false) ||
    `<div class="empty"><span class="em">🔔</span>No announcements</div>`;
}

/* ---------------- STUDENTS ---------------- */
$('studentSearch').addEventListener('input', renderStudents);
function renderStudents() {
  const q = $('studentSearch').value.trim().toLowerCase();
  const list = state.students.filter(s => [s.name, s.email, s.city].join(' ').toLowerCase().includes(q));
  $('studentBody').innerHTML = list.length ? list.map((s, i) => `
    <tr style="animation-delay:${i * 40}ms">
      <td><div class="person"><div class="avatar">${esc(initials(s.name))}</div><div>${esc(s.name)}<small>${esc(s.email)}</small></div></div></td>
      <td>${esc(s.phone || '—')}</td><td>${esc(s.city || '—')}</td>
      <td><span class="badge ${s.status === 'ACTIVE' ? 'ok' : 'off'}">${esc(s.status)}</span></td>
      <td><div class="row-actions">
        <button title="Edit" data-edit="${s.id}">✏️</button><button class="del" title="Delete" data-del="${s.id}">🗑️</button></div></td>
    </tr>`).join('')
    : `<tr><td colspan="5"><div class="empty"><span class="em">🎓</span>No students found</div></td></tr>`;
}
$('studentBody').addEventListener('click', e => {
  const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
  if (ed) studentModal(state.students.find(s => s.id == ed.dataset.edit));
  if (del) {
    const s = state.students.find(x => x.id == del.dataset.del);
    confirmBox(`Delete ${s.name}? Their enrollments will be removed too.`, () => run(api('/api/students/' + s.id, 'DELETE'), 'Student deleted'));
  }
});
function studentModal(s) {
  const edit = !!s; s = s || { name: '', email: '', phone: '', city: '', status: 'ACTIVE' };
  openModal(`<h3>${edit ? 'Edit student' : 'Add student'}</h3>
    <form id="sForm" novalidate>
      <div class="field"><label>FULL NAME</label><input class="input" id="fName" value="${esc(s.name)}" required></div>
      <div class="field"><label>EMAIL</label><input class="input" id="fEmail" type="email" value="${esc(s.email)}" required></div>
      <div class="row2">
        <div class="field"><label>PHONE</label><input class="input" id="fPhone" value="${esc(s.phone)}"></div>
        <div class="field"><label>CITY</label><input class="input" id="fCity" value="${esc(s.city)}"></div>
      </div>
      <div class="field"><label>STATUS</label><select class="input" id="fStatus">
        <option ${s.status === 'ACTIVE' ? 'selected' : ''}>ACTIVE</option><option ${s.status === 'INACTIVE' ? 'selected' : ''}>INACTIVE</option></select></div>
      <div class="modal-actions"><button type="button" class="btn ghost" id="mCancel">Cancel</button><button class="btn">${edit ? 'Save changes' : 'Add student'}</button></div>
    </form>`);
  $('mCancel').onclick = closeModal;
  $('sForm').onsubmit = async ev => {
    ev.preventDefault();
    const body = { name: $('fName').value.trim(), email: $('fEmail').value.trim(), phone: $('fPhone').value.trim(), city: $('fCity').value.trim(), status: $('fStatus').value };
    const ok = await run(api(edit ? '/api/students/' + s.id : '/api/students', edit ? 'PUT' : 'POST', body), edit ? 'Student updated' : 'Student added');
    if (ok) closeModal();
  };
}

/* ---------------- COURSES ---------------- */
$('courseSearch').addEventListener('input', renderCourses);
function renderCourses() {
  const q = $('courseSearch').value.trim().toLowerCase();
  const list = state.courses.filter(c => [c.title, c.instructor, c.level].join(' ').toLowerCase().includes(q));
  $('courseGrid').innerHTML = list.length ? list.map((c, i) => `
    <div class="glass course" style="animation-delay:${i * 70}ms">
      <div class="ic">${esc(c.icon || '💻')}</div>
      <h4>${esc(c.title)}</h4>
      <p>${esc(c.description || '')}</p>
      <div class="meta"><span>👤 ${esc(c.instructor || 'TBA')}</span><span>⏱ ${c.durationWeeks} wks</span><span>${esc(c.level)}</span><span>🎓 ${c.enrolled} enrolled</span></div>
      <div class="foot"><span class="price grad-text">${money(c.fee)}</span>
        <div class="row-actions"><button title="Edit" data-edit="${c.id}">✏️</button><button class="del" title="Delete" data-del="${c.id}">🗑️</button></div></div>
    </div>`).join('')
    : `<div class="empty" style="grid-column:1/-1"><span class="em">📚</span>No courses found</div>`;
}
$('courseGrid').addEventListener('click', e => {
  const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
  if (ed) courseModal(state.courses.find(c => c.id == ed.dataset.edit));
  if (del) {
    const c = state.courses.find(x => x.id == del.dataset.del);
    confirmBox(`Delete "${c.title}"? ${c.enrolled} enrollment(s) will be removed.`, () => run(api('/api/courses/' + c.id, 'DELETE'), 'Course deleted'));
  }
});
function courseModal(c) {
  const edit = !!c; c = c || { title: '', description: '', instructor: '', icon: '💻', durationWeeks: 4, fee: 0, level: 'Beginner' };
  const lv = ['Beginner', 'Intermediate', 'Advanced'];
  openModal(`<h3>${edit ? 'Edit course' : 'Add course'}</h3>
    <form id="cForm" novalidate>
      <div class="row2">
        <div class="field"><label>TITLE</label><input class="input" id="cTitle" value="${esc(c.title)}" required></div>
        <div class="field"><label>ICON (EMOJI)</label><input class="input" id="cIcon" value="${esc(c.icon)}" maxlength="4"></div>
      </div>
      <div class="field"><label>DESCRIPTION</label><textarea class="input" id="cDesc">${esc(c.description)}</textarea></div>
      <div class="row2">
        <div class="field"><label>INSTRUCTOR</label><input class="input" id="cInst" value="${esc(c.instructor)}"></div>
        <div class="field"><label>LEVEL</label><select class="input" id="cLevel">${lv.map(l => `<option ${l === c.level ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      </div>
      <div class="row2">
        <div class="field"><label>DURATION (WEEKS)</label><input class="input" id="cDur" type="number" min="1" value="${c.durationWeeks}"></div>
        <div class="field"><label>FEE (₹)</label><input class="input" id="cFee" type="number" min="0" value="${c.fee}"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn ghost" id="mCancel">Cancel</button><button class="btn">${edit ? 'Save changes' : 'Add course'}</button></div>
    </form>`);
  $('mCancel').onclick = closeModal;
  $('cForm').onsubmit = async ev => {
    ev.preventDefault();
    const body = { title: $('cTitle').value.trim(), icon: $('cIcon').value.trim() || '💻', description: $('cDesc').value.trim(),
      instructor: $('cInst').value.trim(), level: $('cLevel').value, durationWeeks: +$('cDur').value || 1, fee: +$('cFee').value || 0 };
    const ok = await run(api(edit ? '/api/courses/' + c.id : '/api/courses', edit ? 'PUT' : 'POST', body), edit ? 'Course updated' : 'Course added');
    if (ok) closeModal();
  };
}

/* ---------------- ENROLLMENTS ---------------- */
function renderEnrollments() {
  const keepS = $('enStudent').value, keepC = $('enCourse').value;
  $('enStudent').innerHTML = state.students.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('') || '<option value="">No students</option>';
  $('enCourse').innerHTML = state.courses.map(c => `<option value="${c.id}">${esc(c.icon || '')} ${esc(c.title)}</option>`).join('') || '<option value="">No courses</option>';
  if (keepS) $('enStudent').value = keepS;
  if (keepC) $('enCourse').value = keepC;

  $('enrollBody').innerHTML = state.enrollments.length ? state.enrollments.map((e, i) => `
    <tr style="animation-delay:${i * 35}ms">
      <td><div class="person"><div class="avatar">${esc(initials(e.student.name))}</div><div>${esc(e.student.name)}<small>${esc(e.student.email)}</small></div></div></td>
      <td>${esc(e.course.icon || '')} ${esc(e.course.title)}</td>
      <td>${fmtDate(e.enrolledOn)}</td>
      <td><div class="progress-cell"><input type="range" min="0" max="100" step="5" value="${e.progress}" data-prog="${e.id}"><b>${e.progress}%</b></div></td>
      <td><div class="row-actions"><button class="del" title="Remove" data-del="${e.id}">🗑️</button></div></td>
    </tr>`).join('')
    : `<tr><td colspan="5"><div class="empty"><span class="em">🧾</span>No enrollments yet — enroll your first student above</div></td></tr>`;
}
$('enrollForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  if (!$('enStudent').value || !$('enCourse').value) return toast('Add a student and a course first', 'error');
  await run(api('/api/enrollments', 'POST', { studentId: +$('enStudent').value, courseId: +$('enCourse').value }), 'Student enrolled 🎉');
});
$('enrollBody').addEventListener('input', e => {
  const r = e.target.closest('[data-prog]'); if (r) r.nextElementSibling.textContent = r.value + '%';
});
let progTimer;
$('enrollBody').addEventListener('change', e => {
  const r = e.target.closest('[data-prog]'); if (!r) return;
  clearTimeout(progTimer);
  progTimer = setTimeout(async () => {
    try {
      await api(`/api/enrollments/${r.dataset.prog}/progress`, 'PUT', { progress: +r.value });
      toast('Progress saved', 'success');
      state.stats = await api('/api/dashboard/stats');
    } catch (err) { toast(err.message, 'error'); }
  }, 250);
});
$('enrollBody').addEventListener('click', e => {
  const del = e.target.closest('[data-del]'); if (!del) return;
  const en = state.enrollments.find(x => x.id == del.dataset.del);
  confirmBox(`Remove ${en.student.name} from ${en.course.title}?`, () => run(api('/api/enrollments/' + en.id, 'DELETE'), 'Enrollment removed'));
});

/* ---------------- ANNOUNCEMENTS ---------------- */
function annHtml(list, deletable) {
  return list.map(a => `
    <div class="ann">
      <div class="t"><span>${esc(a.title)}</span><span style="display:flex;gap:8px;align-items:center">
        <span class="badge ${esc(String(a.tag).toLowerCase())}">${esc(a.tag)}</span>
        ${deletable ? `<span class="row-actions"><button class="del" data-del="${a.id}" title="Delete">🗑️</button></span>` : ''}</span></div>
      <div class="m">${esc(a.message || '')}</div>
      <div class="d">${new Date(a.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div>
    </div>`).join('');
}
function renderAnnouncements() {
  $('annList').innerHTML = annHtml(state.announcements, true) || `<div class="empty"><span class="em">🔔</span>No announcements yet</div>`;
}
$('annList').addEventListener('click', e => {
  const del = e.target.closest('[data-del]'); if (!del) return;
  confirmBox('Delete this announcement?', () => run(api('/api/announcements/' + del.dataset.del, 'DELETE'), 'Announcement deleted'));
});
function annModal() {
  openModal(`<h3>New announcement</h3>
    <form id="aForm" novalidate>
      <div class="field"><label>TITLE</label><input class="input" id="aTitle" required></div>
      <div class="field"><label>MESSAGE</label><textarea class="input" id="aMsg"></textarea></div>
      <div class="field"><label>TAG</label><select class="input" id="aTag"><option>INFO</option><option>NEW</option><option>EVENT</option></select></div>
      <div class="modal-actions"><button type="button" class="btn ghost" id="mCancel">Cancel</button><button class="btn">Publish</button></div>
    </form>`);
  $('mCancel').onclick = closeModal;
  $('aForm').onsubmit = async ev => {
    ev.preventDefault();
    const ok = await run(api('/api/announcements', 'POST', { title: $('aTitle').value.trim(), message: $('aMsg').value.trim(), tag: $('aTag').value }), 'Announcement published 📣');
    if (ok) closeModal();
  };
}
