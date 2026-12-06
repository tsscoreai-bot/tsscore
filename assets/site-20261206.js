/* TSSCORE.AI site script — no storage APIs, no third-party scripts unless analytics consent is given */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  /* ---------- Navigation ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.querySelector('.menu-label').textContent = open ? 'Menu' : 'Close';
      nav.classList.toggle('open', !open);
      document.body.classList.toggle('nav-open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { toggle.click(); toggle.focus(); }
    });
  }
  document.querySelectorAll('.nav-more').forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute('aria-controls'));
    function set(open) { btn.setAttribute('aria-expanded', String(open)); menu.classList.toggle('open', open); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) set(false); });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* ---------- Reveal on scroll (content visible without JS) ---------- */
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Copy buttons ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var done = function () { var t = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = t; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { b.textContent = 'Select the text to copy'; });
      } else { b.textContent = 'Select the text to copy'; }
    });
  });

  /* ---------- Agency profit calculator ---------- */
  var usd = function (n, d) { return (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d }); };
  document.querySelectorAll('[data-calc]').forEach(function (root) {
    var q = function (n) { return root.querySelector('[name="' + n + '"]'); };
    var out = function (n) { return root.querySelector('[data-out="' + n + '"]'); };
    var fields = ['wholesale', 'price', 'minutes', 'monthlyFee', 'setupFee', 'otherCosts'];
    var results = root.querySelector('[data-results]');
    var empty = root.querySelector('[data-empty]');
    var warn = root.querySelector('[data-warn]');
    function num(n) {
      var el = q(n); var raw = el.value.trim();
      if (raw === '') { el.removeAttribute('aria-invalid'); return null; }
      var v = Number(raw);
      if (!isFinite(v) || v < 0) { el.setAttribute('aria-invalid', 'true'); return NaN; }
      el.removeAttribute('aria-invalid'); return v;
    }
    function calc() {
      var v = {}; var bad = false;
      fields.forEach(function (f) { v[f] = num(f); if (Number.isNaN(v[f])) bad = true; });
      var ready = !bad && v.wholesale !== null && v.price !== null && v.minutes !== null;
      results.hidden = !ready; empty.hidden = ready;
      empty.textContent = bad ? 'Please enter positive numbers only.' : 'Enter your quoted wholesale rate, your client selling price and estimated monthly minutes to see an estimate.';
      if (!ready) { warn.hidden = true; return; }
      var revenue = v.price * v.minutes;
      var cost = v.wholesale * v.minutes;
      var margin = revenue - cost;
      var pct = revenue > 0 ? (margin / revenue) * 100 : null;
      var fee = v.monthlyFee || 0, other = v.otherCosts || 0, setup = v.setupFee || 0;
      out('revenue').textContent = usd(revenue);
      out('cost').textContent = usd(cost);
      out('margin').textContent = usd(margin);
      out('pct').textContent = pct === null ? '—' : pct.toFixed(1) + '%';
      out('fee').textContent = usd(fee);
      out('other').textContent = usd(-other);
      out('contribution').textContent = usd(margin + fee - other);
      out('setup').textContent = usd(setup);
      warn.hidden = !(v.price < v.wholesale || margin + fee - other < 0);
    }
    root.addEventListener('input', calc);
    root.addEventListener('submit', function (e) { e.preventDefault(); });
    var ex = root.querySelector('[data-example]');
    if (ex) ex.addEventListener('click', function () {
      var e = { wholesale: '0.09', price: '0.25', minutes: '1500', monthlyFee: '', setupFee: '', otherCosts: '' };
      Object.keys(e).forEach(function (k) { q(k).value = e[k]; }); calc();
    });
    var rs = root.querySelector('[data-reset]');
    if (rs) rs.addEventListener('click', function () { fields.forEach(function (f) { q(f).value = ''; }); calc(); });
    calc();
  });

  /* ---------- Enquiry form ---------- */
  var form = document.getElementById('enquiry-form');
  if (form) {
    var localHosts = { 'localhost': 1, '127.0.0.1': 1, '[::1]': 1 };
    var base = form.getAttribute('data-api') || '';
    if (base.indexOf('__PORT_') === 0) base = localHosts[location.hostname] ? 'http://localhost:8000' : null;
    form.querySelector('[name="startedAt"]').value = String(Date.now());
    var statusEl = document.getElementById('form-status');
    var submit = form.querySelector('[type="submit"]');

    function clearErrors() {
      form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      form.querySelectorAll('.err').forEach(function (el) { el.textContent = ''; });
    }
    function showErrors(errors) {
      var first = null;
      Object.keys(errors).forEach(function (k) {
        var err = document.getElementById('err-' + k);
        if (err) err.textContent = errors[k];
        var input = form.querySelector('[name="' + k + '"]');
        if (input) { input.setAttribute('aria-invalid', 'true'); if (!first) first = input; }
      });
      if (first) first.focus();
    }
    function mailtoFallback(data) {
      var body = 'Name: ' + data.name + '\nAgency: ' + data.agency + '\nWebsite: ' + (data.website || '-') +
        '\nScope: ' + data.scope + '\nFeatures: ' + (data.features.join(', ') || '-') +
        '\nCRM / calendar: ' + (data.crm || '-') + '\n\n' + (data.details || '');
      return 'mailto:tsscore.ai@gmail.com?subject=' + encodeURIComponent('Enquiry from ' + data.agency) + '&body=' + encodeURIComponent(body);
    }
    function showStatus(kind, title, msg, data) {
      statusEl.hidden = false;
      statusEl.className = 'full status' + (kind === 'ok' ? ' status--ok' : '');
      statusEl.innerHTML = '';
      var h = document.createElement('h3'); h.textContent = title; statusEl.appendChild(h);
      var p = document.createElement('p'); p.textContent = msg; statusEl.appendChild(p);
      if (kind !== 'ok' && data) {
        var row = document.createElement('div'); row.className = 'btn-row';
        var a = document.createElement('a'); a.className = 'btn btn--sm'; a.href = mailtoFallback(data); a.textContent = 'Send by email instead'; row.appendChild(a);
        var w = document.createElement('a'); w.className = 'btn btn--ghost btn--sm'; w.href = 'https://wa.me/918534803841'; w.target = '_blank'; w.rel = 'noopener noreferrer'; w.textContent = 'Message on WhatsApp'; row.appendChild(w);
        statusEl.appendChild(row);
      }
      statusEl.focus();
    }
    function collect() {
      var fd = new FormData(form);
      return {
        name: (fd.get('name') || '').toString(), email: (fd.get('email') || '').toString(),
        agency: (fd.get('agency') || '').toString(), website: (fd.get('website') || '').toString(),
        scope: (fd.get('scope') || '').toString(), features: fd.getAll('features').map(String),
        crm: (fd.get('crm') || '').toString(), details: (fd.get('details') || '').toString(),
        consent: fd.get('consent') === 'yes', company_fax: (fd.get('company_fax') || '').toString(),
        startedAt: Number(fd.get('startedAt') || 0)
      };
    }
    function clientValidate(d) {
      var e = {};
      if (d.name.trim().length < 2) e.name = 'Please enter your name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = 'Please enter a valid business email address.';
      if (d.agency.trim().length < 2) e.agency = 'Please enter your agency name.';
      if (d.website.trim() && !/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(d.website.trim())) e.website = 'Please enter a full URL starting with https://, or leave this blank.';
      if (!d.scope) e.scope = 'Please choose an approximate deployment scope.';
      if (!d.consent) e.consent = 'Please confirm you have read the Privacy Policy.';
      return e;
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      clearErrors(); statusEl.hidden = true;
      var data = collect();
      var errs = clientValidate(data);
      if (Object.keys(errs).length) { showErrors(errs); return; }
      if (base === null) {
        showStatus('error', 'Online form delivery is not connected on this preview', 'Your enquiry has not been sent. Please send it by email or WhatsApp using the buttons below.', data);
        return;
      }
      submit.setAttribute('aria-busy', 'true'); submit.disabled = true;
      fetch(base + '/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { status: r.status, body: j }; }); })
        .then(function (res) {
          var b = res.body || {};
          if (res.status === 200 && b.ok) {
            form.reset(); form.querySelector('[name="startedAt"]').value = String(Date.now());
            showStatus('ok', 'Enquiry sent', 'Thank you. Your enquiry has been delivered to tsscore.ai@gmail.com. We will reply to the email address you provided. If you would like to talk sooner, you can book a meeting.');
          } else if (res.status === 400 && b.errors) {
            showErrors(b.errors);
          } else if (res.status === 429) {
            showStatus('error', 'Too many submissions', 'Please wait a few minutes before trying again, or contact us directly.', data);
          } else if (b.code === 'EMAIL_NOT_CONFIGURED') {
            showStatus('error', 'Online form delivery is not active yet', 'Your enquiry has not been sent. Please send it by email or WhatsApp using the buttons below.', data);
          } else {
            showStatus('error', 'Your enquiry could not be sent', 'Something went wrong while delivering your message. It has not been sent. Please try again later or contact us directly.', data);
          }
        })
        .catch(function () { showStatus('error', 'Your enquiry could not be sent', 'We could not reach the server. Your message has not been sent. Please contact us directly.', data); })
        .then(function () { submit.removeAttribute('aria-busy'); submit.disabled = false; });
    });
  }

  /* ---------- Consent-gated analytics (inactive unless a measurement ID is configured) ---------- */
  var ga = doc.getAttribute('data-ga');
  if (ga) {
    var hasConsent = /(?:^|;\s*)tss_consent=granted/.test(document.cookie);
    var refused = /(?:^|;\s*)tss_consent=denied/.test(document.cookie);
    var load = function () {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', ga, { anonymize_ip: true });
    };
    var setC = function (v) { document.cookie = 'tss_consent=' + v + ';path=/;max-age=15552000;SameSite=Lax;Secure'; };
    if (hasConsent) load();
    else if (!refused) {
      var box = document.createElement('div'); box.className = 'consent'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Analytics cookies');
      box.innerHTML = '<p>We would like to use Google Analytics cookies to understand how this website is used. They are only set if you accept. See our <a href="' + (doc.getAttribute('data-cookie-url') || '/cookie-policy') + '">Cookie Policy</a>.</p><div class="btn-row"><button class="btn btn--sm" data-c="granted">Accept analytics</button><button class="btn btn--ghost btn--sm" data-c="denied">Decline</button></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var v = e.target.getAttribute && e.target.getAttribute('data-c'); if (!v) return;
        setC(v); box.remove(); if (v === 'granted') load();
      });
    }
  }
  document.querySelectorAll('[data-consent-reset]').forEach(function (b) {
    b.addEventListener('click', function () { document.cookie = 'tss_consent=;path=/;max-age=0'; b.textContent = 'Preference cleared — reload the page to choose again'; });
  });
})();
