/* ux7 · ชั้นอ่านง่ายของทุกหน้า (v2 Multilang — TH / EN / ZH-CN) · คู่กับ ux7.css · ไม่ส่งหรือโหลดอะไรจากภายนอก
   หลักการ: ไม่ลบไม่แก้ข้อความใด ๆ แค่ย้ายเข้ากล่องพับ/ย่อ · ถ้ามีอะไรพังกลางทาง = เปิดทุกอย่างกลับ (fail-open)
   ลิงก์ #id ที่ชี้เข้าไปในส่วนที่พับ/ย่อ/แท็บที่ซ่อน จะเปิดส่วนนั้นก่อนแล้วค่อยเลื่อนไป · ตอนพิมพ์เปิดทุกอย่าง */
(function () {
  'use strict';
  var D = document, R = D.documentElement, S = D.currentScript;
  var PAGE = (S && S.getAttribute('data-page')) || (location.pathname.split('/').pop() || '').replace(/\.html?$/, '');
  var M = D.querySelector('main') || D.body;
  var G = {}, gid = 0, busy = false, ran = false;

  /* ---------- ตรวจจับภาษา (TH / EN / ZH) ---------- */
  function detectLang() {
    var p = (location.pathname || '').toLowerCase();
    if (/\/en(\/|$)/.test(p)) return 'en';
    if (/\/zh(\/|$)/.test(p)) return 'zh';
    var hl = (R.getAttribute('lang') || '').trim().toLowerCase();
    if (hl.indexOf('en') === 0) return 'en';
    if (hl.indexOf('zh') === 0) return 'zh';
    return 'th';
  }
  var LANG = detectLang();
  var I18N = {
    th: {
      less: 'ย่อกลับ',
      readMore: 'อ่านต่อ',
      moreItems: function (n) { return 'ดูอีก ' + n + ' ข้อ'; },
      allRows: function (n) { return 'ดูทั้งหมด ' + n + ' แถว'; },
      filterPlaceholder: 'ค้นในตารางนี้',
      foundRows: function (k) { return 'พบ ' + k + ' แถว'; },
      expandAll: 'เปิดทุกหัวข้อ',
      collapseAll: 'ปิดทุกหัวข้อ',
      subCount: function (n) { return n + ' หัวข้อย่อย'; },
      tableCount: function (n) { return 'มี ' + n + ' ตาราง'; },
      surveyLegend: 'วิธีอ่านสี · หมายเหตุการแบ่งระดับรถ · ผลตรวจรอบ 2',
      details: 'ดูรายละเอียด',
      skipWarn: 'ux7: ข้ามการจัดหน้า'
    },
    en: {
      less: 'Show less',
      readMore: 'Read more',
      moreItems: function (n) { return 'Show ' + n + ' more'; },
      allRows: function (n) { return 'Show all ' + n + ' rows'; },
      filterPlaceholder: 'Filter this table',
      foundRows: function (k) { return k + (k === 1 ? ' row found' : ' rows found'); },
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      subCount: function (n) { return n + (n === 1 ? ' subsection' : ' subsections'); },
      tableCount: function (n) { return n + (n === 1 ? ' table' : ' tables'); },
      surveyLegend: 'Color legend · Vehicle segment notes · Round 2 audit',
      details: 'Details',
      skipWarn: 'ux7: skipped layout enhancement'
    },
    zh: {
      less: '收起',
      readMore: '展开阅读',
      moreItems: function (n) { return '展开其余 ' + n + ' 项'; },
      allRows: function (n) { return '查看全部 ' + n + ' 行'; },
      filterPlaceholder: '筛选此表',
      foundRows: function (k) { return '找到 ' + k + ' 行'; },
      expandAll: '全部展开',
      collapseAll: '全部收起',
      subCount: function (n) { return n + ' 个子节'; },
      tableCount: function (n) { return '含 ' + n + ' 张表'; },
      surveyLegend: '配色说明 · 车型分级备注 · 第2轮核查',
      details: '查看详情',
      skipWarn: 'ux7: 已跳过排版增强'
    }
  };
  var T = I18N[LANG] || I18N.th;

  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var NOFX = 'nav,header,.ux7-tk,.ux7-toc,.ux7-cards,.ux7-pn,.calc,form,table,summary,details,#evnav,#ixsec,.v8bar,.cv6-bar,.legend,.kleg,.dl,.tabs,figure,.foot,.card.rec,.hero,.ux7-moreb';
  function skip(e) { return !!(e.closest && e.closest(NOFX)); }

  /* ---------- กลุ่มที่ซ่อนส่วนท้าย ---------- */
  function setGroup(g, open) {
    g.open = open;
    g.els.forEach(function (e) { if (open) e.removeAttribute('data-ux7-hide'); else e.setAttribute('data-ux7-hide', g.id); });
    g.btn.textContent = open ? T.less : g.label;
    g.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function hideGroup(els, after, label) {
    var g = { id: 'g' + (++gid), els: els, label: label, open: true };
    var bar = el('div', 'ux7-moreb'), b = el('button', 'ux7-more', label);
    b.type = 'button';
    b.addEventListener('click', function () { setGroup(g, !g.open); if (!g.open) { var t = after.getBoundingClientRect(); if (t.bottom < 0) after.scrollIntoView({ block: 'end' }); } });
    g.btn = b; g.bar = bar; bar.appendChild(b);
    after.parentNode.insertBefore(bar, after.nextSibling);
    G[g.id] = g; setGroup(g, false);
    return g;
  }

  /* ---------- เปิดทางไปถึงเป้าหมายของลิงก์ ---------- */
  function unclamp(p) {
    if (!p.classList.contains('ux7-clamp')) return;
    p.classList.remove('ux7-clamp');
    var b = p.nextElementSibling;
    if (b && b.classList.contains('ux7-more') && b.ux7p === p) { b.textContent = T.less; b.setAttribute('aria-expanded', 'true'); }
  }
  function reveal(t) {
    if (!t) return;
    for (var e = t; e && e !== D.documentElement; e = e.parentElement) {
      if (e.tagName === 'DETAILS' && !e.open) e.open = true;
      if (e.hasAttribute && e.hasAttribute('data-ux7-hide')) { var g = G[e.getAttribute('data-ux7-hide')]; if (g) setGroup(g, true); else e.removeAttribute('data-ux7-hide'); }
      if (e.classList && e.classList.contains('ux7-clamp')) unclamp(e);
      if (e.classList && e.classList.contains('ux7-shut')) setStage(e, true);
      if (e.classList && e.classList.contains('pane') && e.id && !e.classList.contains('on')) {
        var tab = D.querySelector('.tab[data-s="' + e.id + '"]');
        if (tab && !busy) { busy = true; try { tab.click(); } finally { busy = false; } }
      }
    }
  }
  function flash(t) {
    t.classList.remove('ux7-flash'); void t.offsetWidth; t.classList.add('ux7-flash');
    setTimeout(function () { t.classList.remove('ux7-flash'); }, 2000);
  }
  function idOf(h) { if (!h || h.length < 2) return null; try { return decodeURIComponent(h.slice(1)); } catch (e) { return h.slice(1); } }
  function go(h, scroll) {
    var id = idOf(h), t = id && D.getElementById(id);
    if (!t) return false;
    reveal(t);
    if (scroll) requestAnimationFrame(function () { t.scrollIntoView({ block: 'start' }); flash(t); });
    return true;
  }
  D.addEventListener('click', function (ev) {
    if (busy) return;
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="#"]') : null;
    if (!a || a.matches('.tab[data-s]')) return;
    var href = a.getAttribute('href'), i = href.indexOf('#'), path = href.slice(0, i);
    var here = location.pathname.split('/').pop();
    if (path && path !== here) return;
    var id = idOf(href.slice(i)), t = id && D.getElementById(id);
    if (!t) return;
    reveal(t);
    setTimeout(function () { flash(t); }, 60);
  }, true);
  addEventListener('hashchange', function () { go(location.hash, true); });

  /* ---------- พิมพ์ = เห็นทุกอย่าง ---------- */
  var closed = null;
  addEventListener('beforeprint', function () {
    closed = $$('details:not([open])'); closed.forEach(function (d) { d.open = true; });
    $$('.ux7-filter').forEach(function (i) { if (i.value) { i.value = ''; i.dispatchEvent(new Event('input')); } });
  });
  addEventListener('afterprint', function () { (closed || []).forEach(function (d) { d.open = false; }); closed = null; });

  function failOpen() {
    try {
      R.classList.remove('ux7');
      $$('[data-ux7-hide]').forEach(function (e) { e.removeAttribute('data-ux7-hide'); });
      $$('.ux7-clamp').forEach(function (e) { e.classList.remove('ux7-clamp'); });
      $$('details[data-ux7-fold],details.ux7-li,details.ux7-sec,details.ux7-pre').forEach(function (d) { d.open = true; });
    } catch (e) { /* no-op */ }
  }

  /* ---------- 1) ข้อที่ขึ้นต้นด้วยตัวหนา → หัวข้อสั้นกดเปิด ---------- */
  function leadOf(li) {
    var n = li.firstChild;
    while (n && n.nodeType === 3 && !n.data.trim()) n = n.nextSibling;
    return (n && n.nodeType === 1 && /^(B|STRONG)$/.test(n.tagName)) ? n : null;
  }
  function leadLists() {
    $$('ul,ol', M).forEach(function (l) {
      if (skip(l) || l.classList.contains('toc') || l.closest('.ux7-lil')) return;
      var lis = $$(':scope>li', l);
      if (lis.length < 2) return;
      var withLead = lis.filter(leadOf);
      if (withLead.length < 2 || withLead.length < lis.length * 0.6 || txt(l).length < 400) return;
      l.classList.add('ux7-lil');
      lis.forEach(function (li) {
        var b = leadOf(li);
        if (!b || li.querySelector('details,table,.calc') || txt(li).length - txt(b).length < 60) return;
        var tags = $$('.tg', li).filter(function (t) { return !b.contains(t); }).slice(0, 3);
        var dt = el('details', 'ux7-li'), sm = el('summary'), body = el('div', 'ux7-lib');
        sm.appendChild(b);
        tags.forEach(function (t) { var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); sm.appendChild(c); });
        while (li.firstChild) body.appendChild(li.firstChild);
        dt.appendChild(sm); dt.appendChild(body); li.appendChild(dt);
      });
    });
  }

  /* ---------- 2) ย่อหน้ายาว → 4 บรรทัด + อ่านต่อ ---------- */
  function longParas() {
    var cand = $$('p', M).filter(function (p) {
      return !skip(p) && !/\b(lede|eyebrow|tcap|foot|ux7-)/.test(p.className) && txt(p).length >= 320;
    });
    cand.forEach(function (p) { p.classList.add('ux7-clamp'); });
    R.classList.add('ux7-measuring', 'ux7');
    cand.forEach(function (p) {
      if (p.scrollHeight <= p.clientHeight + 6) { p.classList.remove('ux7-clamp'); return; }
      var tags = $$('.tg', p).slice(0, 4);
      if (tags.length) {
        var row = el('div', 'ux7-tagrow'); row.setAttribute('aria-hidden', 'true');
        tags.forEach(function (t) { row.appendChild(t.cloneNode(true)); });
        p.parentNode.insertBefore(row, p);
      }
      var b = el('button', 'ux7-more', T.readMore); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.ux7p = p;
      b.addEventListener('click', function () {
        var on = p.classList.toggle('ux7-clamp');
        b.textContent = on ? T.readMore : T.less; b.setAttribute('aria-expanded', on ? 'false' : 'true');
      });
      p.parentNode.insertBefore(b, p.nextSibling);
    });
    R.classList.remove('ux7-measuring', 'ux7');
  }

  /* ---------- 3) รายการยาว → 5 ข้อแรก + ดูอีก ---------- */
  function longLists() {
    $$('ul,ol', M).forEach(function (l) {
      if (skip(l) || l.classList.contains('toc') || l.classList.contains('ux7-lil') || l.closest('.ux7-lib,.ux7-nb')) return;
      var lis = $$(':scope>li', l);
      if (lis.length <= 7 || txt(l).length < 500) return;
      hideGroup(lis.slice(5), l, T.moreItems(lis.length - 5));
    });
  }

  /* ---------- 4) ตาราง: การ์ดบนมือถือ / คอลัมน์แรกติดซ้าย / ตารางยาว ---------- */
  function scroller(t) {
    for (var e = t.parentElement; e && e !== M; e = e.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(e).overflowX)) return e;
      if (e.children.length > 1) break;
    }
    return null;
  }
  function tables() {
    if (PAGE === 'survey-ev' || PAGE === 'deck') return;
    $$('table', M).forEach(function (t) {
      if (t.closest('.calc,#evnav,nav')) return;
      var rows = $$(':scope>thead>tr,:scope>tbody>tr,:scope>tr', t);
      if (rows.length < 2) return;
      var hr = t.tHead && t.tHead.rows[0];
      var body = rows.filter(function (r) { return !t.tHead || r.parentNode !== t.tHead; });
      if (!hr && body[0] && $$(':scope>th', body[0]).length === body[0].cells.length) { hr = body[0]; hr.classList.add('ux7-hr'); body = body.slice(1); }
      var cols = 0; rows.forEach(function (r) { cols = Math.max(cols, r.cells.length); });
      var handled = t.classList.contains('ixwide') || t.classList.contains('ixt');
      var spans = !!t.querySelector('[colspan],[rowspan]');
      if (!handled && !spans && hr && cols <= 5 && body.length) {
        var heads = Array.prototype.map.call(hr.cells, txt);
        body.forEach(function (r) { Array.prototype.forEach.call(r.cells, function (c, i) { c.setAttribute('data-label', heads[i] || ''); }); });
        t.classList.add('ux7-tc');
      } else if (!handled && cols > 5 && scroller(t)) {
        t.classList.add('ux7-sticky');
      }
      if (t.closest('details') || body.length <= 10) return;
      var box = handled ? (t.closest('.tw,.tablewrap,.tbl,.v8scroll') || t) : (scroller(t) || t), n = body.length;
      var fb = box.previousElementSibling;
      var g = hideGroup(body.slice(6), box, T.allRows(n));
      if (fb && fb.classList.contains('ixflt')) fb.addEventListener('click', function () { setGroup(g, true); });
      if (n > 30) {
        var inp = el('input', 'ux7-filter'), cnt = el('span', 'ux7-cnt');
        inp.type = 'search'; inp.placeholder = T.filterPlaceholder; inp.setAttribute('aria-label', T.filterPlaceholder);
        var bar = el('div', 'ux7-moreb'); bar.appendChild(inp); bar.appendChild(cnt);
        box.parentNode.insertBefore(bar, box);
        inp.addEventListener('input', function () {
          var q = inp.value.trim().toLowerCase();
          if (!q) { body.forEach(function (r) { r.style.display = ''; }); setGroup(g, false); g.bar.hidden = false; cnt.textContent = ''; return; }
          setGroup(g, true); g.bar.hidden = true;
          var k = 0;
          body.forEach(function (r) { var hit = r.textContent.toLowerCase().indexOf(q) >= 0; r.style.display = hit ? '' : 'none'; if (hit) k++; });
          cnt.textContent = T.foundRows(k);
        });
      }
    });
  }

  /* ---------- 5) หน้ายาวที่ยังไม่มีระบบพับ: หัวข้อใหญ่พับได้ ---------- */
  function bar(list, where) {
    var b = el('div', 'ux7-bar'), o = el('button', null, T.expandAll), c = el('button', null, T.collapseAll);
    o.type = c.type = 'button';
    o.addEventListener('click', function () { list().forEach(function (d) { d.open = true; }); });
    c.addEventListener('click', function () { list().forEach(function (d) { d.open = false; }); });
    b.appendChild(o); b.appendChild(c); where.parentNode.insertBefore(b, where);
  }
  function sectionFold() {
    var secs = $$('section', M).filter(function (s) { return !s.closest('details') && s.querySelector(':scope>h2'); });
    if (secs.length < 4) return;
    var made = [];
    secs.forEach(function (s, i) {
      var h = s.querySelector(':scope>h2');
      var keep = i === 0 || /สรุป|summary|overview|摘要|总览/i.test(txt(h));
      var dt = el('details', 'ux7-sec'), sm = el('summary'), body = el('div', 'ux7-secb');
      s.parentNode.insertBefore(dt, s);
      sm.appendChild(h);
      var n = s.querySelectorAll('h3').length;
      if (n > 1) sm.appendChild(el('span', 'ux7-sn', T.subCount(n)));
      body.appendChild(s); dt.appendChild(sm); dt.appendChild(body);
      dt.open = keep; made.push(dt);
    });
    bar(function () { return made; }, made[0]);
  }
  /* หน้าย่อย proposal ที่ยาวเกิน 3 จอ: หัวข้อ h4 เป็นการ์ดพับ · กล่องที่มีเครื่องคิดเลขเปิดค้าง */
  function leafFold() {
    var b = D.querySelector('.ux7-body');
    if (!b) return;
    var kids = [].slice.call(b.children);
    if (kids.filter(function (e) { return e.tagName === 'H4'; }).length < 2 || b.offsetHeight < innerHeight * 3) return;
    var made = [], cur = null;
    kids.forEach(function (e) {
      if (e.tagName === 'H4') {
        var dt = el('details', 'ux7-sec ux7-h4sec'), sm = el('summary'), body = el('div', 'ux7-secb');
        b.insertBefore(dt, e); sm.appendChild(e); dt.appendChild(sm); dt.appendChild(body);
        cur = body; made.push(dt);
      } else if (cur) cur.appendChild(e);
    });
    made.forEach(function (dt) {
      var body = dt.lastChild, nt = body.querySelectorAll('table').length;
      if (nt) dt.firstChild.appendChild(el('span', 'ux7-sn', T.tableCount(nt)));
      dt.open = !!body.querySelector('input,select,textarea');
    });
    bar(function () { return made; }, made[0]);
  }
  /* บันทึกการตรวจ (table.aut) ที่วางนอกกล่องพับ: หัวข้อ h4 + ตาราง เป็นกล่องพับ ปิดไว้ก่อน */
  function auditFold() {
    $$('table.aut').forEach(function (t) {
      if (t.closest('details')) return;
      var box = t.closest('.tw') || t, h = box.previousElementSibling;
      if (!h || h.tagName !== 'H4') return;
      var dt = el('details', 'ux7-note ux7-tblfold'), sm = el('summary'), nb = el('div', 'ux7-nb');
      h.parentNode.insertBefore(dt, h);
      sm.appendChild(h); nb.appendChild(box); dt.appendChild(sm); dt.appendChild(nb);
    });
  }
  function sourcesFold() {
    var ds = $$('details', M).filter(function (d) { return d.open && !d.closest('#evnav'); });
    ds.forEach(function (d) { d.open = false; });
    var all = $$('details', M).filter(function (d) { return !d.closest('#evnav'); });
    if (all.length > 3) bar(function () { return all; }, all[0]);
  }
  function surveyPre() {
    var tabs = D.querySelector('nav.tabs');
    if (!tabs) return;
    var pick = [];
    for (var e = tabs.previousElementSibling; e; e = e.previousElementSibling) {
      if (e.matches('.sleg,.abar') || (e.tagName === 'DIV' && e.getAttribute('style') && !e.className)) pick.unshift(e);
    }
    if (!pick.length) return;
    var dt = el('details', 'ux7-pre'), sm = el('summary', null, T.surveyLegend), body = el('div', 'ux7-nb');
    dt.setAttribute('data-ux7-fold', '');
    pick[0].parentNode.insertBefore(dt, pick[0]);
    pick.forEach(function (e) { body.appendChild(e); });
    dt.appendChild(sm); dt.appendChild(body);
  }

  /* ---------- เริ่ม ---------- */
  /* ขั้นใน funnel (marketing): จอแคบเห็นชื่อขั้นก่อน · กดดูรายละเอียดทีละขั้น · จอกว้าง/พิมพ์เห็นหมด */
  function setStage(s, open) {
    s.classList.toggle('ux7-shut', !open);
    var b = s.querySelector('.ux7-stgb');
    if (b) { b.setAttribute('aria-expanded', String(open)); b.textContent = open ? T.less : T.details; }
  }
  function stageFold() {
    $$('.lane[data-lane]').forEach(function (l) {
      var t = D.querySelector('.tabs [data-lane="' + l.getAttribute('data-lane') + '"]');
      if (!t || l.querySelector('.ux7-lanel')) return;
      var h = D.createElement('p'); h.className = 'ux7-lanel'; h.textContent = t.textContent;
      l.insertBefore(h, l.firstChild);
    });
    $$('.lane > .stage').forEach(function (s) {
      var sh = s.querySelector(':scope > .sh'), sb = s.querySelector(':scope > .sb');
      if (!sh || !sb || s.querySelector('[id]')) return;
      var b = D.createElement('button');
      b.type = 'button'; b.className = 'ux7-stgb';
      b.addEventListener('click', function () { setStage(s, s.classList.contains('ux7-shut')); });
      sh.appendChild(b);
      s.classList.add('ux7-stg');
      setStage(s, false);
    });
  }
  function run() {
    if (ran) return; ran = true;
    try {
      if (D.querySelector('.ux7-loc')) R.classList.add('ux7-sub');
      var cur = D.querySelector('.ux7-chips [aria-current],.ux7-chips a.on');
      if (cur) cur.parentElement.scrollLeft = Math.max(0, cur.offsetLeft - cur.parentElement.offsetLeft - 16);
      $$('details[data-ux7-fold][open]').forEach(function (d) { d.open = false; });
      if (PAGE !== 'deck') {
        if (PAGE === 'win2027' || PAGE === 'playbook') sectionFold();
        if (PAGE === 'sources') sourcesFold();
        if (PAGE === 'survey-ev') surveyPre();
        if (PAGE === 'marketing') stageFold();
        if (/^proposal-/.test(PAGE)) leafFold();
        auditFold();
        leadLists();
        tables();
        longLists();
        longParas();
      }
      R.classList.add('ux7');
    } catch (e) {
      failOpen();
      if (window.console) console.warn(T.skipWarn, e);
    }
    if (location.hash) go(location.hash, true);
  }
  if (D.readyState === 'complete') run();
  else { D.addEventListener('DOMContentLoaded', run); addEventListener('load', run); }
})();
