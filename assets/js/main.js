/*!
 * Digital Age — tema davranışları
 * Bağımlılıksız vanilla JS, tek dosya. `defer` ile yüklenir.
 * İlk boyamada tema titremesini önlemek için <head> içinde ayrıca küçük bir satır içi betik çalışır
 * (bkz. partials/head.html).
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  root.classList.add('da-js');

  /* 1 ── Tema geçişi (localStorage + prefers-color-scheme) ─────────────── */
  var THEME_KEY = 'da-theme';
  var mqLight = window.matchMedia('(prefers-color-scheme: light)');

  function storedTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    $$('[data-theme-toggle]').forEach(function (btn) {
      var isLight = theme === 'light';
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Koyu temaya geç' : 'Açık temaya geç');
      btn.setAttribute('title', isLight ? 'Koyu tema' : 'Açık tema');
    });
  }
  applyTheme(root.getAttribute('data-theme') || storedTheme() || (mqLight.matches ? 'light' : 'dark'));

  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* gizli mod */ }
  });
  /* Cihazın koyu/açık ayarı değişince yalnızca "tarayıcıya göre" modunda izlenir
     (<html data-theme-mode="dark|light|auto">; WP: Ayarlar → Genel → Sitenin varsayılan görünümü) */
  mqLight.addEventListener && mqLight.addEventListener('change', function (e) {
    if (!storedTheme() && (root.getAttribute('data-theme-mode') || 'auto') === 'auto') applyTheme(e.matches ? 'light' : 'dark');
  });

  /* 2 ── Yapışkan header (kaydırınca 56px'e küçülür) + okuma ilerlemesi ── */
  var header = $('.da-header');
  var progress = $('.da-progress');
  var progressTarget = progress ? $(progress.getAttribute('data-target') || 'article') : null;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-condensed', y > 48);
    if (progress && progressTarget) {
      var rect = progressTarget.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      progress.style.transform = 'scaleX(' + done.toFixed(4) + ')';
      progress.setAttribute('aria-valuenow', String(Math.round(done * 100)));
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* 3 ── Mega menü ve açılır menü (fare + klavye) ─────────────────────────────────────── */
  $$('.da-nav .menu > .menu-item-has-children').forEach(function (item) {
    var toggle = $('.da-subtoggle', item);
    var panel = $('.da-mega', item) || $('.da-dropdown', item);
    if (!toggle || !panel) return;
    var timer;

    function open() {
      clearTimeout(timer);
      closeAllMenus(item);
      item.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }
    function close() {
      item.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
    item._daClose = close;

    item.addEventListener('mouseenter', function () { timer = setTimeout(open, 80); });
    item.addEventListener('mouseleave', function () { clearTimeout(timer); timer = setTimeout(close, 160); });
    toggle.addEventListener('click', function () {
      item.classList.contains('is-open') ? close() : open();
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && item.classList.contains('is-open')) { close(); toggle.focus(); }
      if (e.key === 'ArrowDown' && e.target === toggle) {
        e.preventDefault(); open();
        var first = $('a', panel); first && first.focus();
      }
    });
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) close();
    });
  });
  function closeAllMenus(except) {
    $$('.da-nav .menu-item-has-children.is-open').forEach(function (it) {
      if (it !== except && it._daClose) it._daClose();
    });
  }

  /* 4 ── Tam ekran katmanlar: arama ve mobil menü ───────────────────────── */
  var lastFocus = null;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  function openOverlay(id) {
    var el = doc.getElementById(id);
    if (!el) return;
    lastFocus = doc.activeElement;
    el.hidden = false;
    void el.offsetWidth; // yeniden akış: opaklık geçişi çalışsın, görünürlük hemen açılsın
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    root.classList.add('da-noscroll');
    $$('[data-open="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var focusEl = $('[data-autofocus]', el) || $(FOCUSABLE, el);
    if (focusEl) focusEl.focus({ preventScroll: true });
  }
  function closeOverlay(el) {
    if (!el || !el.classList.contains('is-open')) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    root.classList.remove('da-noscroll');
    $$('[data-open="' + el.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    setTimeout(function () { el.hidden = true; }, 220);
    if (lastFocus) lastFocus.focus();
  }
  doc.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) { e.preventDefault(); openOverlay(opener.getAttribute('data-open')); return; }
    var closer = e.target.closest('[data-close]');
    if (closer) { e.preventDefault(); closeOverlay(closer.closest('.da-overlay')); }
  });
  doc.addEventListener('keydown', function (e) {
    var openEl = $('.da-overlay.is-open');
    if (!openEl) {
      // "/" kısayolu arama katmanını açar (yazı alanında değilken)
      if (e.key === '/' && !/input|textarea|select/i.test(doc.activeElement.tagName)) {
        e.preventDefault(); openOverlay('da-search');
      }
      return;
    }
    if (e.key === 'Escape') { closeOverlay(openEl); return; }
    if (e.key === 'Tab') { // basit odak tuzağı
      var items = $$(FOCUSABLE, openEl).filter(function (n) { return n.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* 5 ── Sekmeler (genel role="tablist" desteği) ──────────────────────── */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = doc.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* 6 ── Aç/kapa (Bu haberin özeti) ────────────────────────────────────── */
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-collapse]');
    if (!btn) return;
    var panel = doc.getElementById(btn.getAttribute('aria-controls'));
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    if (panel) panel.hidden = expanded;
    var label = $('[data-collapse-label]', btn);
    if (label) label.textContent = expanded ? 'Göster' : 'Gizle';
  });

  /* 7 ── Bağlantıyı kopyala ───────────────────────────────────────────── */
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    e.preventDefault();
    var url = btn.getAttribute('data-copy') || window.location.href;
    var status = doc.getElementById(btn.getAttribute('aria-describedby')) || $('.da-share__status');
    function done(ok) {
      btn.classList.toggle('is-copied', ok);
      if (status) status.textContent = ok ? 'Bağlantı kopyalandı' : 'Kopyalanamadı';
      setTimeout(function () { btn.classList.remove('is-copied'); if (status) status.textContent = ''; }, 2400);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = doc.createElement('textarea');
      ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
      doc.body.removeChild(ta); done(ok);
    }
  });

  /* 8 ── Kaydırınca beliren bloklar ────────────────────────────────────── */
  var reveals = $$('.da-reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) {
      // ilk ekranda olanlar hemen görünür (LCP'yi geciktirme)
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in');
      else io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 9 ── Liste / ızgara görünümü (kategori arşivi) ───────────────────── */
  $$('[data-view-switch]').forEach(function (sw) {
    var list = doc.getElementById(sw.getAttribute('data-view-switch'));
    $$('button[data-view]', sw).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-view');
        $$('button[data-view]', sw).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (list) list.classList.toggle('is-grid', v === 'grid');
        try { localStorage.setItem('da-view', v); } catch (e) {}
      });
    });
    var saved = null;
    try { saved = localStorage.getItem('da-view'); } catch (e) {}
    if (saved === 'grid') { var g = $('button[data-view="grid"]', sw); g && g.click(); }
  });

  /* 10 ── Makale yazı tipi: Sans / Serif ─────────────────────────────── */
  $$('[data-font-switch]').forEach(function (sw) {
    var body = doc.getElementById(sw.getAttribute('data-font-switch'));
    function set(v) {
      $$('button[data-font]', sw).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-font') === v)); });
      if (body) body.classList.toggle('is-serif', v === 'serif');
    }
    $$('button[data-font]', sw).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-font'); set(v);
        try { localStorage.setItem('da-font', v); } catch (e) {}
      });
    });
    var saved = null;
    try { saved = localStorage.getItem('da-font'); } catch (e) {}
    if (saved) set(saved);
  });

  /* 11 ── Mobil alt yapışkan reklam: kapat ─────────────────────────────── */
  var stickyAd = $('.da-ad-sticky');
  if (stickyAd) {
    doc.body.classList.add('has-sticky-ad');
    var closeBtn = $('.da-ad-sticky__close', stickyAd);
    closeBtn && closeBtn.addEventListener('click', function () {
      stickyAd.classList.add('is-closed');
      doc.body.classList.remove('has-sticky-ad');
    });
  }

  /* Reklam aç/kapa düğmeleri (bileşen kataloğu): <html data-ads> + localStorage 'da-ads' */
  var adsDefault = doc.documentElement.getAttribute('data-ads');
  try { if (localStorage.getItem('da-ads')) adsDefault = null; } catch (e) {}
  function adsState() {
    var on = doc.documentElement.getAttribute('data-ads') !== 'off';
    $$('[data-ads-state]').forEach(function (n) { n.textContent = on ? 'açık' : 'kapalı'; });
  }
  $$('[data-ads-set]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-ads-set');
      try {
        if (v === 'reset') { localStorage.removeItem('da-ads'); location.reload(); return; }
        localStorage.setItem('da-ads', v);
      } catch (e) {}
      doc.documentElement.setAttribute('data-ads', v);
      adsState();
    });
  });
  adsState();

  /* 12 ── Bülten formu: istemci doğrulaması; form data-remote taşıyorsa e-posta, sayfadan
     ayrılmadan form adresine gönderilir (WP: Joinbox — yanıt başka alan adından geldiği için
     okunamaz, no-cors ile gönderilir). data-field: e-posta alanının sağlayıcıdaki adı. */
  $$('[data-newsletter]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = $('input[type="email"]', form);
      var consent = $('input[type="checkbox"]', form);
      var msg = $('.da-newsletter__msg', form);
      var btn = $('button[type="submit"]', form);
      var ok = email && email.checkValidity() && email.value.trim() !== '';
      email && email.setAttribute('aria-invalid', String(!ok));
      if (!ok) { msg.textContent = 'Geçerli bir e-posta adresi yazın.'; email.focus(); return; }
      if (consent && !consent.checked) { msg.textContent = 'Devam etmek için KVKK aydınlatma metnini onaylayın.'; consent.focus(); return; }
      var done = function () { msg.textContent = 'Teşekkürler, e-bülten listemize kaydoldunuz.'; form.reset(); if (btn) btn.disabled = false; };
      if (!form.hasAttribute('data-remote') || !window.fetch) { done(); return; }
      var body = new URLSearchParams();
      body.append(form.getAttribute('data-field') || email.name, email.value.trim());
      if (btn) btn.disabled = true;
      msg.textContent = 'Gönderiliyor…';
      fetch(form.action, { method: 'POST', mode: 'no-cors', body: body }).then(done, function () {
        msg.textContent = 'Kayıt sırasında bir sorun oluştu. Lütfen biraz sonra tekrar deneyin.';
        if (btn) btn.disabled = false;
      });
    });
  });

  /* 13 ── Arama sayfası: ?s= ile statik listeyi süz (yalnızca HTML önizlemesi) */
  var results = $('[data-search-results]');
  if (results) {
    var params = new URLSearchParams(window.location.search);
    var q = (params.get('s') || '').trim();
    if (q) {
      var norm = function (s) { return s.toLocaleLowerCase('tr'); };
      var nq = norm(q);
      var items = $$('[data-search-item]', results);
      var shown = 0;
      items.forEach(function (it) {
        var hit = norm(it.textContent).indexOf(nq) > -1;
        it.hidden = !hit; if (hit) shown++;
      });
      $$('[data-search-q]').forEach(function (n) { if (n.tagName === 'INPUT') n.value = q; else n.textContent = q; });
      $$('[data-search-total]').forEach(function (n) { n.textContent = shown.toLocaleString('tr-TR'); });
      var empty = $('[data-search-empty]');
      if (empty) empty.hidden = shown !== 0;
      var pag = $('[data-search-pagination]');
      if (pag) pag.hidden = shown === 0;
    }
  }
})();
