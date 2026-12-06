/* ==========================================================================
   KRAKEN EV — Language Switcher (TH | EN | 中文), Google Sheets Bridge,
   & Studio Contextual '?' Help System (Zero Scroll-Hiding Slop)
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'fg_ev_lang';
  var LANGS = [
    { code: 'th', short: 'TH', label: 'ภาษาไทย' },
    { code: 'en', short: 'EN', label: 'English' },
    { code: 'zh', short: '中文', label: '简体中文' }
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
    } catch (_) {}
  }

  var loc = detectLocationInfo();

  try {
    var params = new URLSearchParams(window.location.search);
    var reqLang = normalizeLang(params.get('lang'));
    if (reqLang) {
      saveLang(reqLang);
      if (reqLang !== loc.lang) {
        window.location.replace(buildTargetUrl(loc.lang, reqLang, loc.filename, window.location.hash));
        return;
      }
    }
  } catch (_) {}

  function resolveBrandCssHref() {
    var link = document.querySelector('link[href*="fg-brand.css"]');
    if (link && link.href) return link.href;
    return loc.lang === 'th' ? 'assets/fg-brand.css?v=4' : '../assets/fg-brand.css?v=4';
  }

  function injectBrandCssIntoShadow(root) {
    if (!root || typeof root.querySelector !== 'function') return;
    var existing = root.querySelector('link[data-fg-brand-ci="1"]');
    if (existing) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = resolveBrandCssHref();
    link.setAttribute('data-fg-brand-ci', '1');
    root.appendChild(link);
  }

  function scanShadowRoots() {
    var nodes = document.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].shadowRoot) injectBrandCssIntoShadow(nodes[i].shadowRoot);
    }
  }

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

  // ==========================================================================
  // Studio Contextual '?' Help Dictionary (TH / EN / 中文)
  // ==========================================================================
  var I18N = {
    th: {
      guideBtn: 'คู่มือหน้านี้',
      guideKicker: 'KRAKEN · EV DEALER NETWORK GUIDE',
      guideTitle: 'คู่มือการใช้งานหน้านี้',
      close: 'ปิด',
      whatLbl: 'คืออะไร',
      whenLbl: 'ใช้เมื่อไหร่',
      effectLbl: 'วิธีอ่าน / ผลลัพธ์',
      legendTitle: 'มาตรฐานสีสถานะข้อมูล (Data Provenance)',
      legOk: 'ยืนยันหลายแหล่ง (Verified / Official)',
      legEst: 'ตัวเลขจำลอง / ประมาณการ (Estimate)',
      legWarn: 'รอบริษัทยืนยัน (Pending Reply)',
      legErr: 'ยังไม่ยืนยัน / ต้องตรวจเพิ่ม (Unconfirmed)',
      howTitle: 'วิธีใช้งานเครื่องมือในหน้านี้',
      pageSummaryTitle: 'บทบาทของหน้านี้ในแผนเครือข่ายดีลเลอร์',
      pages: {
        'index.html': 'หน้าศูนย์กลางยุทธศาสตร์ KRAKEN EV 25 จังหวัด · รวมตัวเลขหลัก ตลาด 57 ดีลเลอร์ 150 คัน และทางลัดเข้าสู่เอกสารเสนอราคา ผลสำรวจ สเปกรถ และงบประมาณ',
        'proposal.html': 'ข้อเสนอความร่วมมือเชิงพาณิชย์ · แสดงแพ็กเกจลงทุน โครงสร้างทีม AI และผลตอบแทนเทียบกับมาตรฐานต้นทุนเอเจนซี',
        'summary.html': 'สรุปผู้บริหาร 1 หน้า · ย่อตัวเลขตัดสินใจหลัก เหตุผลที่ยอดปิดขาย 150 คันคุ้มค่า และจุดยืนยันข้อมูล 22 ข้อ',
        'survey-ev.html': 'ผลสำรวจตลาดรถมอเตอร์ไซค์ไฟฟ้า · ข้อมูลผู้ซื้อ กลุ่มอาชีพ ระยะทางใช้งานจริง และช่องว่างราคา 45,000–65,000 บาท',
        'dealers.html': 'ฐานข้อมูลตัวแทน 25 จังหวัด · รายชื่อดีลเลอร์ แหล่งอ้างอิงจริง และเครื่องมือคัดกรองจังหวัดเป้าหมาย',
        'product.html': 'ข้อมูลรถ & แบตเตอรี่ LFP/Swap · วิเคราะห์จุดแข็ง ระยะทางวิ่ง เทียบต้นทุนพลังงานต่อ กม. กับรถน้ำมัน',
        'deck.html': 'สไลด์นำเสนอ 15 หน้า · กดลูกศรซ้าย/ขวาหรือปุ่มสไลด์เพื่ออ่านตามลำดับประชุมบอร์ดบริหาร',
        'data-request.html': 'เช็กลิสต์ขอข้อมูลบริษัท · รายการเอกสารและตัวเลข 22 ข้อที่ต้องขอจากทีม KRAKEN พร้อมตัวจำลองผลกระทบ',
        'default': 'เอกสารวิเคราะห์และฐานข้อมูลเชิงลึกในชุดแผนขยายเครือข่ายตัวแทน KRAKEN EV 25 จังหวัด (สลับภาษา TH / EN / 中文 ได้ที่มุมขวาบน)'
      },
      howTips: [
        'กดสลับภาษา TH | EN | 中文 มุมขวาบนได้ทันที โดยลิงก์ Google Sheets จะเปลี่ยนแท็บเป็นภาษาเดียวกันอัตโนมัติ',
        'มองหาปุ่ม (?) ท้ายหัวข้อหรือตารางเพื่อดูคำอธิบายที่มาตัวเลข 3 บรรทัดโดยไม่ต้องเปิดสไลด์แยก',
        'หัวข้อที่มีป้ายสีน้ำตาลทองคือค่าประมาณการทางการเงิน ส่วนจุดสีเขียวคือข้อมูลที่มีแหล่งอ้างอิงตรวจสอบได้'
      ],
      tips: {
        hero: {
          title: 'ตัวชี้วัดหลักเครือข่าย KRAKEN EV',
          what: 'แถบสรุปขอบเขตโครงการ 150 คัน ในเครือข่าย 57 ดีลเลอร์ 25 จังหวัด เทียบต้นทุนแอดและค่าเช่าบูธ',
          when: 'ใช้ตรวจภาพรวมก่อนเจาะลึกแต่ละหน้าหรือเตรียมประชุมผู้บริหาร',
          effect: 'ช่วยให้เห็นสัดส่วนงบการตลาดต่อยอดขายได้ภายใน 10 วินาทีแรก'
        },
        calc: {
          title: 'เครื่องมือจำลองงบและยอดปิดดีลเลอร์',
          what: 'ตัวคำนวณแบบโต้ตอบที่ใช้ปรับสัดส่วนค่าโฆษณา จำนวนสโตร์ และราคาขายเฉลี่ย',
          when: 'ใช้ทดสอบสมมติฐานก่อนตกลง KPI หรือคำนวณกรณีดีที่สุด/แย่ที่สุด',
          effect: 'ตัวเลข Break-even, ROAS และกำไรสุทธิในกรอบสีทอง/เขียวจะปรับตามทันทีแบบเรียลไทม์'
        },
        sens: {
          title: 'ตารางวิเคราะห์ความอ่อนไหว (Sensitivity)',
          what: 'ตารางเทียบผลลัพธ์ตั้งแต่กรณี保守 (Conservative) จนถึงกรณีเร่งขยาย (Aggressive)',
          when: 'ใช้ประเมินความเสี่ยงหากอัตราปิดดีลเลอร์หรือต้นทุนต่อ Lead เปลี่ยนแปลง',
          effect: 'แถวที่ไฮไลต์สีเขียวคือกรณีฐาน (Base Case) ที่ใช้อ้างอิงในข้อเสนอหลัก'
        },
        cards: {
          title: 'ทางลัดเอกสารชุด KRAKEN EV',
          what: 'รวมรายงานเชิงลึก ข้อเสนอราคา ตารางสเปกรถ ผลสำรวจดีลเลอร์ และบัญชีงบประมาณ',
          when: 'คลิกเปิดอ่านเฉพาะหัวข้อที่ฝ่ายบริหาร ฝ่ายการตลาด หรือฝ่ายจัดซื้อสนใจ',
          effect: 'เปิดหน้าย่อยในภาษาเดียวกับที่คุณเลือกใช้อยู่และคงเมนูนำทางด้านบนไว้ตลอด'
        },
        section: {
          title: 'สรุปข้อมูลและการอ้างอิงส่วนนี้',
          what: 'ตารางและกราฟเชิงเปรียบเทียบพร้อมเครื่องหมายระบุความน่าเชื่อถือของแหล่งที่มา',
          when: 'ใช้ตรวจว่าข้อมูลใดมาจากสถิติตลาดจริง และข้อมูลใดเป็นสมมติฐานจำลอง',
          effect: 'คลิกหัวข้อพับเก็บได้ (ถ้ามี) หรือกดเปิด Google Sheets เพื่อดูข้อมูลดิบรายบรรทัด'
        }
      }
    },
    en: {
      guideBtn: 'Page Guide',
      guideKicker: 'KRAKEN · EV DEALER NETWORK GUIDE',
      guideTitle: 'How to Read This Page',
      close: 'Close',
      whatLbl: 'What this is',
      whenLbl: 'When to use',
      effectLbl: 'How to read / output',
      legendTitle: 'Data Provenance Status Indicators',
      legOk: 'Multi-source verified / Official record',
      legEst: 'Financial estimate / Scenario model',
      legWarn: 'Pending company confirmation',
      legErr: 'Unconfirmed / Requires audit',
      howTitle: 'Using Interactive Controls',
      pageSummaryTitle: 'Role in the KRAKEN EV Network Plan',
      pages: {
        'index.html': 'Command hub for KRAKEN EV 25-province expansion: 57 target dealers, 150 EV motorcycles, live budget simulator, and links to all field audits.',
        'proposal.html': 'Commercial agency proposal detailing retainer scope, AI automation modules, and cost-per-unit benchmarks.',
        'summary.html': '1-page Executive Summary condensing core KPIs, dealer math, and the 22 open verification items.',
        'survey-ev.html': 'Thailand EV motorcycle buyer survey analyzing price sensitivity, range needs, and the 45k–65k THB sweet spot.',
        'dealers.html': 'Verified directory of dealer candidates across 25 provinces with provenance dots and filterable province status.',
        'product.html': 'Vehicle specs, LFP/Swap battery telemetry, and cost-per-km benchmark against ICE motorcycles.',
        'deck.html': '15-slide executive presentation deck. Use arrow keys or toolbar controls to step through.',
        'data-request.html': '22-point due-diligence checklist for company onboarding, prioritized by financial impact.',
        'default': 'Detailed analytical report within the KRAKEN EV 25-province dealer network plan. Switch TH / EN / 中文 anytime from the top bar.'
      },
      howTips: [
        'Use the TH | EN | 中文 switcher at top-right anytime — linked Google Sheets automatically route to the matching language workbook.',
        'Click any (?) icon beside headings, charts, or calculators for a 3-point methodological breakdown.',
        'Warm bronze tags indicate modeled financial estimates; green dots indicate verified primary sources.'
      ],
      tips: {
        hero: {
          title: 'KRAKEN EV Core Telemetry Rail',
          what: 'Headline scope metrics covering 150 EV units across 57 dealers in 25 Thai provinces.',
          when: 'Review at a glance before opening detailed field surveys or financial worksheets.',
          effect: 'Establishes unit-economics scale and marketing budget guardrails in seconds.'
        },
        calc: {
          title: 'Interactive Budget & Dealer Simulator',
          what: 'Live scenario inputs for ad spend, dealer acquisition rate, and average selling price.',
          when: 'Test sensitivity before locking KPIs or reviewing conservative vs aggressive targets.',
          effect: 'Outputs break-even unit volume, ROAS, and net contribution immediately.'
        },
        sens: {
          title: 'Sensitivity Matrix',
          what: 'Scenario stress-test across lead conversion rates and acquisition cost tiers.',
          when: 'Evaluate downside resilience when dealer onboarding speed shifts.',
          effect: 'Green-highlighted row marks the Base Case used in the commercial proposal.'
        },
        cards: {
          title: 'KRAKEN EV Report Modules',
          what: 'Direct navigation to executive summary, market research, dealer list, and Google Sheets models.',
          when: 'Jump straight to the worksheet relevant to finance, product, or growth leadership.',
          effect: 'Preserves your active language (TH / EN / 中文) and sticky workspace bar.'
        },
        section: {
          title: 'Analytical Section & Provenance',
          what: 'Structured charts and verification tables tagged by source confidence.',
          when: 'Distinguish verified market records (green dot) from modeled projections (bronze tag).',
          effect: 'Expand collapsible detail panels or click Sheet links to inspect line-item math.'
        }
      }
    },
    zh: {
      guideBtn: '页面指南',
      guideKicker: 'KRAKEN · EV 经销商网络指南',
      guideTitle: '本页使用与数据阅读指南',
      close: '关闭',
      whatLbl: '这是什么',
      whenLbl: '何时使用',
      effectLbl: '阅读方式与结果',
      legendTitle: '数据来源状态标识（非装饰色）',
      legOk: '多方核实 / 官方来源（Verified）',
      legEst: '财务测算 / 情景估算（Estimate）',
      legWarn: '待公司确认信息（Pending）',
      legErr: '未核实 / 需补充审计（Unconfirmed）',
      howTitle: '交互控制使用说明',
      pageSummaryTitle: '本页在 KRAKEN EV 扩张计划中的定位',
      pages: {
        'index.html': 'KRAKEN EV 泰国25府招商总览页：汇总57家经销商、150台电动摩托车目标、实时预算模拟器与全部专题报告入口。',
        'proposal.html': '商业合作提案：明确代理服务范围、AI 获客体系、预算结构与单车获客成本基准。',
        'summary.html': '一页高管摘要：浓缩核心 KPI、150台销量测算逻辑及22项待核实清单。',
        'survey-ev.html': '泰国电动摩托车市场调研：分析骑手画像、续航要求与 4.5万–6.5万泰铢主流价格带。',
        'dealers.html': '25府经销商名录：按省份筛选目标门店并查看每家门店的核实来源标签。',
        'product.html': '车型参数与 LFP 换电系统：对比燃油摩托车的每公里能耗与回本周期。',
        'deck.html': '15页高管汇报幻灯片：支持左右方向键与工具栏翻页切换。',
        'data-request.html': '22项尽调数据清单：需由 KRAKEN 团队补充核实的财务与产品参数。',
        'default': 'KRAKEN EV 25府经销商网络扩展专题报告（可随时在右上角切换 TH / EN / 中文）。'
      },
      howTips: [
        '随时点击右上角 TH | EN | 中文 切换语言，页面内 Google Sheets 链接会自动跳转到对应语言的工作簿。',
        '标题或计算器旁的 (?) 按钮提供三段式口径说明，无需翻找附注即可理解数字来源。',
        '暖铜色标签代表财务模型估算值，绿色圆点代表已交叉核实的一手来源。'
      ],
      tips: {
        hero: {
          title: 'KRAKEN EV 核心指标栏',
          what: '展示泰国25府57家经销商、150台目标及预算规模的核心概况。',
          when: '深入查阅分项报表前快速校准项目体量。',
          effect: '在数秒内掌握投入产出比与渠道目标边界。'
        },
        calc: {
          title: '交互式预算与成交模拟器',
          what: '可实时调节投放预算、转化率与单车均价的测算控件。',
          when: '锁定 KPI 或对比保守/积极情景前测试边界条件。',
          effect: '即时更新盈亏平衡销量、ROAS 与预期净贡献。'
        },
        sens: {
          title: '敏感度分析矩阵',
          what: '对比不同获客成本与转化效率下的利润变化。',
          when: '评估招商进度波动时的财务抗风险能力。',
          effect: '绿色高亮行为当前商业提案采用的基础情景（Base Case）。'
        },
        cards: {
          title: '专题模块快速入口',
          what: '直达高管摘要、市场调研、门店名录及底层 Google Sheets 账本。',
          when: '按管理、营销或产品职能快速查阅所需资料。',
          effect: '保持当前所选语言版本与顶部导航一致性。'
        },
        section: {
          title: '章节图表与口径说明',
          what: '附带可信度状态标记的图表与核实明细表。',
          when: '区分已核实市场事实（绿点）与模型估算参数（铜色标签）。',
          effect: '点击可展开明细或跳转工作表查看逐行计算公式。'
        }
      }
    }
  };

  function t(key) {
    return (I18N[loc.lang] || I18N.th)[key];
  }

  function createSvgStar() {
    return '<svg class="fg-star-ico" width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">' +
      '<path fill="currentColor" d="M8 1.2l2.1 4.26 4.7.68-3.4 3.31.8 4.68L8 11.92l-4.2 2.21.8-4.68-3.4-3.31 4.7-.68z"/></svg>';
  }

  // Replace stray status dots or unicode stars rendered inside text only if missed in static pass
  function upgradeRightCluster() {
    var navIn = document.querySelector('#evnav .ux6-in, #evnav .ev-in');
    var vbar = document.querySelector('.vbar');
    var target = navIn || vbar || document.querySelector('#evnav');
    if (!target) {
      target = document.body;
    }

    var cluster = document.querySelector('.fg-nav-right');
    if (!cluster) {
      cluster = document.createElement('div');
      cluster.className = 'fg-nav-right';
      if (target === document.body) {
        cluster.style.cssText = 'position:fixed;top:12px;right:12px;z-index:1100;background:#0E1210;padding:4px;border-radius:6px;border:1px solid #27322C;';
      }
      target.appendChild(cluster);
    }

    // Remove legacy .fg-lang-sw if mounted elsewhere before re-mounting inside cluster
    var oldSw = document.querySelector('.fg-lang-sw');
    if (oldSw && oldSw.parentNode) oldSw.parentNode.removeChild(oldSw);

    // 1. Mount Page Guide '?' button
    if (!document.getElementById('fg-guide-btn')) {
      var gBtn = document.createElement('button');
      gBtn.type = 'button';
      gBtn.id = 'fg-guide-btn';
      gBtn.className = 'fg-guide-btn';
      gBtn.setAttribute('aria-haspopup', 'dialog');
      gBtn.setAttribute('aria-expanded', 'false');
      gBtn.innerHTML = '<span class="fg-q-ring" aria-hidden="true">?</span>' +
        '<span class="fg-guide-lbl">' + t('guideBtn') + '</span>';
      gBtn.addEventListener('click', openGuideModal);
      cluster.appendChild(gBtn);
    }

    // 2. Mount crisp segmented TH | EN | 中文 links
    var sw = document.createElement('div');
    sw.className = 'fg-lang-sw';
    sw.setAttribute('role', 'navigation');
    sw.setAttribute('aria-label', 'Language switcher');
    for (var i = 0; i < LANGS.length; i++) {
      (function (item) {
        var a = document.createElement('a');
        a.href = buildTargetUrl(loc.lang, item.code, loc.filename, window.location.hash);
        a.textContent = item.short;
        a.title = item.label;
        if (item.code === loc.lang) {
          a.setAttribute('aria-current', 'page');
        }
        a.addEventListener('click', function () {
          saveLang(item.code);
        });
        sw.appendChild(a);
      })(LANGS[i]);
    }
    cluster.appendChild(sw);
  }

  // Shared floating HelpTip popover (single instance, viewport-clamped)
  var popEl = null;
  var activeTrigger = null;

  function ensurePopover() {
    if (popEl) return popEl;
    popEl = document.createElement('div');
    popEl.className = 'fg-help-pop';
    popEl.setAttribute('role', 'dialog');
    popEl.setAttribute('aria-modal', 'false');
    document.body.appendChild(popEl);

    document.addEventListener('click', function (e) {
      if (!popEl.classList.contains('open')) return;
      if (popEl.contains(e.target)) return;
      if (activeTrigger && activeTrigger.contains(e.target)) return;
      closePopover();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closePopover();
        closeGuideModal();
      }
    });
    window.addEventListener('resize', function () {
      if (popEl.classList.contains('open') && activeTrigger) positionPopover(activeTrigger);
    });
    return popEl;
  }

  function closePopover() {
    if (popEl) popEl.classList.remove('open');
    if (activeTrigger) {
      activeTrigger.setAttribute('aria-expanded', 'false');
      activeTrigger = null;
    }
  }

  function positionPopover(btn) {
    if (!popEl || !btn) return;
    var r = btn.getBoundingClientRect();
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var vh = document.documentElement.clientHeight || window.innerHeight;
    popEl.style.visibility = 'hidden';
    popEl.classList.add('open');
    var pw = popEl.offsetWidth || 320;
    var ph = popEl.offsetHeight || 190;

    var left = r.left + r.width / 2 - pw / 2;
    left = Math.max(12, Math.min(vw - pw - 12, left));
    var top = r.bottom + 8;
    if (top + ph > vh - 12) {
      top = Math.max(12, r.top - ph - 8);
    }
    popEl.style.left = Math.round(left) + 'px';
    popEl.style.top = Math.round(top) + 'px';
    popEl.style.visibility = 'visible';
  }

  function openTip(btn, tipObj) {
    ensurePopover();
    if (activeTrigger === btn && popEl.classList.contains('open')) {
      closePopover();
      return;
    }
    if (activeTrigger) activeTrigger.setAttribute('aria-expanded', 'false');
    activeTrigger = btn;
    btn.setAttribute('aria-expanded', 'true');

    popEl.innerHTML =
      '<div class="fg-help-pop-hd">' +
        '<h4 class="fg-help-pop-title">' + escapeHtml(tipObj.title) + '</h4>' +
        '<button type="button" class="fg-help-pop-close" aria-label="' + t('close') + '">&times;</button>' +
      '</div>' +
      '<p class="fg-help-row"><strong>' + t('whatLbl') + '</strong>' + escapeHtml(tipObj.what) + '</p>' +
      '<p class="fg-help-row"><strong>' + t('whenLbl') + '</strong>' + escapeHtml(tipObj.when) + '</p>' +
      '<p class="fg-help-row"><strong>' + t('effectLbl') + '</strong>' + escapeHtml(tipObj.effect) + '</p>';

    popEl.querySelector('.fg-help-pop-close').addEventListener('click', closePopover);
    positionPopover(btn);
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function attachHelpButton(targetEl, tipKey, customTitle) {
    if (!targetEl || targetEl.querySelector('.fg-help-tip')) return;
    var tips = t('tips');
    var base = tips[tipKey] || tips.section;
    var tipObj = {
      title: customTitle || base.title,
      what: base.what,
      when: base.when,
      effect: base.effect
    };
    var wrap = document.createElement('span');
    wrap.className = 'fg-help-wrap';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fg-help-tip';
    btn.textContent = '?';
    btn.setAttribute('aria-label', tipObj.title);
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openTip(btn, tipObj);
    });
    wrap.appendChild(btn);
    targetEl.appendChild(wrap);
  }

  function mountContextualHelpTips() {
    // 1. Hero KPI telemetry strip
    var stats = document.querySelector('.hero .stats, .ev-stats');
    if (stats && !document.querySelector('.hero .fg-help-tip')) {
      var heroTitle = document.querySelector('.hero h1');
      if (heroTitle) attachHelpButton(heroTitle, 'hero');
    }

    // 2. Interactive Calculator & Sensitivity tables
    var ixHead = document.querySelector('#v8-ix h2, #v8-ix h3');
    if (ixHead) attachHelpButton(ixHead, 'calc');
    var sensHead = document.querySelector('.r22sens h2, .r22sens h3');
    if (sensHead) attachHelpButton(sensHead, 'sens');

    // 3. Up to 4 primary section headers (attach onto inner h2/h3 so '?' sits next to title text, never edge-stranded)
    var secHeads = document.querySelectorAll('.sec-h, .split h2, .ux7-kf-h');
    var count = 0;
    for (var i = 0; i < secHeads.length && count < 4; i++) {
      var el = secHeads[i];
      var host = el.querySelector('h2, h3, h4') || el;
      if (host.querySelector('.fg-help-tip')) continue;
      var nextEl = el.nextElementSibling;
      var key = (nextEl && (nextEl.classList.contains('cards') || nextEl.querySelector('.cards'))) ? 'cards' : 'section';
      attachHelpButton(host, key);
      count++;
    }
  }

  // Page Guide Modal
  var guideBackdrop = null;

  function openGuideModal() {
    closePopover();
    if (!guideBackdrop) {
      guideBackdrop = document.createElement('div');
      guideBackdrop.className = 'fg-guide-backdrop';
      guideBackdrop.setAttribute('role', 'dialog');
      guideBackdrop.setAttribute('aria-modal', 'true');
      guideBackdrop.addEventListener('click', function (e) {
        if (e.target === guideBackdrop) closeGuideModal();
      });
      document.body.appendChild(guideBackdrop);
    }

    var pagesMap = t('pages');
    var summary = pagesMap[loc.filename] || pagesMap['default'];
    var howList = t('howTips');
    var liHtml = '';
    for (var i = 0; i < howList.length; i++) {
      liHtml += '<li>' + escapeHtml(howList[i]) + '</li>';
    }

    guideBackdrop.innerHTML =
      '<div class="fg-guide-modal">' +
        '<div class="fg-guide-top">' +
          '<div>' +
            '<div class="fg-guide-kicker">' + escapeHtml(t('guideKicker')) + '</div>' +
            '<h2>' + escapeHtml(t('guideTitle')) + '</h2>' +
          '</div>' +
          '<button type="button" class="fg-help-pop-close" id="fg-guide-close" aria-label="' + t('close') + '">&times;</button>' +
        '</div>' +
        '<div class="fg-guide-grid">' +
          '<div class="fg-guide-box">' +
            '<h3>' + escapeHtml(t('pageSummaryTitle')) + '</h3>' +
            '<p>' + escapeHtml(summary) + '</p>' +
          '</div>' +
          '<div class="fg-guide-box">' +
            '<h3>' + escapeHtml(t('howTitle')) + '</h3>' +
            '<ul style="margin:0;padding-left:18px;display:grid;gap:6px;">' + liHtml + '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="fg-guide-legend">' +
          '<strong style="width:100%;font-size:12px;color:var(--ink);">' + escapeHtml(t('legendTitle')) + '</strong>' +
          '<span class="fg-guide-legend-item"><span class="fg-dot fg-dot--ok"></span>' + escapeHtml(t('legOk')) + '</span>' +
          '<span class="fg-guide-legend-item"><span class="fg-dot fg-dot--est"></span>' + escapeHtml(t('legEst')) + '</span>' +
          '<span class="fg-guide-legend-item"><span class="fg-dot fg-dot--warn"></span>' + escapeHtml(t('legWarn')) + '</span>' +
          '<span class="fg-guide-legend-item"><span class="fg-dot fg-dot--err"></span>' + escapeHtml(t('legErr')) + '</span>' +
        '</div>' +
      '</div>';

    guideBackdrop.classList.add('open');
    var closeBtn = guideBackdrop.querySelector('#fg-guide-close');
    if (closeBtn) closeBtn.addEventListener('click', closeGuideModal);
    var gBtn = document.getElementById('fg-guide-btn');
    if (gBtn) gBtn.setAttribute('aria-expanded', 'true');
  }

  function closeGuideModal() {
    if (guideBackdrop) guideBackdrop.classList.remove('open');
    var gBtn = document.getElementById('fg-guide-btn');
    if (gBtn) gBtn.setAttribute('aria-expanded', 'false');
  }

  function markActiveNavLink() {
    var links = document.querySelectorAll('#evnav .ev-l a');
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute('href') || '').split('#')[0].split('?')[0];
      if (href === loc.filename) {
        links[i].classList.add('on');
        links[i].setAttribute('aria-current', 'page');
      }
    }
  }

  function initProposalDropdowns() {
    var dds = document.querySelectorAll('details.fg-prop-dd');
    if (!dds || !dds.length) return;
    document.addEventListener('click', function (e) {
      for (var i = 0; i < dds.length; i++) {
        if (dds[i].open && !dds[i].contains(e.target)) {
          dds[i].open = false;
        }
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      for (var i = 0; i < dds.length; i++) {
        if (dds[i].open) {
          dds[i].open = false;
          var sum = dds[i].querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
        }
      }
    });
  }

  function init() {
    upgradeRightCluster();
    markActiveNavLink();
    rewriteSheetLinks();
    scanShadowRoots();
    mountContextualHelpTips();
    initProposalDropdowns();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose helper for custom scripts if needed
  window.KrakenUI = {
    openGuide: openGuideModal,
    attachTip: attachHelpButton,
    starSvg: createSvgStar
  };
})();
