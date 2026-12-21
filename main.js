(function () {
  'use strict';

  /* ===== SETTINGS - edit these two lines when you are ready ===== */
  var CONFIG = {
    GA_ID: '',          // e.g. 'G-ABC123XYZ'  (Google Analytics 4). Empty = analytics off.
    FORM_ENDPOINT: 'https://formspree.io/f/xzegadrb',  // e.g. 'https://formspree.io/f/xxxxxxx'. Empty = opens visitor's email app.
    EMAIL: 'chasetraders1@gmail.com',
    PHONE: '+923043348239'
  };

  var ROOT = document.body.getAttribute('data-root') || '';
  var THANK_YOU = ROOT + 'thank-you.html';

  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; }
  }

  /* ===== Analytics (only after cookie consent) ===== */
  function loadGA() {
    if (!CONFIG.GA_ID || window.__gaLoaded) return;
    window.__gaLoaded = true;
    window['ga-disable-' + CONFIG.GA_ID] = false;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GA_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.GA_ID, { anonymize_ip: true });
    if (document.body.getAttribute('data-page') === 'thank-you') track('generate_lead');
  }
  function track(name, params) { if (window.gtag) window.gtag('event', name, params || {}); }

  /* ===== Cookie banner ===== */
  var banner = document.getElementById('cookieBanner');
  function applyConsent(c) {
    store('ct_cookie', c);
    if (banner) banner.hidden = true;
    if (c === 'accepted') loadGA();
    else if (CONFIG.GA_ID) window['ga-disable-' + CONFIG.GA_ID] = true;
  }
  var consent = store('ct_cookie');
  if (consent === 'accepted') loadGA();
  else if (!consent && banner) setTimeout(function () { banner.hidden = false; }, 700);
  if (banner) banner.querySelectorAll('[data-cookie]').forEach(function (b) {
    b.addEventListener('click', function () { applyConsent(b.getAttribute('data-cookie') === 'accept' ? 'accepted' : 'declined'); });
  });
  var cs = document.getElementById('cookieSettings');
  if (cs && banner) cs.addEventListener('click', function () { store('ct_cookie', null); banner.hidden = false; });

  /* ===== Products dropdown (shown on hover / keyboard focus on desktop) ===== */
  var prod = document.querySelector('.links a[href$="#products"]');
  if (prod) {
    var drop = document.createElement('div'); drop.className = 'drop';
    [['minerals.html', 'Minerals'], ['agricultural-goods.html', 'Agricultural Goods']].forEach(function (it) {
      var l = document.createElement('a'); l.href = ROOT + it[0]; l.textContent = it[1]; drop.appendChild(l);
    });
    prod.parentNode.classList.add('has-drop');
    prod.parentNode.appendChild(drop);
  }

  /* ===== Mobile menu ===== */
  var nav = document.querySelector('.nav'), tg = nav && nav.querySelector('.menu-toggle');
  function setMenu(o) {
    if (!nav) return;
    nav.classList.toggle('open', o);
    var hd = nav.parentNode; if (hd && hd.tagName === 'HEADER') hd.classList.toggle('menu-open', o);
    tg.setAttribute('aria-expanded', String(o));
    tg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (tg) {
    tg.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
    nav.querySelectorAll('.links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ===== Header: transparent over the hero photo, solid blue once the photo has scrolled away ===== */
  var hdr = document.querySelector('header'), heroPhoto = document.querySelector('.hero-photo');
  if (hdr && heroPhoto) {
    var measure = function () { document.documentElement.style.setProperty('--hh', hdr.offsetHeight + 'px'); };
    var onScroll = function () { hdr.classList.toggle('solid', heroPhoto.getBoundingClientRect().bottom <= hdr.offsetHeight + 32); };
    measure(); onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); onScroll(); });
  }

  /* ===== Lazy image skeleton ===== */
  document.querySelectorAll('img').forEach(function (img) {
    function done() { img.classList.add('loaded'); }
    if (img.complete) done(); else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });

  /* ===== Forms ===== */
  function errEl(el) {
    var holder = el.parentNode, name = el.name, e = holder.querySelector('.err[data-for="' + name + '"]');
    if (!e) { e = document.createElement('span'); e.className = 'err'; e.setAttribute('data-for', name); e.hidden = true; el.insertAdjacentElement('afterend', e); }
    return e;
  }
  function setErr(el, msg) {
    var e = errEl(el);
    if (msg) { e.textContent = msg; e.hidden = false; el.setAttribute('aria-invalid', 'true'); }
    else { e.textContent = ''; e.hidden = true; el.removeAttribute('aria-invalid'); }
  }
  function fields(form) {
    return Array.prototype.filter.call(form.elements, function (el) {
      return el.name && el.name.charAt(0) !== '_' && el.type !== 'hidden' && el.type !== 'submit' && el.type !== 'checkbox' && el.tagName !== 'BUTTON';
    });
  }
  function validate(form) {
    var first = null;
    fields(form).forEach(function (el) {
      var v = el.value.trim(), msg = '';
      if (el.required && !v) msg = 'This field is required.';
      else if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Please enter a valid email address.';
      else if (el.type === 'tel' && v && (!/^[0-9+()\s\-]+$/.test(v) || v.replace(/\D/g, '').length < 7)) msg = 'Please enter a valid phone number.';
      else if (el.name === 'message' && v && v.length < 10) msg = 'Please add a few more details (at least 10 characters).';
      setErr(el, msg);
      if (msg && !first) first = el;
    });
    return first;
  }
  // Builds the message with DOM nodes (textContent) - never innerHTML.
  function showFormError(form, lead, withContacts, info) {
    var b = form.querySelector('.form-error'); if (!b) return;
    while (b.firstChild) b.removeChild(b.firstChild);
    b.classList.toggle('info', !!info);
    if (!lead) { b.hidden = true; return; }
    b.appendChild(document.createTextNode(lead));
    if (withContacts) {
      var t = document.createElement('a'); t.href = 'tel:' + CONFIG.PHONE; t.textContent = CONFIG.PHONE;
      var e = document.createElement('a'); e.href = 'mailto:' + CONFIG.EMAIL; e.textContent = CONFIG.EMAIL;
      b.appendChild(t); b.appendChild(document.createTextNode(' or ')); b.appendChild(e); b.appendChild(document.createTextNode('.'));
    }
    b.hidden = false;
  }
  function setLoading(form, on) {
    var btn = form.querySelector('button[type="submit"]'), lbl = btn.querySelector('.lbl');
    if (on) { btn.dataset.label = lbl.textContent; lbl.textContent = 'Sending…'; btn.classList.add('loading'); btn.setAttribute('aria-busy', 'true'); btn.disabled = true; }
    else { lbl.textContent = btn.dataset.label || lbl.textContent; btn.classList.remove('loading'); btn.removeAttribute('aria-busy'); btn.disabled = false; }
  }
  function goThanks() { window.location.href = THANK_YOU; }

  document.querySelectorAll('.js-form').forEach(function (form) {
    /* Bot check: simple sum + minimum fill time */
    var opened = Date.now(), x = 2 + Math.floor(Math.random() * 8), y = 2 + Math.floor(Math.random() * 8);
    var q = document.createElement('label'); q.textContent = 'Human check: what is ' + x + ' + ' + y + '?';
    var ans = document.createElement('input'); ans.name = '_human'; ans.type = 'text'; ans.inputMode = 'numeric'; ans.autocomplete = 'off'; ans.required = true;
    q.appendChild(ans); form.insertBefore(q, form.querySelector('.form-error'));
    form.addEventListener('input', function (e) { if (e.target.name) { if (e.target.type !== 'checkbox') setErr(e.target, ''); showFormError(form, ''); } });
    form.addEventListener('change', function (e) { if (e.target.name && e.target.type !== 'checkbox') setErr(e.target, ''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      showFormError(form, '');
      var bad = validate(form);
      if (bad) { bad.focus(); return; }
      var hp = form.querySelector('[name="_gotcha"]');
      if (hp && hp.value) { goThanks(); return; }                      // spam bot: pretend success
      if (Number(ans.value.trim()) !== x + y) { setErr(ans, 'Please enter the correct answer.'); ans.focus(); return; }
      if (Date.now() - opened < 3000) { showFormError(form, 'Please wait a few seconds and press Send again.'); return; }
      if (navigator.onLine === false) {
        showFormError(form, 'You appear to be offline. Please check your connection and try again.', false); return;
      }
      var data = { form: form.getAttribute('data-form'), page: location.href };
      fields(form).concat(Array.prototype.slice.call(form.querySelectorAll('input[type="hidden"]'))).forEach(function (el) { data[el.name] = el.value.trim(); });
      var picked = Array.prototype.map.call(form.querySelectorAll('input[name="product"]:checked'), function (c) { return c.value; });
      if (picked.length) data.product = picked.join(', ');
      var failLead = 'Sorry, we could not send your inquiry. Please try again, or contact us directly at ';
      setLoading(form, true);

      if (CONFIG.FORM_ENDPOINT) {
        var timer = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 15000); });
        var req = fetch(CONFIG.FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error('bad'); });
        Promise.race([req, timer]).then(goThanks).catch(function () { setLoading(form, false); showFormError(form, failLead, true); });
      } else {
        var lines = ['Name: ' + (data.name || ''), 'Email: ' + (data.email || '')];
        if (data.phone) lines.push('Phone: ' + data.phone);
        if (data.product) lines.push('Product: ' + data.product);
        if (data.message) lines.push('', data.message);
        var url = 'mailto:' + CONFIG.EMAIL + '?subject=' + encodeURIComponent('Website inquiry' + (data.product ? ': ' + data.product : '')) + '&body=' + encodeURIComponent(lines.join('\n'));
        window.location.href = url;
        // No server endpoint configured: be honest - we cannot confirm the email was sent.
        setTimeout(function () {
          setLoading(form, false);
          showFormError(form, 'Your email app should have opened with your inquiry ready to send. If it did not, please contact us directly at ', true, true);
        }, 800);
      }
    });
  });

  /* ===== Pre-select the product in the contact form ===== */
  var cform = document.getElementById('contactForm');
  function selectProduct(name) {
    if (!cform || !name) return;
    var want = name.toLowerCase(), hit = null, boxes = cform.querySelectorAll('input[name="product"]');
    Array.prototype.forEach.call(boxes, function (b) { if (!hit && b.value.toLowerCase() === want) hit = b; });
    if (!hit) Array.prototype.forEach.call(boxes, function (b) { if (!hit && b.value.toLowerCase().indexOf(want) === 0) hit = b; });
    if (hit) hit.checked = true;
  }
  document.querySelectorAll('[data-product]').forEach(function (a) {
    a.addEventListener('click', function () { selectProduct(a.getAttribute('data-product')); });
  });
  try { selectProduct(new URLSearchParams(location.search).get('product')); } catch (e) {}

  /* ===== Stats counters: animate every time the band scrolls into view ===== */
  var statsEl = document.getElementById('stats');
  if (statsEl && 'IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var nums = statsEl.querySelectorAll('.num'), raf = 0;
    var setAll = function (f) {
      nums.forEach(function (n) {
        var t = +n.getAttribute('data-target'), sfx = n.getAttribute('data-suffix') || '';
        n.textContent = Math.round(t * f) + sfx;
      });
    };
    var run = function () {
      cancelAnimationFrame(raf);
      var start = null, dur = 1800;
      (function tick(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        setAll(e);
        if (p < 1) raf = requestAnimationFrame(tick);
      })(performance.now());
    };
    setAll(0);
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { statsEl.classList.add('in'); run(); }
        else { cancelAnimationFrame(raf); statsEl.classList.remove('in'); setAll(0); }
      });
    }, { threshold: 0.35 }).observe(statsEl);
  } else if (statsEl) { statsEl.classList.add('in'); }

  /* ===== Click tracking for phone / email links ===== */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"]');
    if (a) track('contact_click', { method: a.href.indexOf('tel:') === 0 ? 'phone' : (a.href.indexOf('wa.me') > -1 ? 'whatsapp' : 'email') });
  });
})();
