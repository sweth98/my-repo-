/* CanPlus – Partners & Contact Us pages
   Navigation, scroll reveals, category preselection and form handling. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- navigation ---------- */
  var menuBtn = $('[data-menu]'), side = $('#sidenav'), overlay = $('.sn-overlay');
  var wide = matchMedia('(min-width: 1280px)');   // sidebar is permanent on wide screens
  function openSide() {
    side.classList.add('open'); overlay.classList.add('show');
    menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
    side.focus({ preventScroll: true });
  }
  function closeSide(restore) {
    side.classList.remove('open'); overlay.classList.remove('show');
    menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
    if (restore && !wide.matches) menuBtn.focus();
  }
  if (menuBtn && side) {
    menuBtn.addEventListener('click', function () { side.classList.contains('open') ? closeSide(true) : openSide(); });
    $$('[data-sn-close]').forEach(function (el) { el.addEventListener('click', function () { closeSide(true); }); });
    $$('a', side).forEach(function (a) { a.addEventListener('click', function () { if (!wide.matches) closeSide(false); }); });
    (wide.addEventListener ? wide.addEventListener.bind(wide, 'change') : wide.addListener.bind(wide))(function () { closeSide(false); });
  }
  $$('.navdrop-btn').forEach(function (b) {
    if (b.tagName === 'A') return;   // "Partners" is a real link; its menu opens on hover/focus
    b.addEventListener('click', function () {
      var d = b.parentElement, open = !d.classList.contains('open');
      $$('.navdrop.open').forEach(function (o) { o.classList.remove('open'); var bb = $('.navdrop-btn', o); if (bb.tagName === 'BUTTON') bb.setAttribute('aria-expanded', 'false'); });
      if (open) { d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    $$('.navdrop.open').forEach(function (o) { o.classList.remove('open'); });
    if (side && side.classList.contains('open')) closeSide(true);
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navdrop')) $$('.navdrop.open').forEach(function (o) { o.classList.remove('open'); });
  });
  /* keep keyboard focus inside the sidebar while it is an open drawer */
  if (side) side.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || wide.matches || !side.classList.contains('open')) return;
    var f = $$('a[href],button,summary', side).filter(function (x) { return x.offsetParent !== null; });
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- sidebar contents – highlight the section being read ---------- */
  /* Sidebar links point at /partners#id and /contact-us#id; only the ones for the page we are on are tracked. */
  function pageName(p) { return (p.split('/').pop() || '').replace(/\.html$/, '').replace(/^index$/, ''); }
  var here = pageName(location.pathname) || pageName(location.pathname.replace(/\/$/, ''));
  var spy = $$('#sidenav a[data-spy]').filter(function (a) {
    var n = pageName(a.pathname) || pageName(a.pathname.replace(/\/$/, ''));
    return n === here && a.hash && document.getElementById(a.hash.slice(1));
  });
  if (spy.length && 'IntersectionObserver' in window) {
    var map = {};
    spy.forEach(function (a) { (map[a.hash.slice(1)] = map[a.hash.slice(1)] || []).push(a); });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        spy.forEach(function (a) { a.removeAttribute('aria-current'); });
        map[e.target.id].forEach(function (a) { a.setAttribute('aria-current', 'location'); });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { so.observe(document.getElementById(id)); });
  }

  /* ---------- scroll reveal ---------- */
  /* Content is only hidden while JS is running (html.js). If the observer never reports
     anything (some embedded previews, print, automated tools) everything is shown. */
  var rev = $$('.reveal'), seen = false;
  function showAll() { rev.forEach(function (el) { el.classList.add('show'); }); }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      seen = true;
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
    setTimeout(function () { if (!seen) showAll(); }, 1200);
  } else { showAll(); }
  window.addEventListener('beforeprint', showAll);

  /* ---------- category preselection ---------- */
  /* Links such as /partners?type=technology#enquiry or elements with data-preselect
     set the dropdown, then scroll to and focus the form. */
  function preselect(form, value) {
    var sel = $('select[data-preselect-target]', form);
    if (!sel || !value) return false;
    var opt = $$('option', sel).filter(function (o) { return (o.dataset.key || '').toLowerCase() === value.toLowerCase(); })[0];
    if (!opt) return false;
    sel.value = opt.value;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  var mainForm = $('form[data-ajax-form]');
  if (mainForm) {
    var key = new URLSearchParams(location.search).get('type') || new URLSearchParams(location.search).get('topic');
    if (key) preselect(mainForm, key);
    $$('[data-preselect]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (preselect(mainForm, a.getAttribute('data-preselect'))) {
          e.preventDefault();
          history.replaceState(null, '', location.pathname + '?type=' + a.getAttribute('data-preselect') + '#enquiry');
          var target = $('#enquiry') || mainForm;
          target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
          setTimeout(function () { var s = $('select[data-preselect-target]', mainForm); if (s) s.focus({ preventScroll: true }); }, 500);
        }
      });
    });
  }

  /* ---------- forms ---------- */
  /* Submissions go to the same endpoint the live site already uses (/forms/submit.php),
     which answers JSON {ok:true}. Success is only ever shown after that confirmation. */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var URLRX = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/i;
  var FREE = /@(gmail|yahoo|hotmail|outlook|live|icloud|aol)\./i;

  function fieldOf(el) { return el.closest('.field'); }
  function setErr(el, msg) {
    var f = fieldOf(el), err = $('.err', f);
    if (msg) { el.setAttribute('aria-invalid', 'true'); err.textContent = msg; }
    else { el.removeAttribute('aria-invalid'); err.textContent = ''; }
  }
  function check(el) {
    var v = el.value.trim(), label = $('label', fieldOf(el)).firstChild.textContent.trim();
    if (el.required && !v) return el.tagName === 'SELECT' ? 'Please choose an option.' : 'Please enter ' + (/^(a|e|i|o|u)/i.test(label) ? 'an ' : 'a ') + label.toLowerCase() + '.';
    if (v && el.type === 'email' && !EMAIL.test(v)) return 'Please enter a valid email address, like name@organisation.com.';
    if (v && el.dataset.type === 'url' && !URLRX.test(v)) return 'Please enter a valid website, like www.example.com.';
    if (v && el.minLength > 0 && v.length < el.minLength) return 'Please add a little more detail (at least ' + el.minLength + ' characters).';
    return '';
  }

  $$('form[data-ajax-form]').forEach(function (form) {
    var status = $('.form-status', form), success = form.parentElement.querySelector('.form-success'), btn = $('button[type=submit]', form);
    var fields = $$('input:not([type=hidden]), select, textarea', form).filter(function (e) { return !e.closest('.hp'); });
    var tokenReady = fetchToken(form);

    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value || el.hasAttribute('aria-invalid')) setErr(el, check(el)); });
      el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) setErr(el, check(el)); });
      el.addEventListener('change', function () { if (el.hasAttribute('aria-invalid')) setErr(el, check(el)); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status'; status.textContent = '';
      var first = null;
      fields.forEach(function (el) { var m = check(el); setErr(el, m); if (m && !first) first = el; });
      if (first) {
        status.className = 'form-status error show';
        status.textContent = 'Please check the highlighted fields and try again.';
        first.focus(); return;
      }
      btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…';
      tokenReady.then(function () {
        var fd = new FormData(form);
        fd.set('source_page', location.pathname);
        var qs = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { fd.set(k, qs.get(k) || ''); });
        return fetch(form.action, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok && d && d.ok, d: d }; });
      }).then(function (r) {
        if (!r.ok) throw new Error((r.d && r.d.error) || '');
        form.hidden = true;
        success.classList.add('show');
        success.setAttribute('tabindex', '-1'); success.focus();
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        form.reset();
      }).catch(function (err) {
        status.className = 'form-status error show';
        status.textContent = (err && err.message) || 'Sorry, we could not send your enquiry just now. Nothing has been submitted. Please try again, or email info@canplus.io.';
        status.focus && status.setAttribute('tabindex', '-1'); status.focus();
      }).then(function () { btn.disabled = false; btn.textContent = btn.dataset.label; });
    });

    var again = success && $('[data-reset-form]', success);
    if (again) again.addEventListener('click', function () { success.classList.remove('show'); form.hidden = false; $('input,select', form).focus(); });
  });

  /* The live endpoint issues a signed timing token (_t) when a page is rendered by the
     server. These pages are static, so read one from an existing server-rendered page
     on the same origin. If that is unavailable the form still posts and the server decides. */
  function fetchToken(form) {
    var t = $('input[name=_t]', form);
    if (!t || t.value) return Promise.resolve();
    return fetch('/consultation', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (html) { var m = /name="_t"\s+value="([^"]+)"/.exec(html); if (m) t.value = m[1]; })
      .catch(function () {});
  }
})();
