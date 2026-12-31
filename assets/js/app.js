/* My Oman: colour in the wilayats you have visited. Plain script, no build step. */
(() => {
  "use strict";

  const D = window.OMAN_MAP;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (sel, root = document) => root.querySelector(sel);
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const htmlEl = (tag, cls, parent, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };

  const WIL = D.wils;
  const GOV = D.govs;
  const TOTAL = WIL.length;
  const wilById = new Map(WIL.map((w) => [w.id, w]));
  const govById = new Map(GOV.map((g) => [g.id, g]));
  for (const g of GOV) g.side = Math.sqrt(WIL.reduce((a, w) => a + (w.g === g.id ? w.s * w.s : 0), 0));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)");
  const wide = window.matchMedia("(min-width: 960px)");
  const roomy = window.matchMedia("(min-width: 1180px)"); // governorate names are set larger from here

  // ------------------------------------------------------------------ visit counting
  // Google Analytics runs only when index.html carries a measurement ID and the page is on its real
  // address. It is told the plain page address only: the "#m=…&n=…" part of a shared link (the
  // wilayats and the typed name) is never sent, and neither is anything about the map itself.
  const gaId = (() => {
    const meta = document.querySelector('meta[name="ga-id"]');
    const id = meta ? meta.content.trim() : "";
    const local = !location.host || /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(location.host);
    return /^G-[A-Z0-9]+$/.test(id) && !local ? id : "";
  })();
  if (gaId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", gaId, { page_location: location.origin + location.pathname + location.search });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + gaId;
    document.head.appendChild(tag);
  }
  const track = (name, params) => {
    if (gaId) window.gtag("event", name, params || {});
  };

  // ------------------------------------------------------------------ words

  const WORDS = {
    en: {
      docTitle: "My Oman: interactive map of Oman’s wilayats and governorates",
      metaDesc:
        "A free interactive map of Oman’s 11 governorates and 63 wilayats. Colour in the wilayats you have visited, see how much of the country you have covered, then save the map as an image or share it as a link.",
      title: "My Oman",
      otherLang: "عربي",
      skip: "Skip to the list of wilayats",
      mapTitle: "Map of Oman",
      mapDesc: "Map of Oman. {n} of 63 wilayats are coloured in. Use the list after the map to choose wilayats.",
      tallyA: "wilayats visited",
      tallyGov: "{g} of 11 governorates",
      tallyEmpty: "Tap a wilayat to colour it in",
      levels: ["Visitor", "Traveller", "Explorer", "Guide", "All of Oman"],
      rankNext: "{n} more to reach {next}",
      rankTop: "The top rank",
      listTitle: "Wilayats by governorate",
      find: "Find a wilayat",
      none: "No wilayat matches “{q}”.",
      all: "All",
      allLabel: "Mark every wilayat in {gov}",
      showGov: "Show {gov} on the map",
      railLabel: "{gov}: {v} of {n} wilayats. Show on the map.",
      optTitle: "On the map",
      nameLabel: "Name on the map",
      optional: "Optional",
      showNames: "Show place names",
      clear: "Clear my map",
      cleared: "Map cleared.",
      undo: "Undo",
      aboutTitle: "About this map",
      about1:
        "Colour in the wilayats you have visited, then save the map as an image or share it as a link. There is no account. Your map is kept in this browser, and a shared link holds only the wilayats you chose and the name you typed.",
      about2:
        "Boundaries: Ministry of Interior, Sultanate of Oman, published by the National Centre for Statistics and Information (NCSI) and distributed by geoBoundaries under the Oman Open Data License. They are simplified here for the screen, and small islands are left out. Other land: Natural Earth.",
      about3: "This map is for travel memories. It is not an authority on boundaries.",
      aboutCount: "Visits to this page are counted with Google Analytics. Your map and the name you type are not sent to it.",
      about4: "A weekend project by", // the maker's name follows as a link in index.html
      writeTo: "Write to",
      privacyTitle:
        "Privacy policy",
      privacy1:
        "This site has no accounts and no database. Your map and the name you type stay in your own browser, on your device, so they are still there next time. To remove them, press Clear my map and empty the name box, or clear your browser’s data for this site.",
      privacy2:
        "A link you share carries the wilayats you chose and the name you typed. Anyone you send it to can see both. I cannot see your map unless you send me the link. The picture you save is made on your device and is not uploaded anywhere.",
      privacy3:
        "Visits are counted with Google Analytics. Google receives the page address, the kind of device and browser, roughly which country or city the visit came from, and whether the share or save button was pressed. It sets a cookie to tell a returning visitor from a new one. Your map and your name are not sent to it.",
      privacy4:
        "The companies that host and deliver the site, Hostinger and Cloudflare, keep the usual connection logs, which include IP addresses.",
      privacy5:
        "Last updated 31 December 2026. If something here is unclear, write to the address above.",
      share: "Share my map",
      shareThis: "Share this map",
      imprint: "Boundaries: Ministry of Interior and NCSI, Oman",
      allMarked: "All of {gov} is coloured in.",
      allCleared: "{gov} is cleared.",
      save: "Save image",
      shareText: "I have visited {n} of Oman’s 63 wilayats. How many have you?",
      copied: "Link copied. Paste it anywhere to share your map.",
      copyFailed: "Could not copy the link. Here it is:",
      linkLabel: "Link to your map",
      saved: "Saved as {file}.",
      formatsTitle: "Which shape?",
      fmtPost: "Post",
      fmtPostFor: "Instagram, LinkedIn, WhatsApp chats",
      fmtStory: "Story",
      fmtStoryFor: "WhatsApp Status, Instagram Stories",
      saveFailed: "The image could not be made in this browser.",
      viewingNamed: "You are looking at {name}’s map.",
      viewingAnon: "You are looking at a map someone shared.",
      makeOwn: "Make my own",
      locked: "This is a shared map. Make your own to colour it in.",
      visited: "Visited",
      notVisited: "Not visited yet",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      zoomHome: "Show all of Oman",
      seaOman: "Sea of Oman",
      seaArab: "Arabian Sea",
      km: "km",
      posterMine: "My Oman",
      posterNamed: "{name}’s Oman",
      posterLine: "{g} of 11 governorates",
      posterAt: "Colour in yours at",
      posterCredit1: "Boundaries: Ministry of Interior and NCSI, Sultanate of Oman,",
      posterCredit2: "via geoBoundaries. Simplified.",
    },
    // Arabic copy is written in Omani dialect, by the owner's choice. Place names and the boundary
    // credit stay as officially published. No vowel or doubling marks (fatha, kasra, damma, shadda).
    // Numbers are typed here in Western digits; t() and digits() turn them into Arabic ones on the page.
    ar: {
      docTitle: "خريطتي لعمان: خريطة تفاعلية لولايات ومحافظات عمان",
      metaDesc:
        "خريطة تفاعلية ومجانية لمحافظات عمان الـ11 وولاياتها الـ63. لون الولايات اللي سرتها، وشوف كم غطيت من البلاد، وبعدين نزل الخريطة صورة ولا طرشها برابط.",
      title: "خريطتي لعمان",
      otherLang: "English",
      skip: "سير لقائمة الولايات",
      mapTitle: "خريطة عمان",
      mapDesc: "خريطة عمان. {n} من 63 ولاية ملونة. استخدم القائمة اللي تحت الخريطة عشان تختار الولايات.",
      tallyA: "الولايات اللي سرتها",
      tallyGov: "{g} من 11 محافظة",
      tallyEmpty: "دوس على ولاية عشان تلونها",
      levels: ["زائر", "مسافر", "مستكشف", "دليل", "عمان كلها"],
      rankNext: "باقي {n} على «{next}»",
      rankTop: "أعلى مرتبة",
      listTitle: "الولايات حسب المحافظة",
      find: "دور ولاية",
      none: "ما شي ولاية اسمها «{q}».",
      all: "الكل",
      allLabel: "لون كل ولايات {gov}",
      showGov: "شوف {gov} على الخريطة",
      railLabel: "{gov}: {v} من {n} ولايات. شوفها على الخريطة.",
      optTitle: "على الخريطة",
      nameLabel: "الاسم على الخريطة",
      optional: "لو تبا",
      showNames: "بين أسماء الأماكن",
      clear: "امسح خريطتي",
      cleared: "انمسحت الخريطة.",
      undo: "رجعها",
      aboutTitle: "عن ذي الخريطة",
      about1:
        "لون الولايات اللي سرتها، وبعدين نزل الخريطة صورة ولا طرشها برابط. ما تحتاج حساب. خريطتك تنحفظ في ذا المتصفح بس، والرابط اللي تطرشه ما فيه غير الولايات اللي اخترتها والاسم اللي كتبته.",
      about2:
        "الحدود من وزارة الداخلية بسلطنة عمان، نشرها المركز الوطني للإحصاء والمعلومات، وأخذناها من geoBoundaries برخصة البيانات المفتوحة العمانية. بسطناها عشان تناسب الشاشة، وشلنا الجزر الصغيرة. باقي اليابسة من Natural Earth.",
      about3: "ذي الخريطة حال ذكريات السفر، وما هي مرجع رسمي للحدود.",
      aboutCount: "نحسب زيارات ذي الصفحة بـGoogle Analytics. خريطتك والاسم اللي تكتبه ما يوصلوا له.",
      about4: "مشروع إجازة نهاية الأسبوع، سواه",
      writeTo: "طرش لي على",
      privacyTitle:
        "سياسة الخصوصية",
      privacy1:
        "ذا الموقع ما فيه حسابات ولا قاعدة بيانات. خريطتك والاسم اللي تكتبه يتمون في متصفحك، على جهازك، عشان تحصلهم المرة الجاية. ولو تبا تشلهم، دوس «امسح خريطتي» وفضي خانة الاسم، ولا امسح بيانات ذا الموقع من المتصفح.",
      privacy2:
        "الرابط اللي تطرشه فيه الولايات اللي اخترتها والاسم اللي كتبته. وكل من توصله الرابط يشوفهم. وأنا ما أقدر أشوف خريطتك إلا لو طرشت لي الرابط. والصورة اللي تنزلها تنسوى على جهازك وما تنرفع لأي مكان.",
      privacy3:
        "نحسب الزيارات بـGoogle Analytics. يوصل Google عنوان الصفحة، ونوع الجهاز والمتصفح، ومن أي بلد ولا مدينة جت الزيارة بالتقريب، ولو انداس زر التطريش ولا التنزيل. ويحط ملف كوكيز عشان يفرق بين الزاير الجديد واللي راجع. خريطتك واسمك ما يوصلوا له.",
      privacy4:
        "الشركات اللي تستضيف الموقع وتوصله، Hostinger وCloudflare، تحتفظ بسجلات الاتصال المعتادة، وفيها عناوين IP.",
      privacy5:
        "آخر تحديث 31 ديسمبر 2026. ولو شي ما واضح، طرش لي على العنوان اللي فوق.",
      share: "طرش خريطتي",
      shareThis: "طرش ذي الخريطة",
      imprint: "الحدود: وزارة الداخلية والمركز الوطني للإحصاء والمعلومات",
      allMarked: "تلونت كل ولايات {gov}.",
      allCleared: "انمسحت ولايات {gov}.",
      save: "نزل الصورة",
      shareText: "سرت {n} من ولايات عمان الـ63. وانت كم ولاية سرت؟",
      copied: "انتسخ الرابط. لصقه وين ما تبا وطرشه.",
      copyFailed: "ما قدرنا ننسخ الرابط. هذا هو:",
      linkLabel: "رابط خريطتك",
      saved: "تنزلت الصورة باسم {file}.",
      formatsTitle: "أي مقاس تبا؟",
      fmtPost: "منشور",
      fmtPostFor: "إنستغرام، لينكدإن، محادثات واتساب",
      fmtStory: "ستوري",
      fmtStoryFor: "حالة واتساب، ستوري إنستغرام",
      saveFailed: "ما قدرنا نسوي الصورة في ذا المتصفح.",
      viewingNamed: "ذي خريطة {name}.",
      viewingAnon: "ذي خريطة حد طرشها لك.",
      makeOwn: "أسوي خريطتي",
      locked: "ذي خريطة حد ثاني. سو خريطتك عشان تلونها.",
      visited: "سرتها",
      notVisited: "ما سرتها بعد",
      zoomIn: "كبر",
      zoomOut: "صغر",
      zoomHome: "شوف عمان كلها",
      seaOman: "بحر عمان",
      seaArab: "بحر العرب",
      km: "كم",
      posterMine: "خريطتي لعمان",
      posterNamed: "خريطة {name} لعمان",
      posterLine: "{g} من 11 محافظة",
      posterAt: "سو خريطتك في",
      posterCredit1: "الحدود: وزارة الداخلية والمركز الوطني للإحصاء والمعلومات، سلطنة عمان،",
      posterCredit2: "عبر geoBoundaries. مبسطة.",
    },
  };

  // Arabic pages show Arabic numerals (٠١٢٣٤٥٦٧٨٩), by the owner's choice.
  const digits = (x) => (state.lang === "ar" ? String(x).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(x));
  const t = (key, vars) => {
    let s = digits(WORDS[state.lang][key]);
    // only counts are converted: a typed name or a file name keeps its own digits
    if (vars) for (const k in vars) s = s.replace("{" + k + "}", () => (typeof vars[k] === "number" ? digits(vars[k]) : vars[k]));
    return s;
  };
  const nameOf = (item, lang = state.lang) => item[lang];

  // ------------------------------------------------------------------ state

  const STORE = "my-oman.v1";
  const state = { lang: "en", names: true, who: "", mine: new Set(), shared: null };
  const active = () => (state.shared ? state.shared.set : state.mine);

  function load() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORE));
    } catch (e) {
      saved = null;
    }
    if (saved && typeof saved === "object") {
      if (saved.lang === "ar" || saved.lang === "en") state.lang = saved.lang;
      state.names = saved.names !== false;
      if (typeof saved.who === "string") state.who = saved.who.slice(0, 24);
      if (Array.isArray(saved.v)) saved.v.forEach((id) => wilById.has(id) && state.mine.add(id));
    } else if ((navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]).some((l) => String(l).toLowerCase().startsWith("ar"))) {
      // First visit: Arabic for anyone whose device lists Arabic among its languages, English otherwise.
      // The visitor's whereabouts are never looked at.
      state.lang = "ar";
    }
    // ?lang=ar or ?lang=en in the address opens the page in that language
    const asked = new URLSearchParams(location.search).get("lang");
    if (asked === "ar" || asked === "en") state.lang = asked;
  }
  function save() {
    try {
      localStorage.setItem(
        STORE,
        JSON.stringify({ lang: state.lang, names: state.names, who: state.who, v: [...state.mine] })
      );
    } catch (e) {
      /* private mode or storage full: the map still works for this visit */
    }
  }

  // A shared map travels in the link: 63 bits, one per wilayat in id order, as base64url.
  function encode(set) {
    const bytes = new Uint8Array(8);
    WIL.forEach((w, i) => {
      if (set.has(w.id)) bytes[i >> 3] |= 1 << (i & 7);
    });
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decode(str) {
    try {
      const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
      const set = new Set();
      WIL.forEach((w, i) => {
        if (bin.charCodeAt(i >> 3) & (1 << (i & 7))) set.add(w.id);
      });
      return set;
    } catch (e) {
      return null;
    }
  }
  function readHash() {
    const m = /[#&]m=([A-Za-z0-9_-]{1,12})/.exec(location.hash);
    if (!m) return null;
    const set = decode(m[1]);
    if (!set) return null;
    const n = /[#&]n=([^&]*)/.exec(location.hash);
    let who = "";
    try {
      who = n ? decodeURIComponent(n[1]).slice(0, 24) : "";
    } catch (e) {
      who = "";
    }
    return { set, who };
  }
  function shareUrl() {
    const who = state.shared ? state.shared.who : state.who;
    return (
      location.href.split("#")[0] + "#m=" + encode(active()) + (who ? "&n=" + encodeURIComponent(who) : "")
    );
  }

  const LEVEL_AT = [1, 10, 25, 45, TOTAL]; // wilayats needed for each rank
  function levelIndex(n) {
    let i = -1;
    while (i + 1 < LEVEL_AT.length && n >= LEVEL_AT[i + 1]) i++;
    return i;
  }
  const govCount = (g, set = active()) => WIL.reduce((a, w) => a + (w.g === g.id && set.has(w.id) ? 1 : 0), 0);

  // ------------------------------------------------------------------ the sheet

  const P = D.proj;
  const lonX = (lon) => ((P.R * lon * Math.PI) / 180 - P.x0) * P.k;
  const latY = (lat) => (P.y0 - P.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))) * P.k;
  const KM_PER_UNIT = (Math.cos((21.5 * Math.PI) / 180) / P.k) / 1000;

  // Governorates too small or too thin to hold their own name carry it beside them, in the sea or
  // on neighbouring land, tied back with a leader line. "side" is the side the text runs to.
  const CALLOUT = {
    1: { at: [866, 352], side: "start", tip: [856, 404] },
    // Musandam's name sits west of it; when that side is taken (the legend, on a saved story) it moves east
    3: { at: [514, 54], side: "end", tip: [540, 59], alt: { at: [588, 66], side: "start", tip: [558, 64] } },
    4: { at: [452, 296], side: "end", tip: [485, 301] },
    6: { at: [640, 226], side: "mid", tip: [580, 263] },
    7: { at: [722, 270], side: "start", tip: [717, 370] },
    8: { at: [1012, 690], side: "start", tip: [944, 662], besideOnly: true }, // centred, it would cover land
  };
  const CALLOUT_ORDER = [1, 3, 4, 8, 6, 7];
  // Ad Dakhliyah's widest part is south of its computed centre; "room" is how wide the shape is there.
  Object.assign(govById.get(5), { x: 682, y: 680, room: 176 });
  Object.assign(govById.get(10), { x: 523, room: 214 });
  // A sea name is centred on its point, or (from: "left") starts there so it can never run back onto land.
  const SEA = {
    seaOman: { at: [915, 205] },
    seaArab: { at: [778, latY(19.55)], from: "left" },
  };

  const svg = $("#map");
  const wrap = $("#mapwrap");
  const defs = svgEl("defs", {}, svg);
  const paths = new Map(); // wilayat id -> its path elements
  const labels = { wil: new Map(), gov: new Map(), out: new Map() };
  const hl = [];
  let seaTexts = [];

  function buildMap() {
    svgEl("path", { id: "landPath", class: "land", d: D.land }, svg);

    let grat = "";
    for (let lon = 40; lon <= 72; lon += 2) grat += `M${lonX(lon).toFixed(1)} -2600V4000`;
    for (let lat = 6; lat <= 36; lat += 2) grat += `M-3200 ${latY(lat).toFixed(1)}H4200`;
    svgEl("path", { class: "graticule", d: grat }, svg);

    seaTexts = Object.keys(SEA).map((key) => {
      const [x, y] = SEA[key].at;
      const n = svgEl("text", { class: "sea-name", x: x.toFixed(1), y: y.toFixed(1) }, svg);
      n.dataset.key = key;
      return n;
    });

    const main = svgEl("g", {}, svg);
    for (const w of WIL) {
      const p = svgEl("path", { class: `w g${w.g}`, d: w.d }, main);
      p.dataset.id = w.id;
      paths.set(w.id, [p]);
    }
    svgEl("path", { id: "borderPath", class: "borders", d: D.borders }, svg);
    hl.push(svgEl("path", { class: "hl", d: "" }, svg));

    const lg = svgEl("g", {}, svg);
    for (const g of GOV) {
      labels.gov.set(g.id, svgEl("text", { class: "lbl lbl-g", x: g.x, y: g.y }, lg));
      const c = CALLOUT[g.id];
      if (!c) continue;
      const line = svgEl("line", { class: "leader", x1: c.at[0], y1: c.at[1], x2: c.tip[0], y2: c.tip[1] }, lg);
      labels.out.set(g.id, { line, text: svgEl("text", { class: "lbl lbl-g", x: c.at[0], y: c.at[1] }, lg) });
    }
    for (const w of WIL) {
      labels.wil.set(w.id, svgEl("text", { class: "lbl lbl-w", x: w.x, y: w.y, dy: "0.35em" }, lg));
    }
  }

  // Long governorate names break onto two lines so they fit inside their shape.
  function govLines(name) {
    if (name.length <= 13 || !name.includes(" ")) return [name];
    const cut = name.lastIndexOf(" ");
    return [name.slice(0, cut), name.slice(cut + 1)];
  }
  const estWidth = (text, perChar) => Math.max(...text.map((l) => l.length)) * perChar;

  // A name can be set on one line or, when that is too wide for its shape, broken over two.
  function govForms(name) {
    const first = govLines(name);
    if (first.length > 1 || !name.includes(" ") || name.length < 9) return [first];
    const cut = name.lastIndexOf(" ");
    return [first, [name.slice(0, cut), name.slice(cut + 1)]];
  }
  function setLines(node, lines, x, dxEm) {
    node.textContent = "";
    lines.forEach((line, i) => {
      const dy = i === 0 ? (0.35 - ((lines.length - 1) * 1.02) / 2).toFixed(2) + "em" : "1.02em";
      svgEl("tspan", { x, dx: dxEm + "em", dy }, node).textContent = line;
    });
  }
  function writeMapText() {
    const rtl = state.lang === "ar";
    for (const n of seaTexts) {
      n.textContent = t(n.dataset.key);
      // text-anchor follows the writing direction: the left-hand end is "start" in English, "end" in Arabic
      n.style.textAnchor = SEA[n.dataset.key].from === "left" ? (rtl ? "end" : "start") : "middle";
    }
    for (const g of GOV) {
      g.forms = govForms(nameOf(g));
      g.shown = { in: -1, out: "" }; // what is drawn now; reset so the next layout redraws it
    }
    for (const w of WIL) {
      const name = nameOf(w);
      labels.wil.get(w.id).textContent = name;
      w.est = name.length * (rtl ? 7.8 : 6.5);
    }
  }

  // ------------------------------------------------------------------ view (pan and zoom)

  const WORLD = { x0: -90, y0: -90, x1: D.w + 90, y1: D.h + 90 };
  const MAX_SCALE = 16; // screen pixels per sheet unit
  const LABEL_TIER = 1.25; // above this scale the wilayat names replace the governorate names
  const view = { x: 0, y: 0, w: D.w, h: D.h, scale: 1 };
  let cw = 0;
  let ch = 0;
  let home = null;
  let atHome = true;
  let frame = 0;
  let tween = 0;

  function measure() {
    const r = wrap.getBoundingClientRect();
    cw = Math.max(r.width, 50);
    ch = Math.max(r.height, 50);
    const pad = cw < 600 ? 12 : 34;
    const foot = 22; // the credit line along the bottom edge
    const s = Math.min((cw - pad * 2) / D.w, (ch - pad * 2 - foot) / D.h);
    home = { cx: D.w / 2, cy: D.h / 2 + foot / (2 * s), scale: s };
    const tally = $("#tally");
    if (getComputedStyle(tally).position === "absolute") {
      const tr = tally.getBoundingClientRect();
      cover = { right: tr.right - r.left + 6, bottom: tr.bottom - r.top + 6 };
    } else cover = null;
    const zr = $(".zoom").getBoundingClientRect();
    zoomBox = [zr.left - r.left - 6, zr.top - r.top - 6, zr.right - r.left + 6, zr.bottom - r.top + 6];
  }
  let zoomBox = [0, 0, 0, 0];
  let cover = null; // the part of the map's top-left corner hidden by the legend box
  function setView(cx, cy, scale) {
    scale = Math.min(MAX_SCALE, Math.max(home.scale, scale));
    const w = cw / scale;
    const h = ch / scale;
    let x = cx - w / 2;
    let y = cy - h / 2;
    const ww = WORLD.x1 - WORLD.x0;
    const wh = WORLD.y1 - WORLD.y0;
    x = w >= ww ? WORLD.x0 + (ww - w) / 2 : Math.min(Math.max(x, WORLD.x0), WORLD.x1 - w);
    y = h >= wh ? WORLD.y0 + (wh - h) / 2 : Math.min(Math.max(y, WORLD.y0), WORLD.y1 - h);
    Object.assign(view, { x, y, w, h, scale });
    atHome = scale <= home.scale * 1.02;
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        paintView();
      });
    labelsDirty = true;
  }
  let labelsDirty = true;

  function paintView() {
    svg.setAttribute("viewBox", `${view.x.toFixed(2)} ${view.y.toFixed(2)} ${view.w.toFixed(2)} ${view.h.toFixed(2)}`);
    svg.style.setProperty("--u", (1 / view.scale).toFixed(5));
    svg.classList.toggle("zoomed", !atHome);
    $("#zoomOut").disabled = atHome;
    $("#zoomHome").disabled = atHome;
    $("#zoomIn").disabled = view.scale >= MAX_SCALE - 1e-6;
    if (labelsDirty) {
      labelsDirty = false;
      updateLabels();
    }
    updateFurniture();
  }

  const overlaps = (b, list) => list.some((p) => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]);

  // Decides which governorate names to draw and where: inside the shape when it is big enough,
  // else as a callout beside it, and never on top of another name or a piece of map furniture.
  // Everything is measured in output pixels, so the screen and the saved image share it.
  function layoutGovLabels(o) {
    const placed = o.obstacles.slice();
    const out = new Map();
    const bb = o.bounds;
    const fits = (b) => b[0] >= bb[0] && b[1] >= bb[1] && b[2] <= bb[2] && b[3] <= bb[3] && !overlaps(b, placed);
    for (const g of GOV.slice().sort((p, q) => q.side - p.side)) {
      if (CALLOUT[g.id]) continue; // small or thin: its name always goes beside it, never across its borders
      const [cx, cy] = o.toPx(g.x, g.y);
      for (let form = 0; form < g.forms.length; form++) {
        const w = o.widthOf(g.forms[form]);
        if (g.side * o.s * o.slack < w) continue;
        if (g.room && g.room * o.s < w) continue;
        const h = g.forms[form].length * o.lineHeight;
        const box = [cx - w / 2 - 4, cy - h / 2 - 2, cx + w / 2 + 4, cy + h / 2 + 2];
        if (!fits(box)) continue;
        placed.push(box);
        out.set(g.id, { mode: "in", form });
        break;
      }
    }
    for (const id of CALLOUT_ORDER) {
      const g = govById.get(id);
      const first = CALLOUT[id];
      const w = o.widthOf(g.forms[0]);
      const h = g.forms[0].length * o.lineHeight;
      // beside the end of the leader line (on either candidate spot), or failing that centred above it
      let pick = null;
      for (const geo of first.alt ? [first, first.alt] : [first]) {
        if (geo.side === "mid") continue;
        const [ax, ay] = o.toPx(geo.at[0], geo.at[1]);
        const box = geo.side === "start" ? [ax + 2, ay - h / 2 - 2, ax + w + 12, ay + h / 2 + 2] : [ax - w - 12, ay - h / 2 - 2, ax - 2, ay + h / 2 + 2];
        if (fits(box)) {
          pick = { mode: "out", geo, box };
          break;
        }
      }
      if (!pick && !first.besideOnly) {
        const [ax, ay] = o.toPx(first.at[0], first.at[1]);
        const box = [ax - w / 2 - 4, ay - h - 7, ax + w / 2 + 4, ay - 2];
        if (fits(box)) pick = { mode: "mid", geo: first, box };
      }
      if (!pick) continue;
      placed.push(pick.box);
      out.set(id, { mode: pick.mode, form: 0, geo: pick.geo });
    }
    return out;
  }

  // Greedy placement for wilayat names: biggest first, each shown only if it is clear of the rest.
  function placeNames(items, obstacles) {
    const placed = obstacles.slice();
    for (const it of items.sort((p, q) => q.size - p.size)) {
      const box = [it.x - it.w / 2 - 2, it.y - 8, it.x + it.w / 2 + 2, it.y + 8];
      const ok = it.size >= it.w * 0.45 && !overlaps(box, placed);
      it.node.style.display = ok ? "" : "none";
      if (ok) placed.push(box);
    }
  }

  function updateLabels() {
    const s = view.scale;
    const rtl = state.lang === "ar";
    const wilTier = s >= LABEL_TIER;
    const toPx = (x, y) => [(x - view.x) * s, (y - view.y) * s];
    const seaBoxes = seaTexts.map((n) => {
      const sea = SEA[n.dataset.key];
      const [x, y] = toPx(sea.at[0], sea.at[1]);
      const w = n.textContent.length * (rtl ? 6.8 : wide.matches ? 8.6 : 7);
      const x0 = sea.from === "left" ? x : x - w / 2;
      return [x0, y - 14, x0 + w, y + 6];
    });
    const furniture = [zoomBox];
    if (cover) furniture.push([0, 0, cover.right, cover.bottom]);

    const gov =
      state.names && !wilTier
        ? layoutGovLabels({
            s,
            toPx,
            widthOf: (lines) => estWidth(lines, rtl ? 6.6 : roomy.matches ? 7.6 : 7.1),
            lineHeight: 15,
            slack: rtl ? 0.79 : 1, // Arabic names are short and tall: ask for more room around them
            obstacles: furniture.concat(seaBoxes),
            bounds: [6, 6, cw - 6, ch - 26],
          })
        : new Map();
    for (const g of GOV) {
      const plan = gov.get(g.id);
      const inside = labels.gov.get(g.id);
      const showIn = !!plan && plan.mode === "in";
      inside.style.display = showIn ? "" : "none";
      if (showIn && g.shown.in !== plan.form) {
        g.shown.in = plan.form;
        setLines(inside, g.forms[plan.form], g.x, 0);
      }
      const out = labels.out.get(g.id);
      if (!out) continue;
      const showOut = !!plan && plan.mode !== "in";
      out.text.style.display = out.line.style.display = showOut ? "" : "none";
      if (!showOut) continue;
      const c = plan.geo;
      const mid = plan.mode === "mid";
      const drawn = plan.mode + (c === CALLOUT[g.id] ? "" : "+alt");
      if (g.shown.out !== drawn) {
        g.shown.out = drawn;
        const toRight = c.side === "start";
        const ends = { x1: c.at[0], y1: c.at[1], x2: c.tip[0], y2: c.tip[1] };
        for (const k in ends) out.line.setAttribute(k, ends[k]);
        // text-anchor follows the writing direction, so "start" is the right-hand end in Arabic
        out.text.style.textAnchor = mid ? "middle" : toRight !== rtl ? "start" : "end";
        setLines(out.text, g.forms[0], c.at[0], mid ? 0 : toRight ? 0.45 : -0.45);
      }
      const lift = mid ? ((g.forms[0].length * 15) / 2 + 5) / s : 0;
      out.text.setAttribute("y", (c.at[1] - lift).toFixed(1));
    }

    const main = [];
    for (const w of WIL) {
      const node = labels.wil.get(w.id);
      if (state.names && wilTier) {
        const [x, y] = toPx(w.x, w.y);
        main.push({ node, x, y, w: w.est, size: w.s * s });
      } else node.style.display = "none";
    }
    placeNames(main, []);
  }

  const gratBox = $("#grat");
  const gratSpans = [];
  function buildFurniture() {
    for (let lon = 40; lon <= 72; lon += 2) gratSpans.push({ lon, node: htmlEl("span", "", gratBox, lon + "°E") });
    for (let lat = 6; lat <= 36; lat += 2) gratSpans.push({ lat, node: htmlEl("span", "", gratBox, lat + "°N") });
  }
  function updateFurniture() {
    for (const g of gratSpans) {
      let show;
      if (g.lon != null) {
        const x = (lonX(g.lon) - view.x) * view.scale;
        show = x > (cover ? cover.right : 24) && x < cw - 40 && (x + 34 < zoomBox[0] || zoomBox[1] > 20);
        if (show) g.node.style.transform = `translate(${(x + 4).toFixed(1)}px, 5px)`;
      } else {
        const y = (latY(g.lat) - view.y) * view.scale;
        show = y > (cover ? cover.bottom + 16 : 34) && y < ch - 62;
        if (show) g.node.style.transform = `translate(5px, ${(y - 15).toFixed(1)}px)`;
      }
      g.node.style.display = show ? "" : "none";
    }
    if (gratBox.dataset.lang !== state.lang) {
      // Arabic shows bare degrees: the edge a label sits on already says which kind it is
      gratBox.dataset.lang = state.lang;
      for (const g of gratSpans)
        g.node.textContent = digits(g.lon != null ? g.lon : g.lat) + "°" + (state.lang === "ar" ? "" : g.lon != null ? "E" : "N");
    }
    const kmPerPx = KM_PER_UNIT / view.scale;
    const nice = [1, 2, 5, 10, 20, 50, 100, 200, 500].filter((n) => n / kmPerPx <= 120).pop() || 1;
    const bar = $("#scale");
    bar.firstElementChild.dir = state.lang === "ar" ? "rtl" : "ltr";
    bar.firstElementChild.textContent = `${digits(nice)} ${t("km")}`;
    bar.lastElementChild.style.width = (nice / kmPerPx).toFixed(1) + "px";
  }

  function stopTween() {
    if (tween) cancelAnimationFrame(tween);
    tween = 0;
  }
  function flyTo(cx, cy, scale, ms = 380) {
    stopTween();
    scale = Math.min(MAX_SCALE, Math.max(home.scale, scale));
    if (reduceMotion.matches || ms <= 0) return setView(cx, cy, scale);
    const from = { cx: view.x + view.w / 2, cy: view.y + view.h / 2, scale: view.scale };
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - k, 4);
      setView(from.cx + (cx - from.cx) * e, from.cy + (cy - from.cy) * e, from.scale * Math.pow(scale / from.scale, e));
      tween = k < 1 ? requestAnimationFrame(step) : 0;
    };
    tween = requestAnimationFrame(step);
  }
  const goHome = (ms) => flyTo(home.cx, home.cy, home.scale, ms);
  function zoomAt(px, py, factor, animate) {
    const target = Math.min(MAX_SCALE, Math.max(home.scale, view.scale * factor));
    const sx = view.x + px / view.scale;
    const sy = view.y + py / view.scale;
    const cx = sx - (px - cw / 2) / target;
    const cy = sy - (py - ch / 2) / target;
    if (animate) flyTo(cx, cy, target, 220);
    else {
      stopTween();
      setView(cx, cy, target);
    }
  }
  function showGov(id) {
    const b = govById.get(id).b;
    const pad = cw < 600 ? 36 : 80;
    const s = Math.min((cw - pad * 2) / (b[2] - b[0]), (ch - pad * 2) / (b[3] - b[1]));
    flyTo((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(s, home.scale * 1.3), 520);
    const r = wrap.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight)
      wrap.scrollIntoView({ block: "center", behavior: reduceMotion.matches ? "auto" : "smooth" });
  }

  // ------------------------------------------------------------------ pointer input

  const pointers = new Map();
  let gesture = null;
  const local = (e) => {
    const r = wrap.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  svg.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    stopTween();
    hidePlate();
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 1) {
      gesture = { start: local(e), vx: view.x, vy: view.y, moved: false, target: e.target, type: e.pointerType };
    } else if (pointers.size === 2 && gesture) {
      gesture.moved = true;
      startPinch();
    }
  });

  function startPinch() {
    const [a, b] = [...pointers.values()];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    gesture.pinch = {
      dist: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
      scale: view.scale,
      sx: view.x + mid[0] / view.scale,
      sy: view.y + mid[1] / view.scale,
    };
    try {
      for (const id of pointers.keys()) svg.setPointerCapture(id);
    } catch (e) {
      /* a pointer that already ended cannot be captured */
    }
  }

  svg.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType === "mouse") hover(e);
      return;
    }
    pointers.set(e.pointerId, local(e));
    if (!gesture) return;
    if (pointers.size >= 2 && gesture.pinch) {
      const [a, b] = [...pointers.values()];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const p = gesture.pinch;
      const scale = Math.min(MAX_SCALE, Math.max(home.scale, (p.scale * Math.hypot(a[0] - b[0], a[1] - b[1])) / p.dist));
      setView(p.sx - (mid[0] - cw / 2) / scale, p.sy - (mid[1] - ch / 2) / scale, scale);
      return;
    }
    const [x, y] = pointers.get(e.pointerId);
    const dx = x - gesture.start[0];
    const dy = y - gesture.start[1];
    if (!gesture.moved && Math.hypot(dx, dy) > 6) {
      gesture.moved = true;
      // At the home view a one-finger drag belongs to the page, so it can scroll past the map.
      gesture.pan = !(gesture.type === "touch" && atHome);
      if (gesture.pan) {
        svg.classList.add("dragging");
        try {
          svg.setPointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
      }
    }
    if (gesture.moved && gesture.pan && !gesture.pinch)
      setView(gesture.vx + view.w / 2 - dx / view.scale, gesture.vy + view.h / 2 - dy / view.scale, view.scale);
  });

  function endPointer(e, cancelled) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (!gesture) return;
    if (pointers.size === 0) {
      svg.classList.remove("dragging");
      const g = gesture;
      gesture = null;
      if (!g.moved && !cancelled) tap(e, g);
    } else if (pointers.size === 1) {
      // one finger lifted after a pinch: carry on as a pan from where things are now
      const [rest] = [...pointers.values()];
      Object.assign(gesture, { start: rest, vx: view.x, vy: view.y, pinch: null, pan: true, moved: true });
    }
  }
  svg.addEventListener("pointerup", (e) => endPointer(e, false));
  svg.addEventListener("pointercancel", (e) => endPointer(e, true));
  svg.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !pointers.size) hidePlate();
  });

  wrap.addEventListener(
    "wheel",
    (e) => {
      // On a phone-sized layout the page scrolls; a pinch on a trackpad arrives with ctrlKey set.
      if (!wide.matches && !e.ctrlKey) return;
      e.preventDefault();
      const [px, py] = local(e);
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(px, py, Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0016)), false);
    },
    { passive: false }
  );

  $("#zoomIn").addEventListener("click", () => zoomAt(cw / 2, ch / 2, 1.7, true));
  $("#zoomOut").addEventListener("click", () => zoomAt(cw / 2, ch / 2, 1 / 1.7, true));
  $("#zoomHome").addEventListener("click", () => goHome());

  const idOf = (node) => {
    const p = node && node.closest ? node.closest("[data-id]") : null;
    return p ? Number(p.dataset.id) : 0;
  };

  // Small wilayats and thin islands are hard to hit: a near miss goes to the closest one.
  function nearest(sx, sy) {
    const reach = 16 / view.scale;
    let best = 0;
    let bestD = Infinity;
    for (const w of WIL) {
      if (sx < w.b[0] - reach || sx > w.b[2] + reach || sy < w.b[1] - reach || sy > w.b[3] + reach) continue;
      const d = Math.hypot(sx - w.x, sy - w.y);
      if (d < bestD) {
        bestD = d;
        best = w.id;
      }
    }
    return best;
  }

  function tap(e, g) {
    let id = idOf(g.target);
    let origin = null;
    if (id) {
      const ctm = g.target.getScreenCTM();
      if (ctm) {
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
        origin = [pt.x, pt.y];
      }
    } else {
      const [px, py] = local(e);
      id = nearest(view.x + px / view.scale, view.y + py / view.scale);
    }
    if (!id) return;
    toggle(id, origin);
    if (g.type !== "mouse") showPlate(id, null);
    else showPlate(id, local(e));
  }

  // ------------------------------------------------------------------ name plate and highlight

  const plate = $("#plate");
  let plateTimer = 0;
  let hovered = 0;

  function setHighlight(id) {
    const w = id ? wilById.get(id) : null;
    hl[0].setAttribute("d", w ? w.d : "");
  }
  function showPlate(id, at) {
    const w = wilById.get(id);
    const g = govById.get(w.g);
    const other = state.lang === "en" ? "ar" : "en";
    const on = active().has(id);
    $(".plate-name", plate).textContent = nameOf(w);
    const o = $(".plate-other", plate);
    o.textContent = nameOf(w, other);
    o.lang = other;
    o.dir = other === "ar" ? "rtl" : "ltr";
    const sw = $(".plate-meta i", plate);
    sw.style.background = `var(--${on ? "f" : "t"}${g.id})`;
    $(".plate-meta span", plate).textContent = `${nameOf(g)} · ${t(on ? "visited" : "notVisited")}`;
    clearTimeout(plateTimer);
    plate.classList.toggle("docked", !at);
    if (at) {
      const pw = plate.offsetWidth;
      const ph = plate.offsetHeight;
      let x = at[0] + 16;
      let y = at[1] + 18;
      if (x + pw > cw - 8) x = at[0] - pw - 12;
      if (y + ph > ch - 8) y = at[1] - ph - 12;
      plate.style.transform = `translate(${Math.max(8, x).toFixed(0)}px, ${Math.max(8, y).toFixed(0)}px)`;
    } else {
      plate.style.transform = "";
      plateTimer = setTimeout(hidePlate, 2600);
    }
    plate.classList.add("show");
  }
  function hidePlate() {
    clearTimeout(plateTimer);
    plate.classList.remove("show");
    hovered = 0;
    setHighlight(0);
  }
  function hover(e) {
    const id = idOf(e.target);
    if (!id) {
      if (hovered) hidePlate();
      return;
    }
    if (id !== hovered) {
      hovered = id;
      setHighlight(id);
    }
    showPlate(id, local(e));
  }

  // ------------------------------------------------------------------ colouring in

  const floods = new Map();
  let floodSeq = 0;

  function flood(id, origin) {
    const w = wilById.get(id);
    const [ox, oy] = origin || [w.x, w.y];
    const reach = Math.max(
      Math.hypot(ox - w.b[0], oy - w.b[1]),
      Math.hypot(ox - w.b[2], oy - w.b[1]),
      Math.hypot(ox - w.b[0], oy - w.b[3]),
      Math.hypot(ox - w.b[2], oy - w.b[3])
    );
    const clipId = "flood" + ++floodSeq;
    const clip = svgEl("clipPath", { id: clipId }, defs);
    const circle = svgEl("circle", { cx: ox.toFixed(1), cy: oy.toFixed(1), r: 0 }, clip);
    const clones = paths.get(id).map((p) => {
      p.classList.add("flooding");
      const c = svgEl("path", { class: `w flood g${w.g} on`, d: w.d, "clip-path": `url(#${clipId})` });
      p.after(c);
      return c;
    });
    const start = performance.now();
    const ms = 460;
    let raf = 0;
    const done = () => {
      cancelAnimationFrame(raf);
      // Hand over without the fill transition, or the shape would flash pale for a moment.
      for (const p of paths.get(id)) {
        p.style.transition = "none";
        p.classList.remove("flooding");
        void getComputedStyle(p).fill;
        p.style.transition = "";
      }
      clones.forEach((c) => c.remove());
      clip.remove();
      floods.delete(id);
    };
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      circle.setAttribute("r", (reach * (1 - Math.pow(1 - k, 3))).toFixed(1));
      if (k < 1) raf = requestAnimationFrame(step);
      else done();
    };
    floods.set(id, done);
    raf = requestAnimationFrame(step);
  }

  function paint(id, origin, animate) {
    const on = active().has(id);
    if (floods.has(id)) floods.get(id)();
    for (const p of paths.get(id)) p.classList.toggle("on", on);
    labels.wil.get(id).classList.toggle("on", on);
    const chip = chips.get(id);
    if (chip) chip.setAttribute("aria-pressed", on ? "true" : "false");
    if (on && animate && !reduceMotion.matches) flood(id, origin);
  }

  function locked() {
    toast(t("locked"), { label: t("makeOwn"), run: makeOwn });
  }
  function toggle(id, origin) {
    if (state.shared) return locked();
    if (state.mine.has(id)) state.mine.delete(id);
    else state.mine.add(id);
    save();
    paint(id, origin, true);
    updateStats();
  }
  function toggleGov(gid) {
    if (state.shared) return locked();
    const mine = WIL.filter((w) => w.g === gid);
    const fill = mine.some((w) => !state.mine.has(w.id));
    const before = new Set(state.mine);
    for (const w of mine) {
      if (state.mine.has(w.id) === fill) continue;
      if (fill) state.mine.add(w.id);
      else state.mine.delete(w.id);
      paint(w.id, null, true);
    }
    save();
    updateStats();
    toast(t(fill ? "allMarked" : "allCleared", { gov: nameOf(govById.get(gid)) }), {
      label: t("undo"),
      run: () => {
        state.mine = before;
        save();
        repaintAll();
      },
    });
  }
  function repaintAll() {
    for (const w of WIL) paint(w.id, null, false);
    updateStats();
  }

  // ------------------------------------------------------------------ counts, rail, list

  const chips = new Map();
  const groups = new Map();
  const railSegs = new Map();
  const CHECK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 6.5 4.6 9.5 10.5 2.5"/></svg>';

  function buildList() {
    const host = $("#govs");
    const rail = $("#rail");
    for (const g of GOV) {
      const sec = htmlEl("section", `gov g${g.id}`, host);
      const head = htmlEl("div", "gov-head", sec);
      const name = htmlEl("button", "gov-name", head);
      name.type = "button";
      htmlEl("i", "", name);
      const nameText = htmlEl("span", "", name);
      const count = htmlEl("span", "gov-count", head);
      const all = htmlEl("button", "gov-all", head);
      all.type = "button";
      name.addEventListener("click", () => showGov(g.id));
      all.addEventListener("click", () => toggleGov(g.id));
      const ul = htmlEl("ul", "chips", sec);
      const items = [];
      for (const w of WIL.filter((x) => x.g === g.id)) {
        const li = htmlEl("li", "", ul);
        const b = htmlEl("button", "chip", li);
        b.type = "button";
        b.innerHTML = CHECK;
        const label = htmlEl("span", "", b);
        b.addEventListener("click", () => toggle(w.id, null));
        b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && setHighlight(w.id));
        b.addEventListener("pointerleave", () => setHighlight(0));
        b.addEventListener("focus", () => setHighlight(w.id));
        b.addEventListener("blur", () => setHighlight(0));
        chips.set(w.id, b);
        items.push({ w, li, label });
      }
      groups.set(g.id, { sec, nameText, name, count, all, items });

      const seg = htmlEl("button", `g${g.id}`, rail);
      seg.type = "button";
      seg.style.flex = g.n;
      htmlEl("i", "", seg);
      seg.addEventListener("click", () => showGov(g.id));
      railSegs.set(g.id, seg);
    }
  }

  function updateStats() {
    const set = active();
    const n = set.size;
    let reached = 0;
    for (const g of GOV) {
      const v = govCount(g, set);
      if (v) reached++;
      const grp = groups.get(g.id);
      grp.count.textContent = digits(`${v}/${g.n}`);
      grp.all.setAttribute("aria-pressed", v === g.n ? "true" : "false");
      const seg = railSegs.get(g.id);
      seg.style.setProperty("--p", (v / g.n).toFixed(3));
      seg.setAttribute("aria-label", t("railLabel", { gov: nameOf(g), v, n: g.n }));
      seg.title = `${nameOf(g)} ${digits(`${v}/${g.n}`)}`;
    }
    $("#count").textContent = digits(n);
    $("#total").textContent = "/" + digits(TOTAL);
    $("#tallyA").textContent = t("tallyA");
    $("#tallyB").textContent = n ? t("tallyGov", { g: reached }) : "";
    // The rank row says what the rank is worth: how many more wilayats reach the next one.
    // Before the first wilayat it holds the hint, so the box keeps its height when the rank arrives.
    const lvl = levelIndex(n);
    const names = WORDS[state.lang].levels;
    const chip = $("#level");
    chip.hidden = lvl < 0;
    if (lvl >= 0) chip.textContent = names[lvl];
    const next =
      lvl < 0
        ? state.shared
          ? ""
          : t("tallyEmpty")
        : lvl === names.length - 1
          ? t("rankTop")
          : t("rankNext", { n: LEVEL_AT[lvl + 1] - n, next: names[lvl + 1] });
    $("#rankNext").textContent = next;
    $("#rank").hidden = !next;
    $("#mapDesc").textContent = t("mapDesc", { n });
    $("#clear").disabled = !!state.shared || state.mine.size === 0;
    return reached;
  }

  // Search folds case, Arabic letter variants and the leading "Al " so people find what they type.
  const fold = (s) =>
    s
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/['’`-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  function filterList() {
    const raw = $("#find").value.trim();
    const q = fold(raw);
    let any = false;
    for (const g of GOV) {
      const grp = groups.get(g.id);
      const govHit = q && (fold(g.en).includes(q) || fold(g.ar).includes(q));
      let shown = 0;
      for (const it of grp.items) {
        const hit = !q || govHit || fold(it.w.en).includes(q) || fold(it.w.ar).includes(q);
        it.li.hidden = !hit;
        if (hit) shown++;
      }
      grp.sec.hidden = shown === 0;
      if (shown) any = true;
    }
    const none = $("#none");
    none.hidden = any;
    if (!any) none.textContent = t("none", { q: raw });
  }

  // ------------------------------------------------------------------ language

  function applyLanguage() {
    const root = document.documentElement;
    root.lang = state.lang === "ar" ? "ar-OM" : "en";
    root.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t("docTitle");
    // search engines read the Arabic page at ?lang=ar; its description and canonical address follow the language
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = t("metaDesc");
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = canon.href.split("?")[0] + (new URLSearchParams(location.search).get("lang") === "ar" ? "?lang=ar" : "");
    document.querySelectorAll("[data-t]").forEach((n) => (n.textContent = t(n.dataset.t)));
    document.querySelectorAll("[data-t-ph]").forEach((n) => (n.placeholder = t(n.dataset.tPh)));
    document.querySelectorAll("[data-t-label]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.tLabel)));
    const lang = $("#lang");
    lang.textContent = t("otherLang");
    lang.lang = state.lang === "en" ? "ar" : "en";
    for (const g of GOV) {
      const grp = groups.get(g.id);
      grp.nameText.textContent = nameOf(g);
      grp.name.setAttribute("aria-label", t("showGov", { gov: nameOf(g) }));
      grp.all.textContent = t("all");
      grp.all.setAttribute("aria-label", t("allLabel", { gov: nameOf(g) }));
      for (const it of grp.items) it.label.textContent = nameOf(it.w);
    }
    writeMapText();
    hidePlate();
    labelsDirty = true;
    updateStats();
    updateViewing();
    filterList();
    if (home) paintView();
  }

  // ------------------------------------------------------------------ shared maps

  function updateViewing() {
    const box = $("#viewing");
    box.hidden = !state.shared;
    if (state.shared)
      $("#viewingText").textContent = state.shared.who
        ? t("viewingNamed", { name: "\u2068" + state.shared.who + "\u2069" })
        : t("viewingAnon");
    $("#who").disabled = !!state.shared;
    $("#share").textContent = t(state.shared ? "shareThis" : "share");
    document.documentElement.style.setProperty("--banner-h", (state.shared ? box.offsetHeight : 0) + "px");
  }
  function makeOwn() {
    state.shared = null;
    history.replaceState(null, "", location.pathname + location.search);
    hideToast();
    updateViewing();
    repaintAll();
  }
  function adoptHash() {
    state.shared = readHash();
    updateViewing();
    repaintAll();
  }

  // ------------------------------------------------------------------ messages

  const toastBox = $("#toast");
  let toastTimer = 0;
  function toast(text, action, link) {
    $("#toastText").textContent = text;
    const act = $("#toastAct");
    act.hidden = !action;
    if (action) {
      act.textContent = action.label;
      act.onclick = () => {
        hideToast();
        action.run();
      };
    }
    const field = $("#toastLink");
    field.hidden = !link;
    if (link) field.value = link;
    toastBox.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, link ? 20000 : action ? 8000 : 4200);
    if (link) {
      field.focus();
      field.select();
    }
  }
  function hideToast() {
    clearTimeout(toastTimer);
    toastBox.classList.remove("show");
  }

  // ------------------------------------------------------------------ sharing

  async function share() {
    const url = shareUrl();
    const text = t("shareText", { n: active().size });
    if (navigator.share && coarse.matches) {
      try {
        await navigator.share({ title: t("title"), text, url });
        track("share", { method: "share_sheet" });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      track("share", { method: "copy_link" });
      toast(t("copied"));
    } catch (e) {
      toast(t("copyFailed"), null, url);
    }
  }

  // ------------------------------------------------------------------ the image

  // Where people can make their own map. Set <meta name="site-address"> once the site has a domain;
  // until then it is read from the address the page is open at.
  function siteAddress() {
    const meta = document.querySelector('meta[name="site-address"]');
    const fixed = meta ? meta.content.trim() : "";
    if (fixed) return fixed;
    if (!location.host) return "";
    return (location.host + location.pathname)
      .replace(/index\.html$/, "")
      .replace(/\/$/, "")
      .replace(/^www\./, "");
  }

  // Both pictures share one composition: the map set to the right, the legend and key on the empty
  // land to its left. "frame" is the height the composition is laid out in and "top" where that frame
  // starts on the sheet. A story keeps everything between 250px and 1670px, clear of the bars that
  // story apps draw over the top and bottom, and uses the extra height for a larger map.
  const FORMATS = {
    post: { height: 1350, top: 0, frame: 1350, scale: 1200 / D.h, mapTop: 58, margin: 36, keyWidth: 432, label: 19, labelAr: 22, sea: 22, file: "my-oman.png" },
    story: { height: 1920, top: 214, frame: 1477, scale: 1, mapTop: 76, margin: 24, keyWidth: 412, label: 23, labelAr: 26, sea: 26, file: "my-oman-story.png" },
  };

  async function drawPoster(format) {
    const W = 1080;
    const H = format.frame;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = format.height;
    const c = canvas.getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const v = (name) => css.getPropertyValue(name).trim();
    const rtl = state.lang === "ar";
    const set = active();
    const who = state.shared ? state.shared.who : state.who;
    const title = who ? t("posterNamed", { name: who }) : t("posterMine");
    const serif = (w, px) => `${w} ${px}px "Markazi Text", serif`;
    const sans = (w, px) => `${w} ${px}px "Noto Sans", "Noto Sans Arabic", sans-serif`;
    const sample = title + t("tallyA") + "0123456789٠١٢٣٤٥٦٧٨٩";
    try {
      await Promise.all([
        document.fonts.load(serif(700, 60), sample),
        document.fonts.load(sans(400, 20), sample),
        document.fonts.load(sans(600, 20), sample),
      ]);
    } catch (e) {
      /* fall back to whatever is loaded */
    }
    const ink = v("--ink");
    const paper = v("--paper");

    c.fillStyle = v("--sea");
    c.fillRect(0, 0, W, format.height);
    c.translate(0, format.top);

    // --- map, right-aligned so the empty land on the left can hold the legend
    const s = format.scale;
    const ox = W - format.margin - D.w * s;
    const oy = format.mapTop;
    const landPath = new Path2D(D.land);
    const borderPath = new Path2D(D.borders);
    const wilPaths = WIL.map((w) => ({ w, p: new Path2D(w.d) }));
    const drawLand = (scale) => {
      c.fillStyle = v("--land");
      c.fill(landPath);
      c.strokeStyle = v("--coast");
      c.lineWidth = 1 / scale;
      c.stroke(landPath);
    };
    const drawLayer = (scale, list) => {
      for (const { w, p } of list) {
        c.fillStyle = v(`--${set.has(w.id) ? "f" : "t"}${w.g}`);
        c.fill(p);
      }
      c.strokeStyle = ink;
      c.lineJoin = "round";
      c.globalAlpha = 0.75;
      c.lineWidth = 0.9 / scale;
      for (const { p } of list) c.stroke(p);
      c.globalAlpha = 1;
      c.lineWidth = 2.2 / scale;
      c.stroke(borderPath);
    };
    const label = (text, x, y, font, fill = ink) => {
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineJoin = "round";
      c.strokeStyle = "rgba(253,253,251,.85)";
      c.lineWidth = 5;
      c.strokeText(text, x, y);
      c.fillStyle = fill;
      c.fillText(text, x, y);
    };
    const X = (x) => ox + x * s;
    const Y = (y) => oy + y * s;

    c.save();
    c.translate(ox, oy);
    c.scale(s, s);
    drawLand(s);
    c.strokeStyle = "rgba(255,255,255,.7)";
    c.lineWidth = 1 / s;
    c.beginPath();
    for (let lon = 40; lon <= 72; lon += 2) {
      c.moveTo(lonX(lon), -400);
      c.lineTo(lonX(lon), 2000);
    }
    for (let lat = 6; lat <= 36; lat += 2) {
      c.moveTo(-800, latY(lat));
      c.lineTo(1400, latY(lat));
    }
    c.stroke();
    drawLayer(s, wilPaths);
    c.restore();

    if ("letterSpacing" in c) c.letterSpacing = rtl ? "0px" : "3px";
    const seaBoxes = [];
    for (const key of Object.keys(SEA)) {
      const sea = SEA[key];
      c.font = serif(500, format.sea);
      const sw = c.measureText(t(key)).width;
      const sx = X(sea.at[0]) + (sea.from === "left" ? sw / 2 : 0);
      const sy = Y(sea.at[1]);
      label(t(key), sx, sy, serif(500, format.sea), v("--sea-ink"));
      seaBoxes.push([sx - sw / 2, sy - 14, sx + sw / 2, sy + 14]);
    }
    if ("letterSpacing" in c) c.letterSpacing = rtl ? "0px" : "1.5px";
    // names are set larger on a story, which is seen on a phone held at arm's length
    const govSize = rtl ? format.labelAr : format.label;
    const govLead = Math.round(govSize * 1.12);
    const govFont = serif(700, govSize);
    c.font = govFont;
    const cased = (line) => (rtl ? line : line.toUpperCase());
    const govWidth = (lines) => Math.max(...lines.map((l) => c.measureText(cased(l)).width));
    const govPlan = layoutGovLabels({
      s,
      toPx: (x, y) => [X(x), Y(y)],
      widthOf: govWidth,
      lineHeight: govLead + 2,
      slack: 1.1,
      obstacles: seaBoxes.concat([[20, 20, 484, 790]]), // the legend box and the governorate key
      bounds: [10, 10, W - 10, H - 70],
    });
    for (const g of GOV) {
      const plan = govPlan.get(g.id);
      if (!plan) continue;
      const lines = g.forms[plan.form].map(cased);
      const off = (i) => (i - (lines.length - 1) / 2) * govLead;
      if (plan.mode === "in") {
        lines.forEach((line, i) => label(line, X(g.x), Y(g.y) + off(i), govFont));
        continue;
      }
      const cl = plan.geo;
      c.strokeStyle = ink;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(X(cl.at[0]), Y(cl.at[1]));
      c.lineTo(X(cl.tip[0]), Y(cl.tip[1]));
      c.stroke();
      c.font = govFont;
      const half = govWidth(g.forms[0]) / 2 + 9;
      const lx = X(cl.at[0]) + (plan.mode === "mid" ? 0 : cl.side === "start" ? half : -half);
      const ly = Y(cl.at[1]) - (plan.mode === "mid" ? (lines.length * (govLead + 2)) / 2 + 7 : 0);
      lines.forEach((line, i) => label(line, lx, ly + off(i), govFont));
    }
    if ("letterSpacing" in c) c.letterSpacing = "0px";
    // --- legend box
    c.direction = rtl ? "rtl" : "ltr";
    const bx = 36;
    const by = 36;
    const bw = 432;
    const pad = 24;
    const edge = rtl ? bx + bw - pad : bx + pad;
    c.textAlign = rtl ? "right" : "left";
    let titleSize = 78;
    do {
      c.font = serif(700, titleSize);
      titleSize -= 3;
    } while (c.measureText(title).width > bw - pad * 2 && titleSize > 34);
    const reached = GOV.filter((g) => govCount(g, set)).length;
    const lvl = levelIndex(set.size);
    const bh = 300;
    c.fillStyle = paper;
    c.fillRect(bx, by, bw, bh);
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(bx, by, bw, bh);
    c.fillStyle = ink;
    c.textBaseline = "alphabetic";
    c.fillText(title, edge, by + 84);
    c.fillRect(bx + pad, by + 110, bw - pad * 2, 2);
    c.font = serif(700, 124);
    const num = digits(set.size);
    const numW = c.measureText(num).width;
    c.font = serif(700, 56);
    const tot = "/" + digits(TOTAL);
    const totW = c.measureText(tot).width;
    // the count reads left to right in both languages
    c.direction = "ltr";
    c.textAlign = "left";
    const nx = rtl ? bx + bw - pad - numW - totW : bx + pad;
    c.font = serif(700, 124);
    c.fillStyle = ink;
    c.fillText(num, nx, by + 214);
    c.font = serif(700, 56);
    c.fillStyle = v("--ink-soft");
    c.fillText(tot, nx + numW + 2, by + 214);
    c.direction = rtl ? "rtl" : "ltr";
    c.textAlign = rtl ? "right" : "left";
    c.fillStyle = ink;
    c.font = sans(400, 23);
    c.fillText(t("tallyA"), edge, by + 252);
    c.fillText(t("posterLine", { g: reached }), edge, by + 282);
    if (lvl >= 0) {
      const text = WORDS[state.lang].levels[lvl];
      c.font = sans(600, 21);
      const tw = c.measureText(text).width + 30;
      const lx = rtl ? bx + pad : bx + bw - pad - tw;
      c.strokeStyle = v("--red");
      c.lineWidth = 2.5;
      c.beginPath();
      if (c.roundRect) c.roundRect(lx, by + 160, tw, 40, 20);
      else c.rect(lx, by + 160, tw, 40);
      c.stroke();
      c.fillStyle = v("--red");
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, lx + tw / 2, by + 181);
    }

    // --- governorate key
    const kw = format.keyWidth; // kept clear of Oman's western edge
    c.textBaseline = "middle";
    GOV.forEach((g, i) => {
      const y = by + bh + 40 + i * 37;
      const n = govCount(g, set);
      const sx = rtl ? bx + kw - 26 : bx;
      c.fillStyle = v(`--${n ? "f" : "t"}${g.id}`);
      c.fillRect(sx, y - 13, 26, 26);
      c.strokeStyle = ink;
      c.lineWidth = 1.5;
      c.strokeRect(sx, y - 13, 26, 26);
      c.fillStyle = ink;
      c.font = sans(n ? 600 : 400, 21);
      c.textAlign = rtl ? "right" : "left";
      c.direction = rtl ? "rtl" : "ltr";
      c.fillText(nameOf(g), rtl ? sx - 12 : sx + 38, y + 1);
      c.direction = "ltr";
      c.textAlign = rtl ? "left" : "right";
      c.fillStyle = v("--ink-soft");
      c.font = sans(400, 19);
      c.fillText(digits(`${n}/${g.n}`), rtl ? bx + 2 : bx + kw - 2, y + 1);
    });

    // --- where to make your own, under the key
    const address = siteAddress();
    if (address) {
      const ax = rtl ? bx + kw : bx;
      const ay = by + bh + 40 + GOV.length * 37 + 24;
      c.textAlign = rtl ? "right" : "left";
      c.textBaseline = "alphabetic";
      c.direction = rtl ? "rtl" : "ltr";
      c.fillStyle = ink;
      c.font = sans(400, 19);
      c.fillText(t("posterAt"), ax, ay);
      c.direction = "ltr"; // an address always reads left to right
      let size = 36;
      do {
        c.font = serif(700, size);
        size -= 2;
      } while (c.measureText(address).width > kw && size > 18);
      c.fillText(address, ax, ay + 38);
    }

    // --- credit
    c.direction = rtl ? "rtl" : "ltr";
    c.textAlign = rtl ? "right" : "left";
    c.textBaseline = "alphabetic";
    c.fillStyle = ink;
    c.font = sans(400, 17);
    const cx = rtl ? W - 36 : 36;
    c.fillText(t("posterCredit1"), cx, H - 46);
    c.fillText(t("posterCredit2"), cx, H - 22);
    return canvas;
  }

  const saveBtn = $("#save");
  const formatsBox = $("#formats");
  function openFormats(open) {
    formatsBox.hidden = !open;
    saveBtn.setAttribute("aria-expanded", String(open));
    if (open) formatsBox.querySelector("button").focus();
  }

  async function saveImage(key) {
    const format = FORMATS[key] || FORMATS.post;
    const btn = saveBtn;
    if (btn.getAttribute("aria-busy") === "true") return;
    btn.setAttribute("aria-busy", "true");
    try {
      const canvas = await drawPoster(format);
      track("save_image", { shape: key === "story" ? "story" : "post" });
      const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      if (!blob) throw new Error("no image");
      const file = new File([blob], format.file, { type: "image/png" });
      if (coarse.matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          // the picture travels with a line of text and the link to this map, so whoever gets it can open it
          const caption = t("shareText", { n: active().size }) + " " + shareUrl();
          await navigator.share({ files: [file], title: t("title"), text: caption });
          return;
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = format.file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t("saved", { file: "\u2068" + format.file + "\u2069" }));
    } catch (e) {
      toast(t("saveFailed"));
    } finally {
      btn.removeAttribute("aria-busy");
    }
  }

  // ------------------------------------------------------------------ start

  load();
  buildMap();
  buildFurniture();
  buildList();
  state.shared = readHash();
  $("#who").value = state.who;
  $("#names").checked = state.names;
  applyLanguage();
  for (const w of WIL) paint(w.id, null, false);
  measure();
  setView(home.cx, home.cy, home.scale);

  new ResizeObserver(() => {
    const keep = atHome ? null : [view.x + view.w / 2, view.y + view.h / 2, view.scale];
    if (state.shared) updateViewing();
    measure();
    if (keep) setView(keep[0], keep[1], keep[2]);
    else setView(home.cx, home.cy, home.scale);
    labelsDirty = true;
  }).observe(wrap);

  $("#lang").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "ar" : "en";
    save();
    applyLanguage();
  });
  $("#find").addEventListener("input", filterList);
  $("#who").addEventListener("input", (e) => {
    state.who = e.target.value.trim().slice(0, 24);
    save();
  });
  $("#names").addEventListener("change", (e) => {
    state.names = e.target.checked;
    save();
    labelsDirty = true;
    paintView();
  });
  $("#clear").addEventListener("click", () => {
    const before = new Set(state.mine);
    state.mine.clear();
    save();
    repaintAll();
    toast(t("cleared"), {
      label: t("undo"),
      run: () => {
        state.mine = before;
        save();
        repaintAll();
      },
    });
  });
  $("#aboutCount").hidden = !gaId;
  $("#makeOwn").addEventListener("click", makeOwn);
  $("#share").addEventListener("click", share);
  saveBtn.addEventListener("click", () => openFormats(formatsBox.hidden));
  formatsBox.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-format]");
    if (!pick) return;
    openFormats(false);
    saveBtn.focus();
    saveImage(pick.dataset.format);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || formatsBox.hidden) return;
    openFormats(false);
    saveBtn.focus();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!formatsBox.hidden && !e.target.closest(".savebox")) openFormats(false);
  });
  window.addEventListener("hashchange", adoptHash);
})();
