// ترحيب باسم صاحب الحساب في أول القائمة الجانبية: «مرحبًا بعودتك يا سلمى» / «مرحبًا بعودتك يا أ/ ميمونة»
(function () {
  var MN = window.MN = window.MN || {};
  MN.helloText = function () {
    var u = null, p = null;
    try {
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k)) { var v = JSON.parse(localStorage.getItem(k)); if (v && v.user) u = v.user; } }
      p = JSON.parse(localStorage.getItem('mn_profile') || 'null');
    } catch (e) {}
    // بلا حساب: يكفي اسم مستخدم التطبيق الذي أكمل بياناته
    if (!u) u = { user_metadata: {}, email: '' };
    var md = u.user_metadata || {}, em = String(u.email || '').toLowerCase();
    var full = String(md.full_name || md.name || (p && (p.n1 || p.name)) || '').trim();
    var name = full.split(/\s+/)[0] || '';
    var teacher = em === 'info@maimoonah.com' || /^(tm|tf)$/.test((p && p.role) || '') || md.role === 'teacher';
    if (!name && em === 'info@maimoonah.com') name = 'ميمونة';
    if (!name) return '';
    return 'مرحبًا بعودتك يا ' + (teacher ? 'أ/ ' : '') + name.replace(/^أ\/\s*/, '');
  };
  // يُكتب الترحيب في العنصر المعطى (ويختفي إن لم يكن هناك دخول)
  MN.paintHello = function (el) {
    if (!el) return; var t = MN.helloText();
    el.hidden = !t; el.textContent = t ? '👋 ' + t : '';
    // علم الدولة بجانب الترحيب (من بيانات التطبيق في هذا الجهاز)
    var pr = window.MNApp && MNApp.profile && MNApp.profile();
    if (t && pr && pr.done && pr.cc && MNApp.flagHtml) {
      var f = document.createElement('span'); f.className = 'mn-hello-flag';
      f.style.cssText = 'display:inline-flex;vertical-align:middle;margin-inline-start:8px;width:24px;height:24px;border-radius:50%;overflow:hidden;border:1.5px solid #C9A66B';
      f.title = (pr.country || '') + (pr.city ? ' — ' + pr.city : ''); f.innerHTML = MNApp.flagHtml(pr.cc, 24); el.appendChild(f);
    }
  };
})();

// أدوات مشتركة لصفحات مكين: الاتصال بقاعدة البيانات، والبرامج، والرأس والتذييل
(function () {
  'use strict';
  var SB_URL = 'https://arkopqzjjvrqrcaxroke.supabase.co';
  var SB_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFya29wcXpqanZycXJjYXhyb2tlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIzODM3MzUsImV4cCI6MjEwNzk1OTczNX0.ayR8IjhhlrrBIx-O2-fTvDlyc9Ax3w_JIoYrZ1LztR4';
  var H = { apikey: SB_ANON, Authorization: 'Bearer ' + SB_ANON };
  var MK = window.MK = {
    SB_URL: SB_URL, SB_ANON: SB_ANON, MAIN: 'https://maimoonah.com',
    PROGRAMS: ['برنامج الحفظ والمراجعة والسرد', 'برنامج التفسير الشامل', 'برنامج تصحيح التلاوة المتقدم', 'برنامج الإجازة في قراءة واحدة أو القراءات العشر',
      'برنامج الإعجاز اللغوي والصوتي في القرآن', 'برنامج أسماء الله الحسنى وصفاته', 'برنامج فقه الدعاء', 'برنامج (اشرح لي كتاب)',
      'برنامج إعداد معلمات القرآن', 'برنامج الإعداد للمسابقات القرآنية', 'برنامج تعليم اللغة العربية بأقسامه', 'برنامج الإجازة في الحديث النبوي',
      'برنامج دراسة مصطلح الحديث', 'برنامج دراسة شروحات الحديث', 'دراسة تاريخ الفقه الإسلامي', 'دراسة أصول الفقه الإسلامي', 'دراسة فقه المسلم',
      'خدمات البحوث الشرعية العلمية', 'برامج الأطفال'],
    PROG_TITLES: { 1: 'برنامج الحفظ والمراجعة والسرد', 2: 'برنامج التفسير الشامل', 3: 'برنامج تصحيح التلاوة المتقدم', 4: 'برنامج الإجازة في قراءة واحدة أو القراءات العشر', 6: 'برنامج الإعجاز اللغوي والصوتي في القرآن', 7: 'برنامج أسماء الله الحسنى وصفاته', 8: 'برنامج فقه الدعاء', 9: 'برنامج (اشرح لي كتاب)', 10: 'برنامج إعداد معلمات القرآن', 11: 'برنامج الإعداد للمسابقات القرآنية', 12: 'برنامج تعليم اللغة العربية بأقسامه', 14: 'برنامج دراسة مصطلح الحديث', 15: 'برنامج دراسة شروحات الحديث', 16: 'دراسة تاريخ الفقه الإسلامي', 17: 'دراسة أصول الفقه الإسلامي', 18: 'دراسة فقه المسلم', 19: 'خدمات البحوث الشرعية العلمية' },
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    // قراءة عامة من قاعدة البيانات (ما تسمح به الصلاحيات للزوار فقط)
    get: function (path) {
      return fetch(SB_URL + '/rest/v1/' + path, { headers: H }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
    },
    rpc: function (fn, args) {
      return fetch(SB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, H), body: JSON.stringify(args) })
        .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(t || ('http ' + r.status)); return t ? JSON.parse(t) : null; }); });
    },
    upload: function (bucket, path, blob) {
      return fetch(SB_URL + '/storage/v1/object/' + bucket + '/' + path, { method: 'POST', headers: Object.assign({ 'Content-Type': blob.type || 'image/jpeg', 'x-upsert': 'false' }, H), body: blob })
        .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(t); }); return path; });
    },
    title: function (t) { return 'أ/ ' + t.first_name; },
    stars: function (avg, n) {
      if (!n) return '<span class="mk-nostars">لا تقييمات بعد</span>';
      var full = Math.round(avg), s = '';
      for (var i = 1; i <= 5; i++) s += '<span class="' + (i <= full ? 'on' : '') + '">★</span>';
      return '<span class="mk-stars" aria-label="' + avg + ' من ٥">' + s + '</span> <b>' + String(avg).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) + '</b> <small>(' + String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) + ' ' + (n === 1 ? 'تقييم' : n <= 10 ? 'تقييمات' : 'تقييمًا') + ')</small>';
    },
    avatar: function (t, size) {
      size = size || 96;
      if (!t.photo_url && t.is_head) return '<img class="mk-av" style="width:' + size + 'px;height:' + size + 'px;object-fit:cover;background:#fff" src="assets/maimouna-logo-square.jpg" alt="شعار أ/ ميمونة" loading="lazy">';
      if (t.photo_url) return '<img class="mk-av" style="width:' + size + 'px;height:' + size + 'px" src="' + MK.esc(t.photo_url) + '" alt="' + MK.esc(MK.title(t)) + '" loading="lazy">';
      return '<span class="mk-av mk-av-l" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.42) + 'px">' + MK.esc((t.first_name || '؟').charAt(0)) + '</span>';
    }
  };
  // الاسم المعروض: الاسم الأول (مع «عبد/أبو/أم» وما بعدها) وأول حرف من الاسم الثاني
  MK.displayName = function (full) {
    var w = String(full || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '';
    var first = w.shift();
    if (/^(عبد|عبدال|أبو|ابو|أم|ام)$/.test(first) && w.length) first += ' ' + w.shift();
    while (w.length && /^(بن|بنت|ابن)$/.test(w[0])) w.shift();
    return w.length ? first + ' ' + w[0].replace(/^ال/, '').charAt(0) + '.' : first;
  };
  // نجوم مكين: بحسب عدد برامج مكين التي يقدّمها المعلم/ة
  MK.progStars = function (n) { return n >= 15 ? 5 : n >= 10 ? 4 : n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; };
  MK.progStarsHtml = function (n) {
    var k = MK.progStars(n), s = '';
    for (var i = 1; i <= 5; i++) s += '<span class="' + (i <= k ? 'on' : '') + '">★</span>';
    var ar = function (x) { return String(x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
    return '<span class="mk-stars" title="نجوم مكين بحسب عدد البرامج التي يقدّمها">' + s + '</span> <small>' + ar(n) + ' من ' + ar(MK.PROGRAMS.length) + ' برنامجًا</small>';
  };
  MK.LEVELS = ['ثانوي أو ما يعادله', 'دبلوم', 'بكالوريوس / ليسانس', 'دبلوم دراسات عليا', 'ماجستير', 'دكتوراه', 'دراسة شرعية حرة (مشايخ وإجازات)'];
  MK.DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  MK.hourLabel = function (h) { var p = h < 12 ? 'ص' : 'م', x = h % 12 || 12; return String(x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) + ' ' + p; };
  // ===== القائمة الجانبية (مثل موقع ميمونة) =====
  var IC = function (d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  MK.MENU = [
    ['#install', 'تثبيت تطبيق MakeenEducation', IC('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>'), 'install'],
    ['student.html', 'لوحة الطالب', IC('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M8 14h3v3H8z"/>'), 'top'],
    ['/cart.html', (/makeeneducation\.com$/.test(location.hostname) ? 'اشتراكاتي' : 'سلة مشترياتي'), IC('<path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/>'), 'top'],
    ['teacher-panel.html', 'لوحة المعلم', IC('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M8 9h8M8 12h5"/>')],
    ['my.html', 'المفضلة والمحفوظات', IC('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'), 'top'],
    ['index.html', 'الرئيسية', IC('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>')],
    ['index.html#about-makeen-section', 'من نحن وعن شركة مكين', IC('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>')],
    ['programs.html', 'البرامج والتسجيل', IC('<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5z"/><path d="M12 6v14.5"/>')],
    ['teachers.html', 'المعلمون والمعلمات', IC('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M16 4.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>')],
    ['audio.html', 'الدروس الصوتية', IC('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>')],
    ['family.html', 'تسجيل العائلات', IC('<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2.5 20c.5-3.6 2.8-5.6 5.5-5.6s5 2 5.5 5.6"/><path d="M14 20c.3-2.6 1.6-4 3-4s2.7 1.4 3 4"/>')],
    ['orgs.html', 'اشتراكات المؤسسات', IC('<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>')],
    ['offers.html', 'العروض', IC('<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/><path d="M12 8c-2-3-6-3-6 0h6zm0 0c2-3 6-3 6 0h-6z"/>')],
    ['', 'عبادتي اليومية', '', 'sec'],
    ['today.html', 'مواقيت الصلاة ويومي', IC('<path d="M12 3a6 6 0 0 0 0 12 6 6 0 0 1 0-12z"/><path d="M4 21h16M6 21v-4h12v4"/>')],
    ['calendar.html', 'التقويم الإسلامي', IC('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>')],
    ['adhkar.html', 'الأذكار والرقية الشرعية', IC('<circle cx="12" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="18" cy="16" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="6" cy="9" r="2"/>')],
    [MK.MAIN + '/mushaf.html', 'المصحف', IC('<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5z"/><path d="M12 6v14.5"/>')],
    ['', 'الطلاب والشهادات', '', 'sec'],
    ['reviews.html', 'تجارب وتقييمات الطلاب', IC('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>')],
    ['success.html', 'قصص النجاح', IC('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>')],
    ['my-certs.html', 'شهاداتي وإجازاتي', IC('<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 21l5-3 5 3-1.5-7.5"/>')],
    [MK.MAIN + '/cert.html', 'التحقق من الشهادات والإجازات', IC('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>')],
    ['', 'عن مكين', '', 'sec'],
    ['join.html', 'انضم/ي إلى كادر مكين', IC('<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6.5 7-6.5"/><path d="M18 14v6M15 17h6"/>'), 'gold'],
    ['join-terms.html', 'شروط الالتحاق بكادر مكين التعليمي', IC('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13l2 2 3-3"/>')],
    ['study-terms.html', 'شروط الدراسة في مكين', IC('<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5z"/><path d="M12 6v14.5"/><path d="M15 10l1.5 1.5L19 9"/>')],
    ['messages.html', 'مراسلة إدارة مكين', IC('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>')],
    ['complaints.html', 'الشكاوى والبلاغات', IC('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8v4.5M12 15.5h.01"/>')],
    ['suggestions.html', 'الاقتراحات والتحسينات', IC('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>')],
    [MK.MAIN + '/', 'موقع أ/ ميمونة', '<img src="assets/maimouna-icon.jpg" alt="" class="mk-dlogo" width="44" height="44">'],
    ['refund.html', 'سياسة الاسترجاع والاسترداد', IC('<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/><path d="M12 8v4l2.5 1.5"/>')],
    ['privacy.html', 'سياسة الخصوصية', IC('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>')],
    ['contact.html', 'تواصل معنا', IC('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8 11h8M8 14h5"/>')]
  ];
  var CSS = '.mk-menu-btn{width:44px;height:44px;border-radius:10px;border:1.5px solid #F3D37A;background:transparent;color:#F3D37A;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto}' +
    '.mk-dov{position:fixed;inset:0;z-index:3000;display:none;justify-content:flex-end;align-items:stretch;background:rgba(18,53,91,.55)}.mk-dov.open{display:flex}' +
    '.mk-drawer{width:50vw;max-width:480px;min-width:230px;height:100%;background:#F8F9FA;border-right:3px solid #F3D37A;box-shadow:8px 0 30px rgba(0,0,0,.25);padding:14px 14px 24px;overflow-y:auto;animation:mkDrIn .22s ease-out;font-family:Cairo,Tahoma,sans-serif;direction:rtl}' +
    '@keyframes mkDrIn{from{transform:translateX(-100%)}to{transform:none}}' +
    '.mk-drawer a.flag{background:#12355B;color:#F3D37A;border-radius:12px;border:0;margin:4px 0}.mk-drawer a.flag small{display:block;color:#CBD5E1;font-weight:600;font-size:13px}.mk-drawer a.flag .fl{flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.12);border:1.5px solid #F3D37A;display:inline-flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.mk-drawer a.top{font-weight:900}' +
    '.mk-drawer a img.mk-dlogo{flex:0 0 auto;width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #C9A45C;box-shadow:0 2px 8px rgba(59,42,32,.15);background:#fff}' +
    '.mk-dsec{margin:16px 4px 6px;font:900 13px Cairo,Tahoma,sans-serif;color:#B5654A;letter-spacing:.3px}' +
    '.mk-dhead{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #F3D37A;padding-bottom:10px;margin-bottom:8px}' +
    '.mk-hello{background:#FFF8E6;border:1px solid #E8D29A;border-radius:12px;padding:10px 12px;margin:4px 0 8px;color:#12355B;font-weight:800;font-size:16px;line-height:1.7}.mk-hello[hidden]{display:none}' +
    '.mk-dhead strong{color:#12355B;font-size:17px;display:flex;align-items:center;gap:8px}.mk-dhead img{width:36px;height:36px;border-radius:50%;border:2px solid #F3D37A}' +
    '.mk-dx{background:#12355B;color:#fff;border:none;border-radius:8px;padding:4px 10px;font:700 14px Cairo,sans-serif;cursor:pointer}' +
    '.mk-drawer a{display:flex;align-items:center;gap:10px;padding:12px 8px;color:#12355B;text-decoration:none;font-weight:700;font-size:15px;border-bottom:1px solid #E2E8F0}' +
    '.mk-drawer a:hover,.mk-drawer a.cur{background:rgba(243,211,122,.25)}.mk-drawer a svg{flex:0 0 auto;color:#86661B}' +
    '.mk-drawer a.gold{background:linear-gradient(90deg,#F3D37A,#E5C158);color:#12355B;font-weight:900;border-radius:12px;border:0;margin:6px 0}.mk-drawer a.gold svg{color:#12355B}' +
    '.mk-drawer a.inst{color:#86661B;font-weight:800}.mk-drawer a[hidden]{display:none}' +
    '@media (max-width:768px){.mk-drawer a{font-size:14px;padding:11px 4px}}' +
    '@media (hover:none){.service-card:hover{transform:none;border-color:#E2E8F0}}' +
    'header .brand-logo-text .mk-two{display:inline-block;line-height:1.45;text-align:center;white-space:nowrap}' +
    '@media (max-width:520px){header .brand-logo-text .mk-two{font-size:15.5px!important}}' +
    '.mk-hact{display:inline-flex;align-items:center;gap:8px;flex:0 0 auto}' +
    '.mk-hflag{position:relative;color:#F3D37A}.mk-bell svg{display:block}.mk-bellc{position:absolute;top:-6px;inset-inline-end:-6px;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:#B91C1C;color:#fff;font:800 11px/17px system-ui,sans-serif;text-align:center}.mk-bellc[hidden]{display:none}' +
    '.mk-hflag{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;background:none;text-decoration:none;-webkit-tap-highlight-color:transparent}' +
    '.mk-hflag .fl{width:36px;height:36px;border-radius:50%;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid #F3D37A;background:rgba(255,255,255,.12);flex:0 0 auto}.mk-hflag .fl img{width:36px;height:36px;object-fit:cover;display:block}' +
        'footer{padding-bottom:92px!important}body:not(:has(footer)){padding-bottom:88px}';
  (function () { var st = document.createElement('style'); st.textContent = CSS; (document.head || document.documentElement).appendChild(st); })();
  // ===== هوية مكين: خلفية رخام أبيض في كل الصفحات =====
  (function () {
    var M = 'body{background:#F8F9FA url("assets/marble.webp") 0 0/1400px auto repeat!important}' +
      '.about-makeen-card,.feature-card,.teacher-card,.mk-ad{background-color:rgba(255,255,255,.86)!important}' +
      '.value-box-features{background:rgba(248,250,252,.8)!important}' +
      '.mk-drawer{background:#F8F9FA url("assets/marble.webp") 0 0/900px auto repeat!important}';
    var st = document.createElement('style'); st.textContent = M; (document.head || document.documentElement).appendChild(st);
  })();
  // ===== ثيم القائمة الجانبية (أسلوب جيميناي: كريمي رخامي + طوبي + زيتوني + بني + زخرفة ذهبية) =====
  (function () {
    var D = '.mk-dov{background:rgba(59,42,32,.45)!important;backdrop-filter:blur(2px)}' +
      '.mk-drawer{background:#F6EFE2 url("assets/marble.webp") 0 0/900px auto repeat!important;border-right:0!important;border-left:0!important;box-shadow:10px 0 34px rgba(59,42,32,.28)!important;padding:16px 14px 28px!important;border-radius:0 26px 26px 0}' +
      '.mk-dhead{border-bottom:0!important;position:relative;padding:4px 2px 18px!important;margin-bottom:12px!important;background:linear-gradient(90deg,transparent,#C9A45C 15%,#C9A45C 85%,transparent) bottom/100% 1.5px no-repeat}' +
      '.mk-dhead::after{content:"✦";position:absolute;bottom:-11px;left:50%;transform:translateX(-50%);color:#C9A45C;font-size:18px;padding:0 6px;line-height:1;text-shadow:0 0 6px #F6EFE2,0 0 10px #F6EFE2}' +
      '@media (max-width:600px){.mk-drawer{width:80vw!important;max-width:340px!important}}' +
      '.mk-dhead strong{color:#3B2A20!important;font-size:18px!important;font-weight:900}' +
      '.mk-dhead img{border-color:#C9A45C!important;box-shadow:0 0 0 3px rgba(201,164,92,.18)}' +
      '.mk-dx{background:transparent!important;color:#B5654A!important;border:1.5px solid #B5654A!important;border-radius:999px!important;padding:4px 12px!important}' +
      '.mk-hello{background:#FFFDF8!important;border:1.5px solid #E4CDB9!important;color:#3B2A20!important;border-radius:16px!important}' +
      '.mk-drawer a{color:#3B2A20!important;font-weight:800!important;border-bottom:0!important;background:rgba(255,253,248,.78);border:1px solid #EADCC8;border-radius:14px;margin:6px 0;padding:11px 10px!important;transition:background .2s,transform .15s}' +
      '.mk-drawer a:active{transform:scale(.98)}' +
      '.mk-drawer a svg{color:#B5654A!important;width:22px;height:22px;padding:5px;box-sizing:content-box;border-radius:50%;background:#F7E6DC}' +
      '.mk-drawer a:hover,.mk-drawer a.cur{background:#FBEDE4!important;border-color:#C97B5E!important;box-shadow:inset -4px 0 0 #B5654A}' +
      '.mk-drawer a.gold{background:linear-gradient(180deg,#C97B5E,#B5654A)!important;color:#fff!important;border:0!important;box-shadow:0 8px 18px rgba(181,101,74,.3)!important}' +
      '.mk-drawer a.gold svg{color:#fff!important;background:rgba(255,255,255,.18)}' +
      '.mk-drawer a.flag{background:#5E6B2E!important;color:#FFF8E8!important;border:0!important;box-shadow:0 0 0 2px #C9A45C}' +
      '.mk-drawer a.flag small{color:#EDE6CF!important}.mk-drawer a.flag .fl{border-color:#C9A45C!important}' +
      '.mk-drawer a.inst{color:#5E6B2E!important;border-style:dashed;border-color:#6E7C37}' +
      '.mk-drawer a.top{font-weight:900!important}';
    var st = document.createElement('style'); st.textContent = D; (document.head || document.documentElement).appendChild(st);
  })();
  function ensureDrawer() {
    if (document.getElementById('mkDrawer') || !document.body) return;
    var here = location.pathname.split('/').pop() || 'index.html';
    var ov = document.createElement('div'); ov.className = 'mk-dov'; ov.id = 'mkDrawer';
    ov.innerHTML = '<nav class="mk-drawer" aria-label="القائمة"><div class="mk-dhead"><strong><img src="assets/makeen-logo.jpeg" alt="">القائمة</strong><button type="button" class="mk-dx">✕ إغلاق</button></div><div class="mk-hello" data-hello hidden></div>' +
      MK.MENU.map(function (m) {
        var cls = m[3] === 'gold' ? 'gold' : m[3] === 'install' ? 'inst' : m[3] === 'flag' ? 'flag' : m[3] === 'top' ? 'top' + (m[0] === here ? ' cur' : '') : (m[0] === here ? 'cur' : '');
        if (m[3] === 'sec') return '<div class="mk-dsec">' + m[1] + '</div>';
        if (m[3] === 'flag') return '<a href="' + m[0] + '" class="flag" data-flag><span class="fl">' + m[2] + '</span><span><b>' + m[1] + '</b><small data-place></small></span></a>';
        return '<a href="' + m[0] + '"' + (cls ? ' class="' + cls + '"' : '') + (m[3] === 'install' ? ' data-install hidden' : '') + (m[3] === 'ext' ? ' target="_blank" rel="noopener"' : '') + (m[0] === here ? ' aria-current="page"' : '') + '>' + m[2] + m[1] + '</a>';
      }).join('') + '</nav>';
    ov.onclick = function (e) {
      if (e.target === ov || e.target.closest('.mk-dx')) return MK.closeDrawer();
      var a = e.target.closest('a'); if (!a) return;
      if (a.hasAttribute('data-install')) { e.preventDefault(); MK.closeDrawer(); if (window.mnInstallApp) window.mnInstallApp(); return; }
      MK.closeDrawer();
    };
    document.body.appendChild(ov);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') MK.closeDrawer(); });
    var standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    if (!standalone) setTimeout(function () { var i = ov.querySelector('[data-install]'); if (i && (window.mnInstallApp)) i.hidden = false; }, 300);
  }
  // علم الدولة والمدينة في أول القائمة (من بيانات الطالب في هذا الجهاز)
  function renderFlagItem() {
    var a = document.querySelector('#mkDrawer [data-flag]'); if (!a) return;
    var p = window.MNApp && MNApp.profile && MNApp.profile();
    if (p && p.done && MNApp.flagHtml) {
      a.querySelector('.fl').innerHTML = MNApp.flagHtml(p.cc, 26);
      a.querySelector('[data-place]').textContent = (p.city || '') + (p.country && p.country !== 'دولة أخرى' ? '، ' + p.country : '');
    } else a.querySelector('[data-place]').textContent = 'حدّد/ي دولتك ومدينتك';
  }
  document.addEventListener('mn-profile', renderFlagItem);
  // علم الدولة و«يومي» في الشريط العلوي بجانب زر القائمة
  function headerFlag() {
    // جرس التنبيهات مكان العلم: يفتح «يومي» على «تنبيهاتي» (تذكير الحصص والسداد)، وعليه عدد التنبيهات
    var title = 'تنبيهاتي ويومي: تذكير الحصص والسداد ومواقيت الصلاة';
    var BELL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
    document.querySelectorAll('.mk-menu-btn').forEach(function (btn) {
      var a = btn.parentNode.classList.contains('mk-hact') ? btn.parentNode.querySelector('.mk-hflag') : null;
      if (!a) {
        var w = document.createElement('span'); w.className = 'mk-hact';
        a = document.createElement('a'); a.className = 'mk-hflag';
        btn.parentNode.insertBefore(w, btn); w.appendChild(a); w.appendChild(btn);
      }
      // زر «تسجيل / دخول» بجانب القائمة، كما في ميمونة
      if (!btn.parentNode.querySelector('.mk-login')) {
        mkLoginCss();
        var lg = document.createElement('button'); lg.type = 'button'; lg.className = 'mk-login';
        lg.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M4 12h11"/><path d="M11 8l4 4-4 4"/></svg><span>تسجيل / دخول</span>';
        lg.onclick = function () { MK.openLogin(); };
        btn.parentNode.insertBefore(lg, btn);
      }
      // لمن دخل بحسابه: الزر «حسابي» بدل «تسجيل / دخول»، حتى لا يظن أنه غير مسجَّل
      var lgb = btn.parentNode.querySelector('.mk-login'), lgs = lgb && lgb.querySelector('span');
      if (lgs) { var on = false;
        try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (!/^sb-.*-auth-token$/.test(k)) continue; var v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && v.access_token && (v.refresh_token || !v.expires_at || v.expires_at * 1000 > Date.now())) on = true; } } catch (e) {}
        lgs.textContent = on ? 'حسابي' : 'تسجيل / دخول'; }
      a.href = 'today.html#rmd';
      if (!a.querySelector('[data-bell-count]')) a.innerHTML = '<span class="fl mk-bell">' + BELL + '</span><b class="mk-bellc" data-bell-count hidden></b>';
      a.title = title; a.setAttribute('aria-label', title);
    });
    if (window.MN && MN.paintBell) MN.paintBell();
    else if (!document.querySelector('script[src*="/js/reminders.js"]')) { var sc = document.createElement('script'); sc.src = 'https://maimoonah.com/js/reminders.js?v=1'; sc.defer = true; document.head.appendChild(sc); }
  }
  // تعبئة بيانات المشتري تلقائيًا لمن دخل بحسابه (الاسم والبريد والجوال والدولة) في كل طلب
  if (!document.querySelector('script[src*="/js/acct-fill.js"]')) { var af = document.createElement('script'); af.src = 'https://maimoonah.com/js/acct-fill.js?v=1'; af.defer = true; (document.head || document.documentElement).appendChild(af); }
  document.addEventListener('mn-profile', headerFlag);
  document.addEventListener('DOMContentLoaded', function () { headerFlag(); setTimeout(headerFlag, 800); });
  function mkLoginCss() {
    if (document.getElementById('mkLoginCss')) return;
    var st = document.createElement('style'); st.id = 'mkLoginCss';
    st.textContent = '.mk-login{display:inline-flex;align-items:center;gap:6px;background:#F3D37A;color:#12355B;border:0;border-radius:10px;padding:8px 10px;font:800 12.5px/1.2 inherit;font-family:inherit;cursor:pointer;white-space:nowrap;flex:0 0 auto}' +
        '.mk-login svg{flex:0 0 auto}@media(max-width:520px){.mk-login{padding:4px 7px;font-size:10.5px;line-height:1.3;gap:0;white-space:normal;max-width:74px;text-align:center;border-radius:9px}.mk-login svg{display:none}header .brand-logo-text .mk-two{font-size:13px!important;line-height:1.35!important}header .mk-hact{gap:5px!important}}@media(max-width:440px){header .brand-logo-text .mk-two{font-size:0!important;line-height:1!important}header .brand-logo-text .mk-two br{display:none}header .brand-logo-text .mk-two::after{content:"شركة مكين";font-size:15px;line-height:1.35;white-space:nowrap}}' +
        '#mkLogin{position:fixed;inset:0;background:rgba(10,25,45,.55);z-index:99990;display:none;align-items:center;justify-content:center;padding:16px;direction:rtl}' +
        '#mkLogin .bx{background:#fff;border-radius:20px;max-width:430px;width:100%;padding:18px 18px 22px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:inherit}' +
        '#mkLogin .x{border:0;background:#F1F5F9;color:#12355B;border-radius:10px;padding:6px 12px;font:700 13px inherit;font-family:inherit;cursor:pointer}' +
        '#mkLogin h3{margin:10px 0 14px;text-align:center;color:#12355B;font-size:19px}' +
        '#mkLogin .tb{display:flex;gap:6px;background:#F1F5F9;border-radius:12px;padding:4px;margin-bottom:12px}#mkLogin .tb button{flex:1;border:0;background:none;border-radius:9px;padding:9px;font:800 14px inherit;font-family:inherit;color:#475569;cursor:pointer}#mkLogin .tb button.on{background:#12355B;color:#fff}' +
        '#mkLogin p{font-size:14.5px;line-height:1.9;color:#334155;margin:6px 0 12px}' +
        '#mkLogin a.g{display:block;text-align:center;text-decoration:none;background:#C9A66B;color:#12355B;font-weight:800;border-radius:12px;padding:12px;margin-top:8px}#mkLogin a.n{display:block;text-align:center;text-decoration:none;background:#12355B;color:#fff;font-weight:800;border-radius:12px;padding:12px;margin-top:8px}';
    document.head.appendChild(st);
  }
  // نافذة «تسجيل / دخول»: إنشاء حساب جديد، أو الدخول إلى لوحة الطالب أو «مكتبتي»
  MK.openLogin = function (tab) {
    var m = document.getElementById('mkLogin');
    if (!m) {
      mkLoginCss();
      m = document.createElement('div'); m.id = 'mkLogin'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.innerHTML = '<div class="bx"><button type="button" class="x" data-x>✕ إغلاق</button><h3>تسجيل / دخول</h3>' +
        '<div class="tb"><button type="button" data-t="new">تسجيل</button><button type="button" data-t="old">دخول</button></div>' +
        '<div data-p="new"><p>أهلًا بك! أنشئ/ي حسابك بحساب جوجل بضغطة واحدة، أو بالبريد ورقم الجوال وكلمة المرور. حساب واحد لمكين ومنصة ميمونة.</p><a class="g" href="student.html?signup=1">إنشاء حساب جديد</a></div>' +
        '<div data-p="old"><p>ادخل/ي بحساب جوجل، أو ببريدك الإلكتروني أو رقم جوالك وكلمة المرور: إلى لوحة الطالب (رابط الحلقة ومواعيدها، ومدة اشتراكك، وملاحظات المعلم/ة لك).</p>' +
        '<a class="n" href="student.html">الدخول إلى لوحة الطالب</a></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target === m || e.target.hasAttribute('data-x')) m.style.display = 'none'; var t = e.target.getAttribute('data-t'); if (t) show(t); });
    }
    function show(t) { m.querySelectorAll('[data-t]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); }); m.querySelectorAll('[data-p]').forEach(function (d) { d.hidden = d.getAttribute('data-p') !== t; }); }
    show(tab || 'old'); m.style.display = 'flex';
  };
  MK.openDrawer = function () { ensureDrawer(); renderFlagItem(); if (window.MN && MN.paintHello) MN.paintHello(document.querySelector('#mkDrawer [data-hello]')); document.getElementById('mkDrawer').classList.add('open'); };
  MK.closeDrawer = function () { var d = document.getElementById('mkDrawer'); if (d) d.classList.remove('open'); };
  window.mkOpenDrawer = MK.openDrawer;
  // سحب القائمة باليد من الحافة اليسرى (القائمة تفتح من اليسار)
  (function () {
    var EDGE = 32, DIST = 55, sx = 0, sy = 0, mode = '', done = false;
    var isOpen = function () { var d = document.getElementById('mkDrawer'); return !!(d && d.classList.contains('open')); };
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { mode = ''; return; }
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; done = false; mode = '';
      if (!isOpen()) { if (!document.querySelector('.mn-ob, .modal-overlay[style*="flex"], .mc-panel.open') && sx <= EDGE) mode = 'open'; }
      else { var p = document.querySelector('#mkDrawer .mk-drawer'); if (p && p.contains(e.target)) mode = 'close'; }
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!mode || done) return;
      var t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) { mode = ''; return; }
      if (mode === 'open' && dx > DIST) { done = true; MK.openDrawer(); }
      else if (mode === 'close' && dx < -DIST) { done = true; MK.closeDrawer(); }
    }, { passive: true });
    document.addEventListener('touchend', function () { mode = ''; }, { passive: true });
  })();
  MK.MENU_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  // الرأس الموحد لصفحات مكين الجديدة: زر القائمة، والشعار
  MK.header = function () {
    return '<header class="mk-top"><a class="mk-brand" href="index.html"><img src="assets/makeen-logo.jpeg" alt="شعار شركة مكين"><span>شركة مكين</span></a>' +
      '<button type="button" class="mk-menu-btn" onclick="mkOpenDrawer()" aria-label="القائمة">' + MK.MENU_ICON + '</button></header>';
  };
  // ===== زر التواصل العائم (بلا شات مباشر) =====
  var FAB_CSS = '.mc-fab{position:fixed;bottom:16px;left:16px;z-index:1900;width:56px;height:56px;border-radius:50%;border:2px solid #F3D37A;background:#12355B;color:#F3D37A;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 8px 22px rgba(18,53,91,.35);-webkit-tap-highlight-color:transparent}' +
    '.mc-panel{position:fixed;bottom:84px;left:16px;max-height:calc(100vh - 110px);overflow-y:auto;z-index:1900;width:290px;max-width:calc(100vw - 32px);background:#FFFDF8;border:1.5px solid #DCC79A;border-radius:16px;box-shadow:0 14px 34px rgba(74,56,24,.25);padding:16px;font-family:Cairo,Tahoma,sans-serif;direction:rtl;display:none}' +
    '.mc-panel.open{display:block;animation:mcIn .2s ease-out}@keyframes mcIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.mc-panel h3{margin:0 0 12px;font-size:18px;color:#12355B;font-weight:800;display:flex;justify-content:space-between;align-items:center}' +
    '.mc-x{background:none;border:none;font-size:20px;color:#4A3818;cursor:pointer;line-height:1;padding:2px 6px}' +
    '.mc-row{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:10px;text-decoration:none;color:#4A3818;background:#F6EEE2;margin-top:8px;font-weight:700;font-size:14.5px}' +
    '.mc-row:hover{background:#EFE2CB}.mc-row svg{flex:0 0 auto;color:#86661B}.mc-row small{display:block;font-weight:600;color:#6B5320;font-size:13px;unicode-bidi:isolate;text-align:right}' +
    '.mc-row.gold{background:linear-gradient(90deg,#F3D37A,#E5C158);color:#12355B}.mc-row.gold svg{color:#12355B}';
  var SV = function (d) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  function ensureFab() {
    if (document.getElementById('mcFab') || !document.body) return;
    var st = document.createElement('style'); st.textContent = FAB_CSS; document.head.appendChild(st);
    var wa = 'https://wa.me/201013356935?text=' + encodeURIComponent('السلام عليكم ورحمة الله وبركاته، لديّ استفسار عن برامج شركة مكين');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mc-fab'; b.id = 'mcFab'; b.setAttribute('aria-label', 'تواصل معنا'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>';
    var p = document.createElement('div'); p.className = 'mc-panel'; p.id = 'mcPanel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'تواصل معنا');
    p.innerHTML = '<h3>تواصل مع مكين <button type="button" class="mc-x" aria-label="إغلاق">✕</button></h3>' +
      '<a class="mc-row" href="' + wa + '" target="_blank" rel="noopener">' + SV('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.5l1-1.2 1.6.8"/>') + '<span>واتساب مكين<small dir="ltr">+20 101 335 6935</small></span></a>' +
      '<a class="mc-row" href="mailto:info@makeeneducation.com">' + SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>') + '<span>بريد مكين<small dir="ltr">info@makeeneducation.com</small></span></a>' +
      '<a class="mc-row" href="programs.html">' + SV('<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5z"/><path d="M12 6v14.5"/>') + '<span>البرامج والتسجيل<small>اختر/ي برنامجك وسجّل/ي</small></span></a>' +
      '<a class="mc-row gold" href="join.html">' + SV('<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6.5 7-6.5"/><path d="M18 14v6M15 17h6"/>') + '<span>انضم/ي إلى كادر مكين<small style="color:#12355B">للمعلمين والمعلمات</small></span></a>' +
      '<a class="mc-row" href="' + MK.MAIN + '/complaints.html?from=makeen">' + SV('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8v4.5"/><path d="M12 15.5h.01"/>') + '<span>الشكاوى والبلاغات<small>رسالة مباشرة إلى الإدارة</small></span></a>';
    // حسابات مكين على مواقع التواصل داخل الفقاعة
    var SOC = [
      ['فيسبوك', 'https://www.facebook.com/makeeneducation', '#1877F2', 'M14 8.5V6.8c0-.8.5-1 .9-1H17V2.2L14.1 2.2C10.9 2.2 10.2 4.6 10.2 6.1v2.4H8v3.7h2.2V22h3.8v-9.8h2.9l.4-3.7z'],
      ['إنستغرام', 'https://www.instagram.com/makeeneducation', '#C13584', 'M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM16.3 2H7.7A5.7 5.7 0 0 0 2 7.7v8.6A5.7 5.7 0 0 0 7.7 22h8.6a5.7 5.7 0 0 0 5.7-5.7V7.7A5.7 5.7 0 0 0 16.3 2zm4 14.3a4 4 0 0 1-4 4H7.7a4 4 0 0 1-4-4V7.7a4 4 0 0 1 4-4h8.6a4 4 0 0 1 4 4z'],
      ['يوتيوب', 'https://www.youtube.com/@makeeneducation', '#FF0000', 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z'],
      ['تيك توك', 'https://www.tiktok.com/@makeeneducation', '#111111', 'M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.1-2.8V9a6.3 6.3 0 1 0 5.4 6.2V8.6a7.8 7.8 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.4z']
    ];
    var soc = document.createElement('div'); soc.className = 'mn-social mc-soc'; soc.style.cssText = 'margin-top:14px;padding-top:12px;border-top:1px solid #EFE2CB;text-align:center';
    soc.innerHTML = '<div style="font-weight:800;color:#12355B;font-size:14.5px;margin-bottom:10px">تابعونا على حسابات مكين</div><div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">' +
      SOC.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener" aria-label="مكين على ' + x[0] + '" title="' + x[0] + '" style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#F6EEE2;color:' + x[2] + ';text-decoration:none"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + x[3] + '"/></svg></a>'; }).join('') + '</div>';
    p.appendChild(soc);
    var tog = function (on) { on = on == null ? !p.classList.contains('open') : on; p.classList.toggle('open', on); b.setAttribute('aria-expanded', on); };
    b.onclick = function () { tog(); };
    p.querySelector('.mc-x').onclick = function () { tog(false); };
    document.addEventListener('click', function (e) { if (p.classList.contains('open') && !p.contains(e.target) && !b.contains(e.target)) tog(false); });
    document.body.appendChild(b); document.body.appendChild(p);
  }
  // روابط سياسة الخصوصية والشروط في كل صفحات مكين (تُخدم من موقع ميمونة)
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[href="terms.html"]').forEach(function (a) { a.href = 'study-terms.html'; });
    var f = document.querySelector('footer'); if (!f || f.querySelector('a[href$="privacy.html"]')) return;
    var p = document.createElement('p'); p.style.cssText = 'margin:6px 0 0;font-size:13.5px';
    p.innerHTML = '<a href="privacy.html" style="color:inherit">سياسة الخصوصية</a> · <a href="refund.html" style="color:inherit">سياسة الاسترجاع والاسترداد</a> · <a href="join-terms.html" style="color:inherit">شروط الالتحاق بكادر مكين</a> · <a href="study-terms.html" style="color:inherit">شروط الدراسة للطلاب</a>';
    f.appendChild(p);
  });
  // عدّاد زوار مكين ومستخدمي تطبيقه (لا يظهر قبل ١٠٠٠)
  document.addEventListener('DOMContentLoaded', function () {
    function rpc(f, b) { return fetch(SB_URL + '/rest/v1/rpc/' + f, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_ANON, Authorization: 'Bearer ' + SB_ANON }, body: JSON.stringify(b) }); }
    var vid = null, done = false;
    try { vid = localStorage.getItem('mk_vid'); done = localStorage.getItem('mk_vid_ok') === '1';
      if (!vid) { vid = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); })); localStorage.setItem('mk_vid', vid); } } catch (e) {}
    if (vid && !done) rpc('track_visit', { p_vid: vid, p_site: 'makeen' }).then(function (r) { if (r.ok) try { localStorage.setItem('mk_vid_ok', '1'); } catch (e) {} }).catch(function () {});
    var f = document.querySelector('footer'); if (!f || !/\/(index\.html)?$/.test(location.pathname)) return;
    rpc('public_counters', { p_site: 'makeen' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var row = d && d[0]; if (!row) return; var parts = [];
      if (row.visitors) parts.push('عدد زوار الموقع: ' + Number(row.visitors).toLocaleString('ar-EG'));
      if (row.app_users) parts.push('عدد مستخدمي التطبيق: ' + Number(row.app_users).toLocaleString('ar-EG'));
      if (!parts.length) return; var p = document.createElement('p'); p.style.cssText = 'margin:8px 0 0;font-size:13px;opacity:.85';
      p.textContent = parts.join(' | '); f.appendChild(p);
    }).catch(function () {});
  });
  document.addEventListener('DOMContentLoaded', ensureFab);
  document.addEventListener('DOMContentLoaded', ensureDrawer);
})();

// لمسات تجربة الاستخدام المشتركة: إحساس الضغط على الأزرار، وإطار التركيز للوحة المفاتيح، ولون التحديد، واحترام «تقليل الحركة»
(function () {
  if (document.getElementById('mn-ux-css')) return;
  var s = document.createElement('style'); s.id = 'mn-ux-css';
  s.textContent = '::selection{background:#F3D37A;color:#12355B}' +
    'button,.btn,.btn-gold,a.btn,[role="button"],.tile,.mk-row,.mc-row{transition:scale .14s cubic-bezier(.2,.8,.2,1),background-color .18s ease,box-shadow .18s ease,border-color .18s ease;-webkit-tap-highlight-color:transparent}' +
    'button:active:not(:disabled),.btn:active,.btn-gold:active,a.btn:active,[role="button"]:active,.tile:active{scale:.97}' +
    ':focus-visible{outline:2.5px solid #C9A04A;outline-offset:2px}' +
    'button:disabled,.btn[disabled]{cursor:not-allowed;opacity:.6}' +
    '.modal-overlay{animation:mnFade .18s ease-out}.modal-overlay:not(.drawer-overlay)>.modal-content{animation:mnPop .24s cubic-bezier(.2,.8,.2,1)}.drawer-overlay>.drawer{animation:mnDrIn .28s cubic-bezier(.2,.8,.2,1)}' +
    '@keyframes mnFade{from{opacity:0}}@keyframes mnPop{from{opacity:0;transform:translateY(10px) scale(.98)}}@keyframes mnDrIn{from{transform:translateX(100%)}}' +
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}}';
  (document.head || document.documentElement).appendChild(s);
})();

// صفحة «كادر المعلمين» تُخفى حتى يبلغ عدد المعلمين المنشورين ٥ (بمن فيهم أ/ ميمونة)، ثم تظهر تلقائيًا.
// يبقى التعريف بأ/ ميمونة وأنها المشرفة التعليمية ظاهرًا، ومن يفتح صفحة الكادر يُحوَّل إلى نبذتها.
(function () {
  // الحد وطريقة الظهور من لوحة الإدارة ← إعدادات الموقع (تلقائي / ظاهرة دائمًا / مخفية دائمًا)
  var KEY = 'mk_tcount', root = document.documentElement;
  var st = document.createElement('style');
  st.textContent = 'html.mk-few-teachers a[href$="teachers.html"],html.mk-few-teachers a[href*="teachers.html#"],html.mk-few-teachers a[href*="teachers.html?"],html.mk-few-teachers [data-hide-few]{display:none!important}';
  (document.head || root).appendChild(st);
  function apply(c) {
    c = c || {}; var mode = c.mode || 'auto', min = +c.min || 5;
    var few = mode === 'hide' ? true : mode === 'show' ? false : !((c.n || 0) >= min);
    root.classList.toggle('mk-few-teachers', few);
    if (few && /\/teachers\.html$/.test(location.pathname)) location.replace('teacher.html?who=maimouna');
  }
  var c = null; try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  apply(c); // حتى يصل العدد: مخفية (لا تظهر ثم تختفي)
  if (c && Date.now() - c.t < 10 * 60 * 1000) return;
  try {
    Promise.all([MK.get('mk_teachers?select=id&published=eq.true'), MK.get('site_settings?select=value&key=eq.makeen').catch(function () { return []; })]).then(function (r) {
      var n = Array.isArray(r[0]) ? r[0].length : 0, m = (Array.isArray(r[1]) && r[1][0] && r[1][0].value) || {};
      var v = { n: n, t: Date.now(), mode: m.teachers_mode || 'auto', min: +m.teachers_min || 5 };
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
      apply(v);
    }).catch(function () {});
  } catch (e) {}
})();

// إحصاء الزيارات (بلا ملفات تعريف ارتباط) — يظهر في لوحة التحكم
(function () {
  if (window.__mnTrack || document.querySelector('script[src*="track.js"]')) return;
  var s = document.createElement('script'); s.src = (/maimoonah\.com$/i.test(location.hostname) ? '/js/track.js' : 'https://maimoonah.com/js/track.js') + '?v=1'; s.defer = true; (document.head || document.documentElement).appendChild(s);
})();


// «اشتراكاتي»: سلة مكين ورمزها في الشريط العلوي (من موقع ميمونة)
(function () {
  if ((window.MN && MN.cart) || document.querySelector('script[src*="/js/cart.js"]')) return;
  var sc = document.createElement('script'); sc.src = 'https://maimoonah.com/js/cart.js?v=13'; sc.defer = true; document.head.appendChild(sc);
})();

;(function () { if (window.MN_PF || document.querySelector('script[src*="phonefield.js"]')) return; var s = document.createElement('script'); s.src = 'https://maimoonah.com/js/phonefield.js?v=4'; (document.head || document.documentElement).appendChild(s); })();   // خانة الواتساب: علم الدولة ومفتاحها
