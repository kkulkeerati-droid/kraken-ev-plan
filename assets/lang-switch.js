/* ==========================================================================
   FLASH GREEN — Compact Dropdown Language Switcher (🌐 TH ▾ / EN ▾ / 中文 ▾),
   Scroll-Triggered Interactive Motion & Language-Aware Google Sheets Bridge
   KRAKEN EV Motorcycle Dealer AI Plan (v2 Multilang Green)
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'fg_ev_lang';
  var LANGS = [
    { code: 'th', short: 'TH', label: 'ไทย (TH)', title: 'ภาษาไทย' },
    { code: 'en', short: 'EN', label: 'English (EN)', title: 'English' },
    { code: 'zh', short: '中文', label: '中文 (简体)', title: '简体中文' }
  ];

  // Language-aware Google Sheets mapping (TH source -> EN / ZH Google Sheets + matching tab #gid)
  var TH_SHEET_ID = '1JeB1urqxgIJ8CeKgXCsARnsXihse8YNkpUJoN4yDpuo';
  var SHEET_CONFIG = {
    en: {
      id: '12q3fLCqR8PvWl46hA10e8dPNma4S5S5Q7RdxdRPUI40',
      gids: {
        '1264347943': '419597716',
        '408755583': '1583096842',
        '689812552': '2146515534',
        '784544242': '1001304910',
        '8306014': '556588744',
        '1997272324': '87728732',
        '691383519': '148445674',
        '482711304': '241853407',
        '884775331': '2138969832',
        '1556379996': '1935818224',
        '833118314': '1081444450',
        '82191306': '289002924',
        '1526908913': '1925233950'
      }
    },
    zh: {
      id: '1zprrg1Jxr1jslmPgUbfTwE-EiqKQmErqyB6X1GnGSS4',
      gids: {
        '1264347943': '664099605',
        '408755583': '829440607',
        '689812552': '266753491',
        '784544242': '415922151',
        '8306014': '1176016301',
        '1997272324': '1681998103',
        '691383519': '1787598579',
        '482711304': '1458025554',
        '884775331': '578171459',
        '1556379996': '1555806739',
        '833118314': '730164505',
        '82191306': '1623229386',
        '1526908913': '2032814574'
      }
    }
  };

  function normalizeLang(val) {
    if (!val) return null;
    var v = String(val).trim().toLowerCase();
    if (v === 'th' || v === 'th-th') return 'th';
    if (v === 'en' || v === 'en-us' || v === 'en-gb') return 'en';
    if (v === 'zh' || v === 'zh-cn' || v === 'zh-hans' || v === 'cn') return 'zh';
    return null;
  }

  function detectLocationInfo() {
    var pathname = window.location.pathname || '';
    var parts = pathname.split('/');
    var last = parts[parts.length - 1] || '';
    var filename = last && last.indexOf('.') !== -1 ? last : 'index.html';

    var parentDir = parts.length >= 2 ? parts[parts.length - 2].toLowerCase() : '';
    var pathLang = 'th';
    if (parentDir === 'en') pathLang = 'en';
    else if (parentDir === 'zh') pathLang = 'zh';
    else {
      var htmlLang = normalizeLang(document.documentElement.getAttribute('lang'));
      if (htmlLang === 'en' && /\/en(\/|$)/i.test(pathname)) pathLang = 'en';
      else if (htmlLang === 'zh' && /\/zh(\/|$)/i.test(pathname)) pathLang = 'zh';
    }

    return { lang: pathLang, filename: filename };
  }

  function buildTargetUrl(currentLang, targetLang, filename, hash) {
    var safeHash = hash || '';
    var prefix = '';
    if (currentLang === 'th') {
      prefix = targetLang === 'th' ? '' : targetLang + '/';
    } else {
      prefix = targetLang === 'th' ? '../' : '../' + targetLang + '/';
    }
    return prefix + filename + safeHash;
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
  }

  // Handle ?lang=th|en|zh query parameter on initial load
  var loc = detectLocationInfo();
  try {
    var params = new URLSearchParams(window.location.search);
    var reqLang = normalizeLang(params.get('lang'));
    if (reqLang) {
      saveLang(reqLang);
      if (reqLang !== loc.lang) {
        var redirectUrl = buildTargetUrl(loc.lang, reqLang, loc.filename, window.location.hash);
        window.location.replace(redirectUrl);
        return;
      }
    }
  } catch (_) {
    // Ignore URLSearchParams errors in legacy browsers
  }

  // --------------------------------------------------------------------------
  // Shadow DOM Brand CI Bridge (if any page uses open shadow roots)
  // --------------------------------------------------------------------------
  function resolveBrandCssHref() {
    var link = document.querySelector('link[href*="fg-brand.css"]');
    if (link && link.href) return link.href;
    return loc.lang === 'th' ? 'assets/fg-brand.css' : '../assets/fg-brand.css';
  }

  var BRAND_CSS_HREF = resolveBrandCssHref();

  function injectBrandCssIntoShadow(root) {
    if (!root || typeof root.querySelector !== 'function') return;
    var existing = root.querySelector('link[data-fg-brand-ci="1"]');
    if (existing) {
      if (root.lastChild !== existing) root.appendChild(existing);
      return;
    }
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = BRAND_CSS_HREF;
    link.setAttribute('data-fg-brand-ci', '1');
    root.appendChild(link);
  }

  function scanShadowRoots() {
    var nodes = document.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].shadowRoot) {
        injectBrandCssIntoShadow(nodes[i].shadowRoot);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Rewrite Google Sheet links to match active language & tab #gid
  // --------------------------------------------------------------------------
  function rewriteSheetLinks() {
    if (loc.lang === 'th') return;
    var cfg = SHEET_CONFIG[loc.lang];
    if (!cfg || !cfg.id) return;

    var anchors = document.querySelectorAll('a[href*="' + TH_SHEET_ID + '"]');
    for (var i = 0; i < anchors.length; i++) {
      var a = anchors[i];
      var href = a.getAttribute('href') || '';
      var gidMatch = href.match(/#gid=(\d+)/);
      var newHref = 'https://docs.google.com/spreadsheets/d/' + cfg.id + '/edit';
      if (gidMatch && cfg.gids && cfg.gids[gidMatch[1]]) {
        newHref += '#gid=' + cfg.gids[gidMatch[1]];
      }
      a.setAttribute('href', newHref);
    }
  }

  // --------------------------------------------------------------------------
  // Inject FLASH GREEN logo mark neatly beside the KRAKEN EV brand title
  // --------------------------------------------------------------------------
  function mountBrandMark() {
    var brandLink = document.querySelector('#evnav a.evb');
    if (!brandLink || brandLink.querySelector('.fg-nav-mark')) return;

    var img = document.createElement('img');
    img.className = 'fg-nav-mark';
    img.src = loc.lang === 'th'
      ? 'brand/flashgreen-mark-transparent.png'
      : '../brand/flashgreen-mark-transparent.png';
    img.alt = 'Flash Green';
    img.width = 22;
    img.height = 22;
    img.decoding = 'async';

    brandLink.insertBefore(img, brandLink.firstChild);
  }

  // --------------------------------------------------------------------------
  // Compact Dropdown Language Switcher (Globe + TH/EN/中文 + Caret)
  // --------------------------------------------------------------------------
  function mountSwitcher() {
    if (document.querySelector('.fg-lang-sw')) return;

    var currentItem = LANGS[0];
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i].code === loc.lang) {
        currentItem = LANGS[i];
        break;
      }
    }

    var wrap = document.createElement('div');
    wrap.className = 'fg-lang-sw';
    wrap.setAttribute('data-lang-current', currentItem.code);

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'fg-lang-btn';
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', 'Switch language (' + currentItem.label + ')');
    trigger.title = currentItem.label;
    trigger.innerHTML =
      '<svg class="fg-lang-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10"></circle>' +
      '<path d="M2 12h20"></path>' +
      '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' +
      '</svg>' +
      '<span class="fg-lang-cur">' + currentItem.short + '</span>' +
      '<span class="fg-lang-caret" aria-hidden="true"></span>';

    var menu = document.createElement('div');
    menu.className = 'fg-lang-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Language options');
    menu.hidden = true;

    function setOpen(open) {
      menu.hidden = !open;
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) wrap.classList.add('open');
      else wrap.classList.remove('open');
    }

    LANGS.forEach(function (item) {
      var opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'fg-lang-opt';
      opt.setAttribute('role', 'menuitemradio');
      opt.setAttribute('data-lang', item.code);
      var isCurrent = item.code === loc.lang;
      opt.setAttribute('aria-checked', isCurrent ? 'true' : 'false');
      if (isCurrent) opt.setAttribute('aria-current', 'true');
      opt.innerHTML =
        '<span class="fg-lang-opt-label">' + item.label + '</span>' +
        '<span class="fg-lang-check" aria-hidden="true">' + (isCurrent ? '✓' : '') + '</span>';

      opt.addEventListener('click', function () {
        saveLang(item.code);
        setOpen(false);
        if (item.code === loc.lang) return;
        var nextUrl = buildTargetUrl(loc.lang, item.code, loc.filename, window.location.hash);
        window.location.href = nextUrl;
      });
      menu.appendChild(opt);
    });

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(menu.hidden);
    });

    document.addEventListener('click', function (e) {
      if (!menu.hidden && !wrap.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        trigger.focus();
      }
    });

    wrap.appendChild(trigger);
    wrap.appendChild(menu);

    var navInner = document.querySelector('#evnav .ux6-in') || document.querySelector('#evnav .ev-in');
    if (navInner) {
      navInner.appendChild(wrap);
    } else {
      var nav = document.getElementById('evnav');
      if (nav) {
        nav.appendChild(wrap);
      } else {
        wrap.classList.add('fg-lang-float');
        document.body.appendChild(wrap);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Scroll-Triggered Interactive Motion (Bars, Columns, Cards & KPI Count-Up)
  // Respects prefers-reduced-motion; never alters model names, dates, or years
  // --------------------------------------------------------------------------
  function parseAnimatableNumber(raw) {
    if (!raw) return null;
    var text = raw.trim();
    if (!text || text.length > 26) return null;
    // Skip dates, years, ranges with slash/dash between numbers, model codes
    if (/\b(19|20|25)\d{2}\b/.test(text)) return null;
    if (/[–—\/:]/.test(text)) return null;
    if (/[A-Za-z]\d|\d[A-Za-z]{2,}/.test(text.replace(/\b(THB|USD|MW|kW|kWh|km|M|K|B)\b/g, ''))) return null;

    var m = text.match(/^([^\d\-+]*)([+-]?\d{1,3}(?:,\d{3})*(?:\.\d+)?|[+-]?\d+(?:\.\d+)?)([^\d]*)$/);
    if (!m) return null;

    var prefix = m[1];
    var numStr = m[2];
    var suffix = m[3];
    // Reject if prefix/suffix has digits or looks like a version/section number
    if (/\d/.test(prefix) || /\d/.test(suffix)) return null;

    var clean = numStr.replace(/,/g, '');
    var val = parseFloat(clean);
    if (!isFinite(val) || val === 0) return null;

    var decMatch = clean.match(/\.(\d+)/);
    var decimals = decMatch ? decMatch[1].length : 0;
    var useComma = numStr.indexOf(',') !== -1;

    return { prefix: prefix, value: val, suffix: suffix, decimals: decimals, useComma: useComma, raw: text };
  }

  function formatNumber(val, decimals, useComma) {
    var fixed = val.toFixed(decimals);
    if (!useComma) return fixed;
    var parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.length > 1 ? parts[0] + '.' + parts[1] : parts[0];
  }

  function animateCountUp(el, parsed, delayMs) {
    if (el.getAttribute('data-fg-counted') === '1') return;
    el.setAttribute('data-fg-counted', '1');
    el.classList.add('fg-num');

    var duration = 760;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var elapsed = ts - start;
      if (elapsed < delayMs) {
        requestAnimationFrame(step);
        return;
      }
      var t = Math.min((elapsed - delayMs) / duration, 1);
      // Smooth ease-out cubic
      var eased = 1 - Math.pow(1 - t, 3);
      if (t >= 1) {
        el.textContent = parsed.raw;
      } else {
        el.textContent = parsed.prefix + formatNumber(parsed.value * eased, parsed.decimals, parsed.useComma) + parsed.suffix;
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  function initScrollMotion() {
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {}
    if (reduced || typeof IntersectionObserver === 'undefined') return;

    // 1. Horizontal bar lists (.v-bars) & vertical column charts (.v-cols)
    var barLists = document.querySelectorAll('.v-bars, .v-cols');
    var chartTargets = [];
    for (var i = 0; i < barLists.length; i++) {
      var list = barLists[i];
      var isCol = list.classList.contains('v-cols');
      var preCls = isCol ? 'fg-col-pre' : 'fg-bar-pre';
      var goCls = isCol ? 'fg-col-go' : 'fg-bar-go';
      var items = list.children;
      for (var j = 0; j < items.length; j++) {
        items[j].style.setProperty('--fg-d', Math.min(j * 45, 540) + 'ms');
      }
      list.classList.add(preCls);
      list.setAttribute('data-fg-go', goCls);
      list.setAttribute('data-fg-pre', preCls);
      chartTargets.push(list);
    }

    if (chartTargets.length) {
      var chartObs = new IntersectionObserver(function (entries, obs) {
        for (var k = 0; k < entries.length; k++) {
          if (!entries[k].isIntersecting) continue;
          var target = entries[k].target;
          target.classList.remove(target.getAttribute('data-fg-pre'));
          target.classList.add(target.getAttribute('data-fg-go'));
          // Trigger smooth count-up on bar/column values inside this chart
          var vals = target.querySelectorAll('.v-val, li > b');
          for (var v = 0; v < vals.length; v++) {
            var parsed = parseAnimatableNumber(vals[v].textContent);
            if (parsed) animateCountUp(vals[v], parsed, Math.min(v * 45, 450));
          }
          obs.unobserve(target);
        }
      }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

      for (var c = 0; c < chartTargets.length; c++) {
        chartObs.observe(chartTargets[c]);
      }
    }

    // 2. KPI / Stat cards stagger reveal & count-up
    // Skip elements already animated by page-native count-up ([data-count], [data-to], .v8c)
    var cardSelectors = '.v-card, .v-take > li, .ux7-kf, .v-st';
    var cards = document.querySelectorAll(cardSelectors);
    if (cards.length) {
      var cardObs = new IntersectionObserver(function (entries, obs) {
        var batchIdx = 0;
        for (var k = 0; k < entries.length; k++) {
          if (!entries[k].isIntersecting) continue;
          var el = entries[k].target;
          var delay = Math.min(batchIdx * 45, 360);
          batchIdx++;
          el.style.setProperty('--fg-d', delay + 'ms');
          el.classList.remove('fg-rev-pre');
          el.classList.add('fg-rev-go');

          // Count-up KPI numbers inside the card (only leaf elements without native data-to/data-count)
          var nums = el.querySelectorAll('.v-count b, .ux7-kf .v, .v-st b');
          for (var n = 0; n < nums.length; n++) {
            var numEl = nums[n];
            if (numEl.hasAttribute('data-to') || numEl.hasAttribute('data-count') || numEl.children.length > 0) continue;
            var p = parseAnimatableNumber(numEl.textContent);
            if (p) animateCountUp(numEl, p, delay);
          }
          obs.unobserve(el);
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -16px 0px' });

      for (var m = 0; m < cards.length; m++) {
        var card = cards[m];
        // Only hide cards below the initial fold so above-the-fold renders immediately
        var rect = card.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.92) {
          card.classList.add('fg-rev-pre');
        }
        cardObs.observe(card);
      }
    }
  }

  function init() {
    mountBrandMark();
    mountSwitcher();
    rewriteSheetLinks();
    scanShadowRoots();
    initScrollMotion();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
