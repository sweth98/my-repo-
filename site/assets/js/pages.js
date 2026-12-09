/* CanPlus – Partners & Contact Us pages
   Navigation, scroll reveals, category preselection and form handling. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- navigation ---------- */
  var menuBtn = $('[data-menu]'), mobile = $('[data-mobile]');
  if (menuBtn && mobile) {
    menuBtn.addEventListener('click', function () {
      var open = mobile.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.textContent = open ? '✕' : '☰';
    });
  }
  $$('.navdrop-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.parentElement, open = !d.classList.contains('open');
      $$('.navdrop.open').forEach(function (o) { o.classList.remove('open'); $('.navdrop-btn', o).setAttribute('aria-expanded', 'false'); });
      if (open) { d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    $$('.navdrop.open').forEach(function (o) { o.classList.remove('open'); $('.navdrop-btn', o).setAttribute('aria-expanded', 'false'); });
    if (mobile && mobile.classList.contains('open')) { mobile.classList.remove('open'); menuBtn.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navdrop')) $$('.navdrop.open').forEach(function (o) { o.classList.remove('open'); });
  });
  if (mobile) $$('a', mobile).forEach(function (a) { a.addEventListener('click', function () { mobile.classList.remove('open'); }); });

  /* ---------- scroll reveal ---------- */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('show'); }); }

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
