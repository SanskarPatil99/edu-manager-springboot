/* Shared helpers: theme, toasts, API wrapper, ripple, counters, reveal */
(function () {
  // ---------- theme ----------
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);

  window.toggleTheme = function () {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    document.querySelectorAll('.theme-btn').forEach(b => (b.textContent = next === 'dark' ? '🌙' : '☀️'));
  };
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.theme-btn').forEach(b => {
      b.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '🌙' : '☀️';
      b.addEventListener('click', window.toggleTheme);
    });
  });

  // ---------- escape (prevents XSS when rendering user data) ----------
  window.esc = function (s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  // ---------- toasts ----------
  window.toast = function (msg, type = 'info') {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
  };

  // ---------- API wrapper ----------
  window.api = async function (url, method = 'GET', body) {
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin'
    });
    let data = null;
    const text = await res.text();
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (res.status === 401 && !url.includes('/api/auth/login')) {
      if (!location.pathname.endsWith('login.html')) location.href = '/login.html';
    }
    if (!res.ok) throw new Error((data && data.message) || 'Something went wrong (' + res.status + ')');
    return data;
  };

  // ---------- ripple on buttons ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(s);
    setTimeout(() => s.remove(), 600);
  });

  // ---------- animated counters ----------
  window.countUp = function (el, to, { prefix = '', suffix = '', duration = 1200 } = {}) {
    const start = performance.now();
    const fmt = n => prefix + Math.round(n).toLocaleString('en-IN') + suffix;
    (function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(to * eased);
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  };

  // ---------- scroll reveal ----------
  document.addEventListener('DOMContentLoaded', () => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          en.target.querySelectorAll('[data-count]').forEach(c => {
            if (!c.dataset.done) { c.dataset.done = 1; countUp(c, +c.dataset.count, { suffix: c.dataset.suffix || '' }); }
          });
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach(e => io.observe(e));
  });
})();
