/* =====================================================================
   이글스 직관 다꾸 🦅 — app.js
   - 직관 기록: localStorage / 사진: IndexedDB (100% 기기 내 저장)
   - 팀·경기 정보: ./data/games.json (network-first + 캐시/내장 폴백)
   ===================================================================== */
(function () {
  'use strict';

  /* =========================================================
     1. 상수 & 메타데이터
     ========================================================= */

  var APP_VERSION = '2.0.0';
  var LS_ENTRIES = 'eagles-diary.entries.v1';
  var LS_GAMES = 'eagles-diary.games-cache.v1';
  var LS_SCHEDULE = 'eagles-diary.schedule-2027-cache.v1';
  var LS_STADIUMS = 'eagles-diary.stadiums-cache.v1';
  var LS_GOODS = 'eagles-diary.goods.v1';
  var LS_PREFS = 'eagles-diary.prefs.v1';
  var DB_NAME = 'eagles-diary-db';
  var DB_VERSION = 1;
  var PHOTO_STORE = 'photos';
  var PHOTO_MAX_WIDTH = 960;
  var PHOTO_JPEG_QUALITY = 0.78;

  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  var HANWHA = { name: '한화 이글스', short: '한화', color: '#FF6B2B', emoji: '🦅' };

  var TEAMS = [
    { name: 'LG 트윈스', short: 'LG', color: '#C30452', emoji: '🐯' },
    { name: '두산 베어스', short: '두산', color: '#232B5C', emoji: '🐻' },
    { name: 'SSG 랜더스', short: 'SSG', color: '#CE0E2D', emoji: '🚀' },
    { name: '롯데 자이언츠', short: '롯데', color: '#0B2B5B', emoji: '⚓' },
    { name: '삼성 라이온즈', short: '삼성', color: '#074CA1', emoji: '🦁' },
    { name: 'KIA 타이거즈', short: 'KIA', color: '#EA0029', emoji: '🐅' },
    { name: 'NC 다이노스', short: 'NC', color: '#2E5A8E', emoji: '🦕' },
    { name: 'KT 위즈', short: 'KT', color: '#1A1A1A', emoji: '🧙' },
    { name: '키움 히어로즈', short: '키움', color: '#7B1030', emoji: '🦸' }
  ];

  var STADIUMS = [
    { name: '대전 한화생명 볼파크', home: true, team: '한화 이글스' },
    { name: '잠실야구장', home: false, team: 'LG 트윈스 · 두산 베어스' },
    { name: '인천 SSG랜더스필드', home: false, team: 'SSG 랜더스' },
    { name: '사직야구장', home: false, team: '롯데 자이언츠' },
    { name: '대구 삼성라이온즈파크', home: false, team: '삼성 라이온즈' },
    { name: '광주-기아 챔피언스 필드', home: false, team: 'KIA 타이거즈' },
    { name: '창원 NC파크', home: false, team: 'NC 다이노스' },
    { name: '수원 KT위즈파크', home: false, team: 'KT 위즈' },
    { name: '고척스카이돔', home: false, team: '키움 히어로즈' },
    { name: '기타 구장', home: false, team: '' }
  ];

  var FOOD_TAGS = [
    '치킨', '핫도그', '피자', '떡볶이', '맥주', '컵라면',
    '김밥', '오징어', '츄러스', '아이스크림', '커피·음료', '편의점 간식'
  ];

  /* v2: 가계부 항목 · 메이트 · 유니폼 · 굿즈 */
  var EXPENSE_CATS = [
    { key: 'ticket', label: '티켓', emoji: '🎫' },
    { key: 'food', label: '먹거리', emoji: '🍗' },
    { key: 'transport', label: '교통·주차', emoji: '🚌' },
    { key: 'lodging', label: '숙박', emoji: '🏨' },
    { key: 'goods', label: '유니폼·굿즈', emoji: '👕' },
    { key: 'etc', label: '기타', emoji: '✨' }
  ];

  var MATE_PRESETS = ['혼관', '가족', '친구', '연인'];
  var UNIFORM_PRESETS = ['홈', '원정', '오렌지', '검정/어센틱', '스페셜', '사복'];
  var GOODS_CATS = ['유니폼', '응원용품', '인형·키링', '의류', '기타'];
  var GOODS_PHOTO_PREFIX = 'goods:';

  var RESULT_META = {
    '승': { cls: 'win', label: '승', short: '승' },
    '패': { cls: 'lose', label: '패', short: '패' },
    '무': { cls: 'draw', label: '무', short: '무' },
    '예정': { cls: 'plan', label: '예정', short: '예' }
  };

  var FORM_LABEL = { W: '승', L: '패', D: '무' };

  /* 수리 스티커팩 — assets/svg/ 의 손그림 수리 스티커 8종 */
  var SURI_BASE = './assets/svg/';
  var SURI_STICKERS = [
    { id: 'home', name: '기본 수리', file: 'suri-home.svg' },
    { id: 'win', name: '승리 요정', file: 'suri-win.svg' },
    { id: 'loss', name: '우천 수리', file: 'suri-loss.svg' },
    { id: 'chimaek', name: '치맥 수리', file: 'suri-chimaek.svg' },
    { id: 'bread', name: '식빵 수리', file: 'suri-bread.svg' },
    { id: 'catcher', name: '포수 수리', file: 'suri-catcher.svg' },
    { id: 'tiger', name: '백호 수리', file: 'suri-tiger.svg' },
    { id: 'cheerleader', name: '치어리더 수리', file: 'suri-cheerleader.svg' }
  ];

  function stickerById(id) {
    for (var i = 0; i < SURI_STICKERS.length; i++) {
      if (SURI_STICKERS[i].id === id) return SURI_STICKERS[i];
    }
    return null;
  }

  function stickerSrc(id) {
    var st = stickerById(id) || SURI_STICKERS[0];
    return SURI_BASE + st.file;
  }

  /* 결과에 맞는 기본 스티커: 승 → 승리 요정, 패 → 우천 수리, 그 외(무/예정) → 기본 수리 */
  function defaultStickerFor(result) {
    if (result === '승') return 'win';
    if (result === '패') return 'loss';
    return 'home';
  }

  function entryStickerId(entry) {
    if (entry && entry.sticker && stickerById(entry.sticker)) return entry.sticker;
    return defaultStickerFor(entryResult(entry));
  }

  /* 인터넷이 끊겼을 때도 첫 화면이 비지 않도록 넣어 둔 내장 샘플 데이터 */
  var FALLBACK_DATA = {
    schemaVersion: 1,
    updatedAt: null,
    source: 'fallback',
    isSample: true,
    season: 2026,
    seasonLabel: '2026 시즌 샘플',
    phase: 'offseason',
    phaseText: '비시즌',
    note: '기본 내장 샘플 데이터를 보여주고 있어요. 인터넷에 연결되면 data/games.json의 최신 정보를 불러와요.',
    standings: {
      rank: 3, team: '한화 이글스',
      wins: 78, draws: 5, losses: 61,
      winRate: 0.561, gamesBehind: 4.0,
      recent5: ['W', 'L', 'W', 'D', 'W'],
      streak: '1연승',
      table: []
    },
    featuredGame: {
      id: 'fallback-game',
      date: '2026-10-05',
      time: '18:30',
      opponent: '두산 베어스',
      stadium: '대전 한화생명 볼파크',
      homeAway: 'home',
      status: 'final',
      hanwhaScore: 6,
      oppScore: 4,
      result: '승',
      hanwhaPitcher: '류현진',
      oppPitcher: '곽빈',
      note: '샘플 데이터'
    },
    games: []
  };

  /* =========================================================
     2. 상태
     ========================================================= */

  var state = {
    tab: 'home',
    entries: [],
    photos: new Map(),          // photoId -> { id, entryId, dataUrl, createdAt }
    goods: [],                  // 굿즈 컬렉션 (v2)
    games: null,
    gamesSource: 'loading',     // network | cache | fallback | loading
    gamesAt: null,
    gamesLoading: false,
    schedule: null,             // 2027 정규시즌 일정 (data/schedule-2027.json)
    stadiums: null,             // 구장 가이드 (data/stadiums.json)
    stadiumsSource: 'loading',  // network | cache | loading
    stadiumSel: 'daejeon',
    djFloor: 'all',             // 대전 층·존 필터
    djZone: null,               // 지도에서 고른 존 (내 자리 핀)
    logMode: 'entries',         // 기록장: entries | goods
    prefs: { calView: 'calendar', lastBackupAt: null },
    calMonth: { y: 0, m: 0 },
    calSelected: null,
    calView: 'calendar',
    expandedTable: false,
    logFilter: '전체',
    logSort: 'newest',
    logQuery: '',
    editing: null,              // { mode, entryId, draft, photos:[], removedPhotoIds:[] }
    goodsEditing: null,         // { mode, id, draft, photo, removedPhotoId }
    detailId: null,
    lightbox: { photos: [], index: 0 },
    foodPool: FOOD_TAGS.slice(),
    imgCache: {},
    deferredInstall: null
  };

  /* =========================================================
     3. 작은 도우미 함수들
     ========================================================= */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function toDateStr(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseDateStr(s) {
    var p = String(s || '').split('-');
    return new Date(Number(p[0]) || 1970, (Number(p[1]) || 1) - 1, Number(p[2]) || 1);
  }

  function todayStr() { return toDateStr(new Date()); }

  function uid(prefix) {
    return (prefix || 'e') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function diffDays(fromStr, toStr) {
    var a = parseDateStr(fromStr);
    var b = parseDateStr(toStr);
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function fmtDateKorean(s) {
    var d = parseDateStr(s);
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEKDAYS[d.getDay()] + ')';
  }

  function fmtStamp(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function fmtRate(v) {
    if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '—';
    var n = Number(v);
    if (n > 1) return n.toFixed(1) + '%';
    return n.toFixed(3);
  }

  function fmtPct(v) {
    if (v === null || v === undefined || isNaN(Number(v))) return '—';
    return (Number(v) * 100).toFixed(1) + '%';
  }

  function fmtGb(v) {
    if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '—';
    return Number(v).toFixed(1);
  }

  function fmtWon(v) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return '0원';
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원';
  }

  function parseWonInput(v) {
    var s = String(v === null || v === undefined ? '' : v).replace(/[^0-9]/g, '');
    if (s === '') return 0;
    var n = Number(s);
    if (!isFinite(n) || n < 0) return 0;
    return Math.min(Math.floor(n), 999999999);
  }

  function normalizeExpenses(raw) {
    var src = (raw && typeof raw === 'object') ? raw : {};
    var out = {};
    EXPENSE_CATS.forEach(function (c) {
      var n = Number(src[c.key]);
      out[c.key] = (isFinite(n) && n > 0) ? Math.round(n) : 0;
    });
    return out;
  }

  function entryExpenseTotal(e) {
    if (!e || !e.expenses) return 0;
    var t = 0;
    EXPENSE_CATS.forEach(function (c) { t += Number(e.expenses[c.key]) || 0; });
    return t;
  }

  function normalizeGoods(raw) {
    var now = new Date().toISOString();
    var g = Object.assign({
      id: uid('g'),
      name: '',
      category: '기타',
      price: 0,
      purchaseDate: '',
      memo: '',
      photoId: '',
      createdAt: now,
      updatedAt: now
    }, raw || {});
    if (GOODS_CATS.indexOf(g.category) === -1) g.category = '기타';
    g.name = String(g.name || '').trim().slice(0, 40);
    var p = Number(g.price);
    g.price = (isFinite(p) && p > 0) ? Math.round(p) : 0;
    g.purchaseDate = /^\d{4}-\d{2}-\d{2}$/.test(String(g.purchaseDate || '')) ? String(g.purchaseDate) : '';
    g.memo = String(g.memo || '').trim().slice(0, 80);
    g.photoId = typeof g.photoId === 'string' ? g.photoId : '';
    return g;
  }

  function loadGoods() {
    try {
      var raw = localStorage.getItem(LS_GOODS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (err) {
      console.warn('goods load failed', err);
      return [];
    }
  }

  function saveGoods() {
    try {
      localStorage.setItem(LS_GOODS, JSON.stringify(state.goods));
      return true;
    } catch (err) {
      console.warn('goods save failed', err);
      toast('저장 공간이 부족해 굿즈를 저장하지 못했어요');
      return false;
    }
  }

  function teamMeta(name) {
    var i;
    for (i = 0; i < TEAMS.length; i++) {
      if (TEAMS[i].name === name) return TEAMS[i];
    }
    if (name) {
      for (var j = 0; j < TEAMS.length; j++) {
        if (String(name).indexOf(TEAMS[j].short) !== -1 || TEAMS[j].name.indexOf(name) !== -1) return TEAMS[j];
      }
    }
    return { name: name || '상대', short: name || '상대', color: '#8B6F5A', emoji: '⚾' };
  }

  function isHanwhaName(name) {
    return !!name && String(name).indexOf('한화') !== -1;
  }

  function formCode(code) {
    var c = String(code || '').toUpperCase();
    if (c === 'W' || code === '승') return 'W';
    if (c === 'L' || code === '패') return 'L';
    if (c === 'D' || code === '무') return 'D';
    return null;
  }

  /* =========================================================
     4. 기록(entry) 계산 & 저장
     ========================================================= */

  function toScoreOrNull(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'string') {
      v = v.trim();
      if (v === '') return null;
    }
    var n = Number(v);
    if (isNaN(n) || n < 0) return null;
    return Math.floor(n);
  }

  function parseScoreInput(v) {
    var s = String(v === null || v === undefined ? '' : v).replace(/[^0-9]/g, '');
    if (s === '') return null;
    return Number(s);
  }

  function resultFromScores(a, b) {
    if (a === null || a === undefined || b === null || b === undefined) return '예정';
    if (a > b) return '승';
    if (a < b) return '패';
    return '무';
  }

  function entryResult(entry) {
    if (!entry) return '예정';
    var a = toScoreOrNull(entry.hanwhaScore);
    var b = toScoreOrNull(entry.oppScore);
    return resultFromScores(a, b);
  }

  function resultCounts(entries) {
    var c = { '승': 0, '무': 0, '패': 0, '예정': 0 };
    (entries || []).forEach(function (e) {
      var r = entryResult(e);
      if (c[r] === undefined) c[r] = 0;
      c[r]++;
    });
    return c;
  }

  function normalizeEntry(raw) {
    var now = new Date().toISOString();
    var e = Object.assign({
      id: uid('e'),
      date: todayStr(),
      opponent: '',
      stadium: STADIUMS[0].name,
      homeAway: 'home',
      hanwhaPitcher: '',
      oppPitcher: '',
      seatZone: '',
      seatRow: '',
      seatNo: '',
      hanwhaScore: null,
      oppScore: null,
      foodTags: [],
      foodNote: '',
      mates: [],
      uniform: '',
      expenses: { ticket: 0, food: 0, transport: 0, lodging: 0, goods: 0, etc: 0 },
      memo: '',
      photoIds: [],
      createdAt: now,
      updatedAt: now
    }, raw || {});
    if (!Array.isArray(e.foodTags)) e.foodTags = [];
    if (!Array.isArray(e.photoIds)) e.photoIds = [];
    if (e.sticker === undefined || e.sticker === null) e.sticker = '';
    if (e.sticker && !stickerById(e.sticker)) e.sticker = '';
    e.hanwhaScore = toScoreOrNull(e.hanwhaScore);
    e.oppScore = toScoreOrNull(e.oppScore);
    e.homeAway = e.homeAway === 'away' ? 'away' : 'home';
    e.expenses = normalizeExpenses(e.expenses);
    var mateArr = Array.isArray(e.mates) ? e.mates : (e.mates ? [e.mates] : []);
    var seenMate = {};
    e.mates = [];
    mateArr.forEach(function (m) {
      var v = String(m === null || m === undefined ? '' : m).trim().slice(0, 16);
      if (v && !seenMate[v] && e.mates.length < 10) { seenMate[v] = true; e.mates.push(v); }
    });
    e.uniform = typeof e.uniform === 'string' ? e.uniform.trim().slice(0, 24) : '';
    return e;
  }

  function loadEntries() {
    try {
      var raw = localStorage.getItem(LS_ENTRIES);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (err) {
      console.warn('entries load failed', err);
      return [];
    }
  }

  function saveEntries() {
    try {
      localStorage.setItem(LS_ENTRIES, JSON.stringify(state.entries));
      return true;
    } catch (err) {
      console.warn('entries save failed', err);
      toast('저장 공간이 부족해 기록을 저장하지 못했어요');
      return false;
    }
  }

  function loadPrefs() {
    try {
      var p = JSON.parse(localStorage.getItem(LS_PREFS) || '{}');
      state.prefs = Object.assign({ calView: 'calendar', lastBackupAt: null }, p || {});
    } catch (err) {
      state.prefs = { calView: 'calendar', lastBackupAt: null };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(LS_PREFS, JSON.stringify(state.prefs)); } catch (err) { /* ignore */ }
  }

  function findEntry(id) {
    for (var i = 0; i < state.entries.length; i++) {
      if (state.entries[i].id === id) return state.entries[i];
    }
    return null;
  }

  function seatText(e) {
    var parts = [];
    if (e.seatZone) parts.push(e.seatZone);
    if (e.seatRow) parts.push(e.seatRow);
    if (e.seatNo) parts.push(e.seatNo);
    return parts.join(' ');
  }

  function compareDateAsc(a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    var ca = a.createdAt || '', cb = b.createdAt || '';
    if (ca !== cb) return ca < cb ? -1 : 1;
    return 0;
  }

  function sortEntries(list, sort) {
    var arr = list.slice();
    arr.sort(function (a, b) {
      var r = compareDateAsc(a, b);
      return sort === 'oldest' ? r : -r;
    });
    return arr;
  }

  function groupEntriesByDate() {
    var map = {};
    state.entries.forEach(function (e) {
      if (!e.date) return;
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    Object.keys(map).forEach(function (k) {
      map[k].sort(compareDateAsc);
    });
    return map;
  }

  /* =========================================================
     5. IndexedDB (사진 저장소)
     ========================================================= */

  var dbPromise = null;
  var idbFailed = false;

  function openDB() {
    if (!('indexedDB' in window)) {
      idbFailed = true;
      return Promise.reject(new Error('IndexedDB unavailable'));
    }
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      var req;
      try { req = indexedDB.open(DB_NAME, DB_VERSION); } catch (err) { reject(err); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          var store = db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
          store.createIndex('entryId', 'entryId', { unique: false });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IndexedDB open error')); };
    }).catch(function (err) {
      idbFailed = true;
      throw err;
    });
    return dbPromise;
  }

  function idbTx(mode, fn) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(PHOTO_STORE, mode);
        var store = tx.objectStore(PHOTO_STORE);
        var result = null;
        var req = fn(store);
        if (req) {
          req.onsuccess = function () { result = req.result; };
          req.onerror = function () { reject(req.error || new Error('request error')); };
        }
        tx.oncomplete = function () { resolve(result); };
        tx.onerror = function () { reject(tx.error || new Error('tx error')); };
        tx.onabort = function () { reject(tx.error || new Error('tx aborted')); };
      });
    });
  }

  function photoPut(photo) { return idbTx('readwrite', function (s) { return s.put(photo); }); }
  function photoDelete(id) { return idbTx('readwrite', function (s) { return s.delete(id); }); }
  function photoGetAll() {
    return idbTx('readonly', function (s) { return s.getAll(); }).then(function (list) { return list || []; });
  }
  function photoClearAll() { return idbTx('readwrite', function (s) { return s.clear(); }); }

  function loadPhotosFromDB() {
    return photoGetAll().then(function (list) {
      var map = new Map();
      list.forEach(function (p) { if (p && p.id && p.dataUrl) map.set(p.id, p); });
      state.photos = map;
      return true;
    }).catch(function (err) {
      console.warn('photo load failed', err);
      return false;
    });
  }

  /* =========================================================
     6. 사진 압축 (캔버스 → JPEG)
     ========================================================= */

  function loadImageElement(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image load failed')); };
      img.src = url;
    });
  }

  async function compressImage(file) {
    var source = null, w = 0, h = 0, bmp = null, revokeUrl = null;
    if ('createImageBitmap' in window) {
      try {
        bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
        source = bmp; w = bmp.width; h = bmp.height;
      } catch (err) {
        bmp = null;
      }
    }
    if (!source) {
      var loaded = await loadImageElement(file);
      source = loaded.img;
      w = loaded.img.naturalWidth || loaded.img.width;
      h = loaded.img.naturalHeight || loaded.img.height;
      revokeUrl = loaded.url;
    }
    if (!w || !h) {
      if (bmp && bmp.close) bmp.close();
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
      throw new Error('invalid image size');
    }
    var scale = Math.min(1, PHOTO_MAX_WIDTH / w);
    var tw = Math.max(1, Math.round(w * scale));
    var th = Math.max(1, Math.round(h * scale));
    var canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, tw, th);
    ctx.drawImage(source, 0, 0, tw, th);
    if (bmp && bmp.close) bmp.close();
    if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    return canvas.toDataURL('image/jpeg', PHOTO_JPEG_QUALITY);
  }

  /* =========================================================
     7. 게임 정보 동기화 (data/games.json)
     ========================================================= */

  function validateGamesData(d) {
    if (!d || typeof d !== 'object') return false;
    return !!(d.standings || d.featuredGame || (Array.isArray(d.games) && d.games.length));
  }

  function initGamesSync() {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(LS_GAMES) || 'null'); } catch (err) { cached = null; }
    if (cached && cached.data && validateGamesData(cached.data)) {
      state.games = cached.data;
      state.gamesSource = 'cache';
      state.gamesAt = cached.savedAt || null;
    } else {
      state.games = FALLBACK_DATA;
      state.gamesSource = 'fallback';
      state.gamesAt = null;
    }
  }

  async function fetchGames(showToast) {
    if (state.gamesLoading) return;
    state.gamesLoading = true;
    if (state.tab === 'home') renderHome();
    var ok = false;
    try {
      var res = await fetch('./data/games.json?ts=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      if (!validateGamesData(data)) throw new Error('invalid games.json');
      // 오프라인일 때는 서비스 워커가 캐시로 응답하므로 '저장본'으로 표시
      var offlineNow = (typeof navigator !== 'undefined' && navigator.onLine === false);
      state.games = data;
      state.gamesSource = offlineNow ? 'cache' : 'network';
      state.gamesAt = new Date().toISOString();
      try {
        localStorage.setItem(LS_GAMES, JSON.stringify({ savedAt: state.gamesAt, data: data }));
      } catch (err) { /* storage full — ignore cache write */ }
      ok = !offlineNow;
    } catch (err) {
      console.warn('games fetch failed', err);
      if (!state.games) {
        state.games = FALLBACK_DATA;
        state.gamesSource = 'fallback';
      } else if (state.gamesSource === 'network') {
        state.gamesSource = 'cache';
      }
    }
    state.gamesLoading = false;
    if (state.tab === 'home') renderHome();
    if (showToast) toast(ok ? '최신 경기 정보를 불러왔어요' : '오프라인이라 저장된 정보를 보여줘요');
  }

  function gamesList() {
    var g = state.games || FALLBACK_DATA;
    return Array.isArray(g.games) ? g.games : [];
  }

  function findGameById(id) {
    var list = gamesList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    var g = state.games || FALLBACK_DATA;
    if (g.featuredGame && g.featuredGame.id === id) return g.featuredGame;
    return null;
  }

  function pickFeaturedGame(g) {
    var today = todayStr();
    var list = Array.isArray(g.games) ? g.games.slice() : [];
    var todays = list.filter(function (x) { return x && x.date === today; });
    if (todays.length) return todays[0];
    if (g.featuredGame) return g.featuredGame;
    var upcoming = list.filter(function (x) { return x && x.date > today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (upcoming.length) return upcoming[0];
    var finals = list.filter(function (x) { return x && x.date <= today; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return finals[0] || null;
  }

  function gameResult(game) {
    if (!game) return '예정';
    var r = game.result;
    if (game.status === 'final' && game.hanwhaScore !== null && game.hanwhaScore !== undefined && game.oppScore !== null && game.oppScore !== undefined) {
      return resultFromScores(Number(game.hanwhaScore), Number(game.oppScore));
    }
    if (r === '승' || r === '패' || r === '무') return r;
    return '예정';
  }

  function gameHeading(game) {
    var today = todayStr();
    if (!game) return '경기 정보';
    if (game.date === today) return '오늘 경기';
    if (game.date && game.date > today) return '다음 경기';
    if (gameResult(game) !== '예정') return '최근 경기';
    return '경기 정보';
  }

  function isTbdName(name) {
    if (!name) return true;
    var s = String(name).trim();
    return s === '' || s === '미정' || s === 'TBD' || s === 'tbd' || s === '-';
  }

  function entryPrefillFromGame(game) {
    if (!game) return { date: todayStr() };
    var final = game.status === 'final' || gameResult(game) !== '예정';
    return {
      date: game.date || todayStr(),
      opponent: game.opponent || '',
      stadium: game.stadium || STADIUMS[0].name,
      homeAway: game.homeAway === 'away' ? 'away' : 'home',
      hanwhaPitcher: isTbdName(game.hanwhaPitcher) ? '' : String(game.hanwhaPitcher),
      oppPitcher: isTbdName(game.oppPitcher) ? '' : String(game.oppPitcher),
      hanwhaScore: final ? toScoreOrNull(game.hanwhaScore) : null,
      oppScore: final ? toScoreOrNull(game.oppScore) : null
    };
  }

  function defaultPrefill() {
    var t = todayStr();
    var list = gamesList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].date === t) return entryPrefillFromGame(list[i]);
    }
    return { date: t };
  }

  function prefillForDate(date) {
    var sch = scheduleGameByDate(date);
    if (sch) return scheduleToPrefill(sch);
    var list = gamesList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].date === date) return entryPrefillFromGame(list[i]);
    }
    var fg = (state.games || FALLBACK_DATA).featuredGame;
    if (fg && fg.date === date) return entryPrefillFromGame(fg);
    return { date: date };
  }

  /* =========================================================
     7-B. 2027 시즌 일정 (data/schedule-2027.json)
     ========================================================= */

  function validateSchedule(d) {
    return !!(d && Array.isArray(d.games) && d.games.length);
  }

  function initScheduleSync() {
    try {
      var cached = JSON.parse(localStorage.getItem(LS_SCHEDULE) || 'null');
      if (cached && validateSchedule(cached.data)) state.schedule = cached.data;
    } catch (err) { /* ignore */ }
  }

  async function fetchSchedule() {
    try {
      var res = await fetch('./data/schedule-2027.json?ts=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      if (!validateSchedule(data)) throw new Error('invalid schedule');
      state.schedule = data;
      try {
        localStorage.setItem(LS_SCHEDULE, JSON.stringify({ savedAt: new Date().toISOString(), data: data }));
      } catch (err) { /* ignore */ }
      if (state.tab === 'calendar') renderCalendar();
      else if (state.tab === 'home') renderHome();
    } catch (err) {
      console.warn('schedule fetch failed', err);
    }
  }

  function getSchedule() {
    if (state.schedule && Array.isArray(state.schedule.games) && state.schedule.games.length) return state.schedule;
    return null;
  }

  var scheduleIndex = { ref: null, map: {}, dates: [] };

  function ensureScheduleIndex() {
    var sch = getSchedule();
    if (!sch) {
      if (scheduleIndex.ref !== null) scheduleIndex = { ref: null, map: {}, dates: [] };
      return scheduleIndex;
    }
    if (scheduleIndex.ref === sch) return scheduleIndex;
    var map = {};
    var dates = [];
    sch.games.forEach(function (g) {
      if (g && g.date) {
        map[g.date] = g;
        dates.push(g.date);
      }
    });
    dates.sort();
    scheduleIndex = { ref: sch, map: map, dates: dates };
    return scheduleIndex;
  }

  function scheduleGameByDate(date) {
    return ensureScheduleIndex().map[date] || null;
  }

  function nextScheduleGame(fromDate) {
    var idx = ensureScheduleIndex();
    for (var i = 0; i < idx.dates.length; i++) {
      if (idx.dates[i] >= fromDate) return idx.map[idx.dates[i]];
    }
    return null;
  }

  function nextHomeScheduleGame(fromDate) {
    var idx = ensureScheduleIndex();
    for (var i = 0; i < idx.dates.length; i++) {
      var g = idx.map[idx.dates[i]];
      if (idx.dates[i] >= fromDate && g && g.home_away === '홈') return g;
    }
    return null;
  }

  function firstScheduleDateInMonth(y, m) {
    var prefix = y + '-' + pad2(m);
    var idx = ensureScheduleIndex();
    for (var i = 0; i < idx.dates.length; i++) {
      if (idx.dates[i].indexOf(prefix) === 0) return idx.dates[i];
    }
    return null;
  }

  function resolveOpponentName(opp) {
    if (!opp) return '';
    for (var i = 0; i < TEAMS.length; i++) {
      if (TEAMS[i].name === opp || TEAMS[i].short === opp || TEAMS[i].name.indexOf(opp) !== -1) return TEAMS[i].name;
    }
    return opp;
  }

  var STADIUM_ALIASES = {
    '잠실(주경기장)': '잠실야구장',
    '광주 기아 챔피언스필드': '광주-기아 챔피언스 필드',
    '인천 SSG 랜더스필드': '인천 SSG랜더스필드'
  };

  function resolveStadiumName(st) {
    if (!st) return STADIUMS[0].name;
    if (STADIUM_ALIASES[st]) return STADIUM_ALIASES[st];
    for (var i = 0; i < STADIUMS.length; i++) {
      if (STADIUMS[i].name === st) return st;
    }
    var norm = function (s) { return String(s).replace(/[\s()\-·]/g, ''); };
    var target = norm(st);
    for (var j = 0; j < STADIUMS.length; j++) {
      if (norm(STADIUMS[j].name) === target) return STADIUMS[j].name;
    }
    return st;
  }

  function scheduleToPrefill(sch) {
    if (!sch) return { date: todayStr() };
    return {
      date: sch.date,
      opponent: resolveOpponentName(sch.opponent),
      stadium: resolveStadiumName(sch.stadium),
      homeAway: sch.home_away === '홈' ? 'home' : 'away'
    };
  }

  function fmtMD(dateStr) {
    var d = parseDateStr(dateStr);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  function fmtMDWd(dateStr) {
    var d = parseDateStr(dateStr);
    return fmtMD(dateStr) + ' (' + WEEKDAYS[d.getDay()] + ')';
  }

  /* 홈: 2027 개막 / 다음 경기 D-day 배지 카드 */
  function seasonBadgeHtml() {
    var sch = getSchedule();
    if (!sch) return '';
    var idx = ensureScheduleIndex();
    if (!idx.dates.length) return '';
    var today = todayStr();
    var opening = sch.opening_day || idx.dates[0];
    var homeOpening = sch.home_opening_day || '';
    var lastDate = idx.dates[idx.dates.length - 1];
    if (today > lastDate) return '';

    var beforeOpening = today <= opening;
    var targetGame = beforeOpening ? scheduleGameByDate(opening) : nextScheduleGame(today);
    if (!targetGame) return '';
    var dday = Math.max(0, diffDays(today, targetGame.date));
    var subLabel = dday === 0 ? (beforeOpening ? '오늘 개막!' : '오늘 경기!') : (beforeOpening ? '개막까지' : '다음 경기까지');

    var secondGame = null;
    var secondTag = '';
    if (beforeOpening) {
      secondGame = homeOpening ? scheduleGameByDate(homeOpening) : null;
      secondTag = '대전 홈 개막';
    } else {
      secondGame = nextHomeScheduleGame(today);
      if (secondGame && secondGame.date === targetGame.date) secondGame = null;
      secondTag = '다음 홈 경기';
    }

    function rowHtml(g, tag) {
      if (!g) return '';
      var ha = g.home_away === '홈' ? 'home' : 'away';
      return '<button class="opener-row" type="button" data-action="jump-schedule" data-date="' + esc(g.date) + '">' +
        '<span class="opener-row-main">' +
        '<span class="opener-row-title"><b>' + fmtMDWd(g.date) + '</b><span>vs ' + esc(g.opponent || '상대') + '</span><span class="pill pill-' + ha + '">' + (ha === 'home' ? '홈' : '원정') + '</span>' + (tag ? '<span class="chip chip-soft">' + esc(tag) + '</span>' : '') + '</span>' +
        '<span class="opener-row-sub">📍 ' + esc(g.stadium || '') + (g.note && g.note !== tag ? ' · ' + esc(g.note) : '') + '</span>' +
        '</span><span class="opener-row-arrow" aria-hidden="true">›</span></button>';
    }

    var html = '<section class="card opener-card"><span class="card-tape" aria-hidden="true"></span>';
    html += '<div class="opener-top">';
    html += '<div class="dday-badge' + (dday === 0 ? ' today' : '') + '" aria-label="' + esc(subLabel) + ' D-' + dday + '"><span class="dday-num">' + (dday === 0 ? 'D-DAY' : 'D-' + dday) + '</span><span class="dday-sub">' + esc(subLabel) + '</span></div>';
    html += '<div class="opener-main">';
    html += '<div class="opener-kicker">' + (beforeOpening ? '⚾ 2027 시즌 개막 D-day' : '⚾ 2027 시즌 다음 경기') + '</div>';
    html += rowHtml(targetGame, beforeOpening ? '개막전' : (targetGame.note || ''));
    html += rowHtml(secondGame, secondTag);
    html += '</div></div>';
    var footParts = [];
    if (sch.total_scheduled) footParts.push('정규시즌 ' + sch.total_scheduled + '경기');
    if (sch.home_count) footParts.push('홈 ' + sch.home_count);
    if (sch.away_count) footParts.push('원정 ' + sch.away_count);
    if (sch.tbd_count) footParts.push('추후 확정 ' + sch.tbd_count);
    if (footParts.length) html += '<div class="opener-foot">' + esc(footParts.join(' · ')) + ' · 일정을 누르면 달력에서 바로 기록할 수 있어요</div>';
    html += '</section>';
    return html;
  }

  /* =========================================================
     7-C. 구장 가이드 (data/stadiums.json)
     ========================================================= */

  function validateStadiumsData(d) {
    return !!(d && Array.isArray(d.stadiums) && d.stadiums.length);
  }

  function initStadiumsSync() {
    try {
      var cached = JSON.parse(localStorage.getItem(LS_STADIUMS) || 'null');
      if (cached && validateStadiumsData(cached.data)) {
        state.stadiums = cached.data;
        state.stadiumsSource = 'cache';
      }
    } catch (err) { /* ignore */ }
  }

  async function fetchStadiums(showToast) {
    try {
      var res = await fetch('./data/stadiums.json?ts=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      if (!validateStadiumsData(data)) throw new Error('invalid stadiums');
      state.stadiums = data;
      state.stadiumsSource = 'network';
      try {
        localStorage.setItem(LS_STADIUMS, JSON.stringify({ savedAt: new Date().toISOString(), data: data }));
      } catch (err) { /* ignore */ }
      if (state.tab === 'stadium') renderStadium();
      if (showToast) toast('구장 정보를 불러왔어요');
    } catch (err) {
      console.warn('stadiums fetch failed', err);
      if (state.tab === 'stadium') renderStadium();
      if (showToast && !state.stadiums) toast('구장 정보를 불러오지 못했어요');
    }
  }

  function getStadiumsData() {
    var d = state.stadiums;
    return validateStadiumsData(d) ? d : null;
  }

  function stadiumById(id) {
    var d = getStadiumsData();
    if (!d) return null;
    for (var i = 0; i < d.stadiums.length; i++) {
      if (d.stadiums[i].id === id) return d.stadiums[i];
    }
    return null;
  }

  var BP_DJ_GEO = {
    '2f': { x: 8, y: 8, w: 168, h: 40, cx: 92, cy: 28, rx: 12, fs: 13 },
    '4f': { x: 184, y: 8, w: 168, h: 40, cx: 268, cy: 28, rx: 12, fs: 13 },
    'of': { x: 68, y: 54, w: 224, h: 56, cx: 180, cy: 82, rx: 16, fs: 15 },
    '1b': { x: 242, y: 116, w: 110, h: 132, cx: 297, cy: 182, rx: 16, fs: 15 },
    '3b': { x: 8, y: 116, w: 110, h: 132, cx: 63, cy: 182, rx: 16, fs: 15 },
    'ext': { x: 8, y: 256, w: 106, h: 46, cx: 61, cy: 279, rx: 14, fs: 13 },
    'c': { x: 122, y: 256, w: 116, h: 46, cx: 180, cy: 279, rx: 14, fs: 14 }
  };

  var BP_STD_GEO = {
    'of': { x: 68, y: 8, w: 224, h: 54, cx: 180, cy: 35, rx: 16, fs: 15 },
    '3b': { x: 8, y: 70, w: 110, h: 124, cx: 63, cy: 132, rx: 16, fs: 15 },
    '1b': { x: 242, y: 70, w: 110, h: 124, cx: 297, cy: 132, rx: 16, fs: 15 },
    'c': { x: 122, y: 202, w: 116, h: 46, cx: 180, cy: 225, rx: 14, fs: 14 }
  };

  function ballparkMapSvg(st, activeZoneId) {
    var isDj = st.id === 'daejeon';
    var geoMap = isDj ? BP_DJ_GEO : BP_STD_GEO;
    var vh = isDj ? 310 : 258;
    var s = '<svg class="bp-svg" viewBox="0 0 360 ' + vh + '" role="group" aria-label="' + esc((st.short || st.name) + ' 좌석 존 지도') + '">';
    s += '<rect x="1" y="1" width="358" height="' + (vh - 2) + '" rx="22" fill="#FFFDF9" stroke="#2B2623" stroke-width="3"/>';
    var dy = isDj ? 186 : 148;
    var hy = isDj ? 244 : 198;
    s += '<polygon points="180,' + hy + ' 238,' + dy + ' 180,' + (dy - 58) + ' 122,' + dy + '" fill="#FFF3EA" stroke="#2B2623" stroke-width="3" stroke-linejoin="round"/>';
    s += '<polygon points="180,' + (hy - 22) + ' 216,' + dy + ' 180,' + (dy - 36) + ' 144,' + dy + '" fill="#DDF3E7" stroke="#2B2623" stroke-width="2" stroke-linejoin="round"/>';
    s += '<circle cx="180" cy="' + dy + '" r="4" fill="#2B2623"/>';
    s += '<circle cx="180" cy="' + hy + '" r="6" fill="#FF6B2B" stroke="#2B2623" stroke-width="2.5"/>';
    s += '<text x="180" y="' + (hy + 18) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#7A5A43">홈</text>';
    s += '<rect x="234" y="' + (dy - 4) + '" width="8" height="8" fill="#FFD166" stroke="#2B2623" stroke-width="1.8" transform="rotate(45 238 ' + dy + ')"/>';
    s += '<rect x="176" y="' + (dy - 62) + '" width="8" height="8" fill="#FFD166" stroke="#2B2623" stroke-width="1.8" transform="rotate(45 180 ' + (dy - 58) + ')"/>';
    s += '<rect x="118" y="' + (dy - 4) + '" width="8" height="8" fill="#FFD166" stroke="#2B2623" stroke-width="1.8" transform="rotate(45 122 ' + dy + ')"/>';
    (st.zones || []).forEach(function (z) {
      var g = geoMap[z.id];
      if (!g) return;
      var on = z.id === activeZoneId;
      var fill = on ? '#FF6B2B' : (z.id === 'of' ? '#DDF3E7' : '#FFE3D1');
      var txt = on ? '#FFFFFF' : '#2B2623';
      s += '<g class="bp-zone' + (on ? ' active' : '') + '" data-action="' + (isDj ? 'dj-zone' : 'st-zone') + '" data-zone="' + esc(z.id) + '" role="button" tabindex="0" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(z.label + ' — ' + (z.tip || '')) + '">';
      s += '<title>' + esc(z.label) + '</title>';
      s += '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" rx="' + g.rx + '" fill="' + fill + '" stroke="#2B2623" stroke-width="3"/>';
      if (on && g.h <= 46) {
        s += '<circle cx="' + (g.x + 14) + '" cy="' + g.cy + '" r="5" fill="#FFFDF9" stroke="#2B2623" stroke-width="2"/>';
        s += '<text x="' + (g.cx + 8) + '" y="' + (g.cy + 4.5) + '" text-anchor="middle" font-size="' + g.fs + '" font-weight="900" fill="' + txt + '">' + esc(z.label) + '</text>';
      } else if (on) {
        s += '<circle cx="' + g.cx + '" cy="' + (g.cy - 12) + '" r="10" fill="#FFFDF9" stroke="#2B2623" stroke-width="2.5"/>';
        s += '<circle cx="' + g.cx + '" cy="' + (g.cy - 12) + '" r="4" fill="#2B2623"/>';
        s += '<text x="' + g.cx + '" y="' + (g.cy + 17) + '" text-anchor="middle" font-size="' + g.fs + '" font-weight="900" fill="' + txt + '">' + esc(z.label) + '</text>';
      } else {
        s += '<text x="' + g.cx + '" y="' + (g.cy + 4.5) + '" text-anchor="middle" font-size="' + g.fs + '" font-weight="900" fill="' + txt + '">' + esc(z.label) + '</text>';
      }
      s += '</g>';
    });
    if (isDj) {
      s += '<rect x="242" y="256" width="110" height="46" rx="14" fill="#FFF1C9" stroke="#2B2623" stroke-width="3"/>';
      s += '<text x="297" y="284" text-anchor="middle" font-size="13" font-weight="900" fill="#2B2623">🦅 이글스</text>';
    }
    s += '</svg>';
    return s;
  }

  function storeCardHtml(store, floorLabel) {
    var html = '<div class="store-card' + (store.place ? ' place' : '') + '">';
    html += '<div class="store-top"><b class="store-name">' + esc(store.name) + '</b><span class="store-floor">' + esc(floorLabel) + '</span></div>';
    if (store.note) html += '<div class="store-note">' + esc(store.note) + '</div>';
    if (store.menu && store.menu.length) {
      html += '<div class="store-menu">';
      store.menu.forEach(function (m) {
        html += '<div class="menu-row"><span>' + esc(m.name) + '</span><b>' + fmtWon(m.price) + '</b></div>';
      });
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function stadiumHeaderHtml(st) {
    var html = '<section class="card stadium-head-card">';
    html += '<span class="stadium-home-pill">' + (st.home ? '🏠 HOME' : '🚌 원정') + '</span>';
    html += '<h2 class="sh-name">' + esc(st.name) + '</h2>';
    html += '<p class="sh-team">🦅 ' + esc(st.team || '') + (st.opened ? ' · ' + esc(st.opened) : '') + '</p>';
    html += '<p class="sh-summary">' + esc(st.summary || '') + '</p>';
    html += '<div class="sh-info">';
    if (st.address) html += '<div class="sh-info-row"><span aria-hidden="true">📍</span><span>' + esc(st.address) + '</span></div>';
    (st.transit || []).forEach(function (t) {
      html += '<div class="sh-info-row"><span aria-hidden="true">🚇</span><span>' + esc(t) + '</span></div>';
    });
    html += '</div>';
    var badges = [];
    if (st.qrOrder) badges.push('<span class="chip chip-soft">📱 QR / 키오스크 주문 가능</span>');
    if (badges.length) html += '<div class="sh-badges">' + badges.join('') + '</div>';
    if (st.note) html += '<div class="sh-note' + (st.id === 'jamsil' ? ' warn' : '') + '">' + (st.id === 'jamsil' ? '⚠️ ' : '💡 ') + esc(st.note) + '</div>';
    html += '</section>';
    return html;
  }

  function stadiumLinksHtml(st) {
    if (!st.links || !st.links.length) return '';
    var html = '<section class="card"><h2 class="section-title" style="margin-bottom:10px">🔗 시야·먹거리 더 알아보기</h2><div class="link-list">';
    st.links.forEach(function (l) {
      html += '<a class="ext-link" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(l.label) + '</span><span aria-hidden="true">↗</span></a>';
    });
    html += '</div></section>';
    return html;
  }

  function daejeonHtml(st) {
    var floors = st.floors || [{ id: 'all', label: '전체' }];
    var floorId = state.djFloor || 'all';
    var floorLabels = {};
    floors.forEach(function (f) { floorLabels[f.id] = f.label; });
    var zone = null;
    (st.zones || []).forEach(function (z) { if (z.id === state.djZone) zone = z; });
    var html = '';

    html += '<section class="card bp-card"><span class="card-tape" aria-hidden="true"></span>';
    html += '<h2 class="section-title">🗺️ 좌석·먹거리 존 지도</h2>';
    html += '<p class="bp-hint">존을 누르면 <b>내 자리 📍</b> 핀과 가까운 매장이 자동으로 골라져요</p>';
    html += '<div class="bp-map">' + ballparkMapSvg(st, state.djZone) + '</div>';
    html += '<div class="bp-pin-banner' + (zone ? ' has-pin' : '') + '" id="djPinBanner">' + (zone ? '📍 <b>내 자리: ' + esc(zone.label) + '</b> · ' + esc(zone.tip) : '지도에서 존을 눌러 <b>내 자리</b>를 찍어 보세요') + '</div>';
    html += '<div class="bp-floor-label">층·구역 필터</div>';
    html += '<div class="chip-row bp-floors" id="djFloors" role="group" aria-label="층·구역 필터">';
    floors.forEach(function (f) {
      var on = f.id === floorId;
      html += '<button type="button" class="chip-btn' + (on ? ' selected' : '') + '" data-action="dj-floor" data-floor="' + esc(f.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(f.label) + '</button>';
    });
    html += '</div></section>';

    var stores = (st.stores || []).filter(function (s) { return floorId === 'all' || s.floor === floorId; });
    html += '<section class="card" id="djStores"><div class="stores-head"><h2 class="section-title">🍗 ' + (floorId === 'all' ? '전체 매장' : '내 자리 가까운 매장') + '</h2><span class="stat-pill">' + stores.length + '곳</span></div>';
    if (floorId !== 'all') html += '<p class="stores-sub">📍 ' + esc(floorLabels[floorId] || floorId) + (zone ? ' · 내 자리: ' + esc(zone.label) : '') + ' 기준 · 2026 시즌 가격</p>';
    else html += '<p class="stores-sub">층 필터를 누르면 그 층 매장만 볼 수 있어요 · 2026 시즌 가격</p>';
    if (!stores.length) html += '<div class="inline-empty"><span>이 층에 등록된 매장이 없어요.</span></div>';
    html += '<div class="store-list">';
    stores.forEach(function (s) { html += storeCardHtml(s, floorLabels[s.floor] || ''); });
    html += '</div>';
    html += '<p class="note-text">존별 가장 가까운 매장은 참고용 안내예요. 매장·메뉴·가격은 2026 시즌 기준이고 바뀔 수 있어요.</p>';
    html += '</section>';

    html += '<section class="card"><h2 class="section-title" style="margin-bottom:10px">🎫 좌석 등급</h2><div class="chip-grid">';
    (st.seatTiers || []).forEach(function (t) { html += '<span class="chip chip-soft">' + esc(t) + '</span>'; });
    html += '</div></section>';
    html += stadiumLinksHtml(st);
    return html;
  }

  function otherStadiumHtml(st) {
    var zone = null;
    (st.zones || []).forEach(function (z) { if (z.id === state.djZone) zone = z; });
    var html = '';
    html += '<section class="card bp-card"><h2 class="section-title">🗺️ 좌석 존 지도</h2>';
    html += '<p class="bp-hint">존을 누르면 <b>내 자리 📍</b> 팁을 보여줘요</p>';
    html += '<div class="bp-map">' + ballparkMapSvg(st, state.djZone) + '</div>';
    html += '<div class="bp-pin-banner' + (zone ? ' has-pin' : '') + '">' + (zone ? '📍 <b>내 자리: ' + esc(zone.label) + '</b> · ' + esc(zone.tip) : '지도에서 존을 눌러 <b>내 자리</b> 팁을 확인해 보세요') + '</div>';
    if (st.seatTiers && st.seatTiers.length) {
      html += '<div class="bp-floor-label">좌석 정보</div><div class="chip-grid">';
      st.seatTiers.forEach(function (t) { html += '<span class="chip chip-soft">' + esc(t) + '</span>'; });
      html += '</div>';
    }
    html += '</section>';
    html += '<section class="card"><div class="stores-head"><h2 class="section-title">🍗 대표 먹거리</h2><span class="chip">2026 기준 · 변동 가능</span></div>';
    html += '<div class="food-list">';
    (st.foods || []).forEach(function (f) {
      html += '<div class="food-item"><span class="food-emoji" aria-hidden="true">🍽️</span><div class="food-item-main"><div class="food-name">' + esc(f.name) + '</div>' + (f.note ? '<div class="food-note">' + esc(f.note) + '</div>' : '') + '</div></div>';
    });
    if (!(st.foods || []).length) html += '<div class="inline-empty"><span>등록된 대표 먹거리가 아직 없어요.</span></div>';
    html += '</div><p class="note-text">매장·메뉴·가격은 2026 시즌 기준이고 2027 시즌에는 바뀔 수 있어요.</p></section>';
    html += stadiumLinksHtml(st);
    return html;
  }

  function renderStadium() {
    var el = $('#view-stadium');
    if (!el) return;
    var data = getStadiumsData();
    if (!data) {
      el.innerHTML = '<div class="page-head"><div><h1 class="page-title">🏟️ 구장 가이드</h1><p class="page-sub">직관 전에 좌석·먹거리·시야를 미리 체크!</p></div></div>' +
        '<div class="card"><div class="empty-state">' + suriSvg('home', 'empty-suri sm', '') + '구장 정보를 아직 불러오지 못했어요.<br><button class="btn btn-sm btn-soft mt-8" type="button" data-action="refresh-stadiums">🔄 다시 불러오기</button></div></div>';
      return;
    }
    var list = data.stadiums;
    var st = stadiumById(state.stadiumSel) || list[0];
    if (!st) return;
    state.stadiumSel = st.id;
    var badge = data.badge || '2026 시즌 기준 · 2027 변경분 추후 업데이트';
    var html = '<div class="page-head"><div><h1 class="page-title">🏟️ 구장 가이드</h1><p class="page-sub">직관 전에 좌석·먹거리·시야를 미리 체크!</p></div></div>';
    html += '<div class="asof-pill" role="note">📌 ' + esc(badge) + '</div>';
    html += '<div class="chip-row stadium-picker" role="group" aria-label="구장 선택">';
    list.forEach(function (s) {
      var on = s.id === st.id;
      html += '<button type="button" class="chip-btn' + (on ? ' selected' : '') + '" data-action="stadium-select" data-stadium="' + esc(s.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (s.home ? '🏠 ' : '') + esc(s.short || s.name) + (s.home ? ' HOME' : '') + '</button>';
    });
    html += '</div>';
    html += stadiumHeaderHtml(st);
    html += st.id === 'daejeon' ? daejeonHtml(st) : otherStadiumHtml(st);
    el.innerHTML = html;
  }

  /* =========================================================
     8. 홈 화면
     ========================================================= */

  /* 수리(수리) SVG 스티커 이미지 */
  function suriSvg(stickerId, cls, alt) {
    return '<img class="suri-svg ' + (cls || '') + '" src="' + stickerSrc(stickerId) + '" alt="' + esc(alt || '') + '" draggable="false">';
  }

  /* 결과 배지: 고른 수리 스티커(또는 결과에 맞는 기본 스티커) + 결과 라벨 */
  function resultStampHtml(r, size, stickerId) {
    var meta = RESULT_META[r];
    var sid = (stickerId && stickerById(stickerId)) ? stickerId : defaultStickerFor(r);
    return '<span class="suri-stamp' + (size ? ' ' + size : '') + '">' + suriSvg(sid, 'sticker-img', '수리 스티커') + '<span class="mini-badge st-label res-' + meta.cls + '">' + meta.label + '</span></span>';
  }

  function heroCardHtml() {
    var counts = resultCounts(state.entries);
    var decided = counts['승'] + counts['패'];
    var sub;
    if (state.entries.length) {
      sub = '내 직관 <b>' + state.entries.length + '경기</b> · 승률 <b>' + (decided > 0 ? fmtPct(counts['승'] / decided) : '—') + '</b> (' + counts['승'] + '승 ' + counts['무'] + '무 ' + counts['패'] + '패)';
    } else {
      sub = '첫 직관을 기록하면 승률을 계산해 줄게요! 아래 <b>＋ 직관 기록</b> 버튼으로 시작해 보세요.';
    }
    return '<section class="card hero-card">' +
      '<img class="suri-svg hero-suri" src="./assets/svg/suri-home.svg" alt="한화 이글스 수리 마스코트" draggable="false">' +
      '<div class="hero-bubble"><div class="hero-title">어서 와요! 오늘도 이글스 직관 가자 🦅</div><div class="hero-sub">' + sub + '</div></div>' +
      '</section>';
  }

  function formDotsHtml(recent5, small) {
    var html = '<span class="form-dots">';
    (recent5 || []).forEach(function (code, i) {
      var k = formCode(code);
      if (!k) return;
      var isLast = i === recent5.length - 1;
      html += '<span class="form-dot ' + k.toLowerCase() + (isLast ? ' last' : '') + '"' + (small ? ' style="width:20px;height:20px;font-size:9px"' : '') + '>' + FORM_LABEL[k] + '</span>';
    });
    return html + '</span>';
  }

  function renderHome() {
    var el = $('#view-home');
    if (!el) return;
    var g = state.games || FALLBACK_DATA;
    var st = g.standings || {};
    var table = Array.isArray(st.table) ? st.table : [];
    var isSample = g.isSample === true || g.source === 'sample';
    var html = heroCardHtml();

    if (isSample) {
      html += '<div class="notice-banner"><span class="nb-emoji" aria-hidden="true">🧪</span><div><b>지금은 비시즌이에요.</b> ' +
        esc(g.note || '시즌이 시작되면 최신 경기 정보로 자동 업데이트돼요.') + '</div></div>';
    }

    /* ---- 2027 개막 / 다음 경기 D-day ---- */
    html += seasonBadgeHtml();

    var srcCls = state.gamesSource === 'network' ? 'ok' : (state.gamesSource === 'cache' ? 'cache' : 'fallback');
    var srcTxt = state.gamesSource === 'network' ? '최신 정보' : (state.gamesSource === 'cache' ? '오프라인 저장본' : '내장 기본 데이터');
    var updated = g.updatedAt ? fmtStamp(g.updatedAt) : '';
    html += '<div class="sync-row">' +
      '<span class="sync-chip ' + srcCls + '"><span class="sync-dot" aria-hidden="true"></span>' + srcTxt + (updated ? ' · ' + esc(updated) + ' 기준' : '') + '</span>' +
      '<button class="sync-refresh' + (state.gamesLoading ? ' spinning' : '') + '" type="button" data-action="refresh-games" aria-label="경기 정보 새로고침"' + (state.gamesLoading ? ' disabled' : '') + '>🔄 새로고침</button>' +
      '</div>';

    /* ---- 팀 순위 카드 ---- */
    var recent5 = Array.isArray(st.recent5) ? st.recent5 : [];
    var w5 = 0, d5 = 0, l5 = 0;
    recent5.forEach(function (c) {
      var k = formCode(c);
      if (k === 'W') w5++; else if (k === 'D') d5++; else if (k === 'L') l5++;
    });
    html += '<section class="card standings-card"><span class="card-tape" aria-hidden="true"></span>';
    html += '<div class="standings-top">';
    html += '<div class="rank-sticker" aria-label="현재 순위"><span class="rank-num">' + esc(st.rank !== undefined && st.rank !== null ? st.rank : '-') + '</span><span class="rank-unit">위</span></div>';
    html += '<div class="standings-main">';
    html += '<div class="team-line"><span aria-hidden="true">🦅</span><strong>' + esc(st.team || '한화 이글스') + '</strong>';
    if (g.seasonLabel) html += '<span class="chip chip-season">' + esc(g.seasonLabel) + '</span>';
    html += '</div>';
    html += '<div class="record-line"><span>' + esc(st.wins !== undefined ? st.wins : '-') + '승</span><span>' + esc(st.draws !== undefined ? st.draws : '-') + '무</span><span>' + esc(st.losses !== undefined ? st.losses : '-') + '패</span><span class="dot">·</span><span>승률 <b>' + fmtRate(st.winRate) + '</b></span></div>';
    html += '<div class="meta-line">게임차 <b>' + fmtGb(st.gamesBehind) + '</b>' + (st.streak ? ' · <span>' + esc(st.streak) + '</span>' : '') + '</div>';
    html += '</div></div>';
    html += '<div class="form-row"><span class="form-label">최근 5경기</span>' + formDotsHtml(recent5, false) +
      '<span class="form-summary">' + (recent5.length ? w5 + '승 ' + d5 + '무 ' + l5 + '패' : '데이터 없음') + '</span></div>';
    if (table.length) {
      html += '<button class="table-toggle" type="button" data-action="toggle-table">' + (state.expandedTable ? '순위표 접기 ▴' : '전체 순위 보기 ▾') + '</button>';
      if (state.expandedTable) {
        html += '<div class="mini-table">';
        table.forEach(function (row) {
          var me = isHanwhaName(row.team) || (st.rank !== undefined && row.rank === st.rank);
          html += '<div class="mt-row' + (me ? ' me' : '') + '"><span class="mt-rank">' + esc(row.rank) + '</span><span class="mt-team">' + esc(row.team) + '</span><span class="mt-rec">' + esc(row.wins) + '승 ' + esc(row.draws) + '무 ' + esc(row.losses) + '패</span><span class="mt-gb">' + (Number(row.gamesBehind) === 0 ? '-' : esc(fmtGb(row.gamesBehind))) + '</span></div>';
        });
        html += '</div>';
      }
    }
    html += '<div class="stamp">업데이트 ' + esc(updated || '—') + (isSample ? ' · 샘플 데이터' : '') + '</div>';
    html += '</section>';

    /* ---- 오늘/최근/다음 경기 카드 ---- */
    var game = pickFeaturedGame(g);
    html += '<section class="card game-card">';
    if (!game) {
      html += '<div class="empty-state">' + suriSvg('home', 'empty-suri sm', '') + '경기 정보가 아직 없어요.</div>';
    } else {
      var opp = teamMeta(game.opponent);
      var res = gameResult(game);
      var rmeta = RESULT_META[res];
      var hasScore = res !== '예정' && game.hanwhaScore !== null && game.hanwhaScore !== undefined && game.oppScore !== null && game.oppScore !== undefined;
      var gd = parseDateStr(game.date);
      var ha = game.homeAway === 'away' ? 'away' : 'home';
      var dday = game.date ? diffDays(todayStr(), game.date) : null;
      var upcoming = res === '예정' && game.date && game.date > todayStr();

      html += '<div class="game-head"><span class="chip chip-soft">' + esc(gameHeading(game)) + '</span><span class="game-when">' + (game.date ? (gd.getFullYear() + '.' + pad2(gd.getMonth() + 1) + '.' + pad2(gd.getDate()) + ' (' + WEEKDAYS[gd.getDay()] + ')') : '') + (game.time ? ' ' + esc(game.time) : '') + '</span></div>';
      html += '<div class="scoreboard">';
      html += '<div class="side"><span class="team-badge" style="background:' + HANWHA.color + '" aria-hidden="true">' + HANWHA.emoji + '</span><span class="side-name">한화 이글스<small>홈</small></span></div>';
      html += '<div class="score-mid">';
      if (hasScore) {
        html += '<div class="score-nums"><span class="score-num">' + esc(game.hanwhaScore) + '</span><span class="score-colon">:</span><span class="score-num">' + esc(game.oppScore) + '</span></div>';
        html += resultStampHtml(res, '');
      } else {
        html += '<div class="vs-text">vs</div>';
        if (upcoming) html += '<span class="dday-chip">D-' + dday + '</span>';
        else if (game.date === todayStr()) html += '<span class="dday-chip">오늘!</span>';
        html += '<span class="result-sticker sm res-' + rmeta.cls + '">' + rmeta.label + '</span>';
      }
      html += '</div>';
      html += '<div class="side"><span class="team-badge" style="background:' + opp.color + '" aria-hidden="true">' + opp.emoji + '</span><span class="side-name">' + esc(opp.short) + '<small>' + esc(opp.name) + '</small></span></div>';
      html += '</div>';

      html += '<div class="game-info">';
      html += '<div class="info-row"><span aria-hidden="true">📍</span><span>' + esc(game.stadium || '구장 미정') + '</span><span class="pill pill-' + ha + '">' + (ha === 'home' ? '홈' : '원정') + '</span></div>';
      html += '<div class="info-row"><span aria-hidden="true">⚾</span><span>한화 선발 <b>' + esc(isTbdName(game.hanwhaPitcher) ? '미정' : game.hanwhaPitcher) + '</b></span><span>·</span><span>' + esc(opp.short) + ' 선발 <b>' + esc(isTbdName(game.oppPitcher) ? '미정' : game.oppPitcher) + '</b></span></div>';
      if (game.note) html += '<div class="info-note">' + esc(game.note) + '</div>';
      html += '</div>';
      html += '<div class="ticket-divider" aria-hidden="true"><span>✂</span></div>';
      html += '<button class="btn btn-primary btn-block" type="button" data-action="add-from-game" data-game-id="' + esc(game.id || '') + '">이 경기로 직관 기록하기</button>';
    }
    html += '</section>';

    /* ---- 예정 경기 / 최근 경기 목록 ---- */
    var list = gamesList().filter(function (x) { return x && x.date; });
    var today = todayStr();
    var upcomingGames = list.filter(function (x) { return x.date >= today && gameResult(x) === '예정'; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var recentGames = list.filter(function (x) { return gameResult(x) !== '예정' || x.date < today; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });

    if (upcomingGames.length) {
      html += '<div class="section"><div class="section-head"><h2>다음 경기</h2><span class="section-sub">눌러서 직관 기록으로 이어 쓰기</span></div><div class="card game-list-card">';
      upcomingGames.forEach(function (gm) { html += gameRowHtml(gm, true); });
      html += '</div></div>';
    }
    if (recentGames.length) {
      html += '<div class="section"><div class="section-head"><h2>최근 경기</h2><span class="section-sub">2026 시즌 기준</span></div><div class="card game-list-card">';
      recentGames.forEach(function (gm) { html += gameRowHtml(gm, false); });
      html += '</div></div>';
    }
    if (!upcomingGames.length && !recentGames.length) {
      html += '<div class="section"><div class="section-head"><h2>경기 일정</h2></div><div class="card"><div class="empty-state">' + suriSvg('home', 'empty-suri sm', '') + '표시할 경기 일정이 아직 없어요.<br>시즌 일정이 올라오면 여기에 자동으로 보여요.</div></div></div>';
    }

    /* ---- 내 직관 기록 바로가기 ---- */
    var counts = resultCounts(state.entries);
    if (state.entries.length) {
      var decided = counts['승'] + counts['패'];
      var myRate = decided > 0 ? fmtPct(counts['승'] / decided) : '—';
      html += '<button class="mini-strip" type="button" data-action="goto-stats"><span>📖 나의 직관 <b>' + state.entries.length + '경기</b> · 승률 <b>' + myRate + '</b></span><span class="arrow" aria-hidden="true">›</span></button>';
    }

    el.innerHTML = html;
  }

  function gameRowHtml(gm, upcoming) {
    var opp = teamMeta(gm.opponent);
    var d = parseDateStr(gm.date);
    var ha = gm.homeAway === 'away' ? 'away' : 'home';
    var res = gameResult(gm);
    var rmeta = RESULT_META[res];
    var html = '<button class="game-row" type="button" data-action="add-from-game" data-game-id="' + esc(gm.id || '') + '">';
    html += '<span class="gr-date"><b>' + (d.getMonth() + 1) + '.' + d.getDate() + '</b><span>' + WEEKDAYS[d.getDay()] + '요일</span></span>';
    html += '<span class="gr-main"><span class="gr-opp"><span class="team-dot" style="background:' + opp.color + '" aria-hidden="true">' + opp.emoji + '</span>' + esc(opp.name) + ' <span class="pill pill-' + ha + '">' + (ha === 'home' ? '홈' : '원정') + '</span></span>';
    html += '<span class="gr-stadium">📍 ' + esc(gm.stadium || '구장 미정') + (gm.time ? ' · ' + esc(gm.time) : '') + '</span></span>';
    html += '<span class="gr-right">';
    if (upcoming || res === '예정') {
      html += '<span class="gr-plan">예정</span>';
    } else {
      html += '<span class="gr-score">' + esc(gm.hanwhaScore) + ' : ' + esc(gm.oppScore) + '</span><span class="gr-result res-' + rmeta.cls + '">' + rmeta.label + '</span>';
    }
    html += '</span></button>';
    return html;
  }

  /* =========================================================
     9. 기록 카드 HTML
     ========================================================= */

  function entryCardHtml(e) {
    var r = entryResult(e);
    var meta = RESULT_META[r];
    var t = teamMeta(e.opponent);
    var d = parseDateStr(e.date);
    var hasScore = e.hanwhaScore !== null && e.oppScore !== null;
    var ha = e.homeAway === 'away' ? 'away' : 'home';
    var seat = seatText(e);
    var photos = (e.photoIds || []).filter(function (id) { return state.photos.has(id); });

    var html = '<article class="card entry-card" data-action="open-detail" data-id="' + esc(e.id) + '" tabindex="0" role="button" aria-label="' + esc(fmtDateKorean(e.date) + ' ' + (e.opponent || '상대 미정') + ' 직관 기록 열기') + '">';
    html += '<div class="entry-top">';
    html += '<div class="date-sticker" aria-hidden="true"><span class="ds-month">' + (d.getMonth() + 1) + '월</span><span class="ds-day">' + pad2(d.getDate()) + '</span><span class="ds-wd">' + WEEKDAYS[d.getDay()] + '</span></div>';
    html += '<div class="entry-title">';
    html += '<div class="entry-opp"><span class="team-dot" style="background:' + t.color + '" aria-hidden="true">' + t.emoji + '</span><span>vs ' + esc(e.opponent || '상대 미정') + '</span><span class="pill pill-' + ha + '">' + (ha === 'home' ? '홈' : '원정') + '</span></div>';
    html += '<div class="entry-sub">📍 ' + esc(e.stadium || '구장 미입력') + (seat ? ' · 🎫 ' + esc(seat) : '') + '</div>';
    html += '</div>';
    html += '<div class="entry-result"><span class="score-inline">' + (hasScore ? '<b>' + esc(e.hanwhaScore) + '</b> : <b>' + esc(e.oppScore) + '</b>' : '<span class="tbd">vs</span>') + '</span>' + resultStampHtml(r, 'sm', entryStickerId(e)) + '</div>';
    html += '</div>';

    if (e.hanwhaPitcher || e.oppPitcher) {
      html += '<div class="entry-meta-row"><span>⚾ 한화 선발 <b>' + esc(e.hanwhaPitcher || '미정') + '</b></span><span>상대 선발 <b>' + esc(e.oppPitcher || '미정') + '</b></span></div>';
    }
    var extraExp = entryExpenseTotal(e);
    if ((e.mates && e.mates.length) || e.uniform || extraExp > 0) {
      html += '<div class="entry-extra">';
      if (e.mates && e.mates.length) html += '<span class="extra-chip">👥 ' + esc(e.mates.join(', ')) + '</span>';
      if (e.uniform) html += '<span class="extra-chip">👕 ' + esc(e.uniform) + '</span>';
      if (extraExp > 0) html += '<span class="extra-chip exp">💸 ' + fmtWon(extraExp) + '</span>';
      html += '</div>';
    }
    if ((e.foodTags && e.foodTags.length) || e.foodNote) {
      html += '<div class="entry-food"><img class="suri-svg food-suri" src="./assets/svg/suri-chimaek.svg" alt="치맥 수리" draggable="false">';
      (e.foodTags || []).forEach(function (tag) { html += '<span class="food-tag">🍗 ' + esc(tag) + '</span>'; });
      if (e.foodNote) html += '<span class="food-tag" style="background:#FFF1C9">✏️ ' + esc(e.foodNote) + '</span>';
      html += '</div>';
    }
    if (e.memo) html += '<p class="entry-memo">' + esc(e.memo) + '</p>';
    if (photos.length) {
      html += '<div class="entry-photos">';
      photos.forEach(function (id) {
        var p = state.photos.get(id);
        if (!p) return;
        html += '<img class="entry-thumb" src="' + p.dataUrl + '" alt="직관 사진" loading="lazy" data-action="open-photo" data-photo-id="' + esc(id) + '" data-entry-id="' + esc(e.id) + '">';
      });
      html += '</div>';
    }
    html += '</article>';
    return html;
  }

  /* =========================================================
     10. 직관 달력
     ========================================================= */

  function ensureCalSelected() {
    var y = state.calMonth.y, m = state.calMonth.m;
    if (state.calSelected) {
      var d = parseDateStr(state.calSelected);
      if (d.getFullYear() === y && d.getMonth() + 1 === m) return;
    }
    var t = todayStr();
    var td = parseDateStr(t);
    state.calSelected = (td.getFullYear() === y && td.getMonth() + 1 === m) ? t : null;
  }

  function renderCalendar() {
    var el = $('#view-calendar');
    if (!el) return;
    if (!state.calMonth.y) {
      var n = new Date();
      state.calMonth = { y: n.getFullYear(), m: n.getMonth() + 1 };
    }
    var view = state.calView || 'calendar';
    var html = '<div class="page-head"><div><h1 class="page-title">📅 직관 달력</h1><p class="page-sub">승·무·패 스티커가 붙은 내 직관 기록</p></div>' +
      '<div class="seg" role="group" aria-label="보기 방식">' +
      '<button type="button" data-action="cal-view" data-view="calendar" class="' + (view === 'calendar' ? 'active' : '') + '" aria-pressed="' + (view === 'calendar' ? 'true' : 'false') + '">🗓 달력</button>' +
      '<button type="button" data-action="cal-view" data-view="list" class="' + (view === 'list' ? 'active' : '') + '" aria-pressed="' + (view === 'list' ? 'true' : 'false') + '">📋 목록</button>' +
      '</div></div>';

    if (view === 'list') {
      html += calendarListHtml();
      el.innerHTML = html;
      return;
    }
    ensureCalSelected();
    html += calendarGridHtml();
    html += dayPanelHtml();
    el.innerHTML = html;
  }

  function calendarGridHtml() {
    var y = state.calMonth.y, m = state.calMonth.m;
    var first = new Date(y, m - 1, 1);
    var daysInMonth = new Date(y, m, 0).getDate();
    var startWd = first.getDay();
    var totalCells = Math.ceil((startWd + daysInMonth) / 7) * 7;
    var gridStart = new Date(y, m - 1, 1 - startWd);
    var byDate = groupEntriesByDate();
    var today = todayStr();
    var html = '<section class="card cal-card">';
    html += '<div class="cal-toolbar">' +
      '<div class="cal-nav"><button class="icon-btn" type="button" data-action="cal-prev" aria-label="이전 달">‹</button><span class="cal-title">' + y + '년 ' + m + '월</span><button class="icon-btn" type="button" data-action="cal-next" aria-label="다음 달">›</button></div>' +
      '<button class="cal-today-btn" type="button" data-action="cal-today">오늘</button></div>';
    html += '<div class="cal-weekdays" aria-hidden="true">';
    WEEKDAYS.forEach(function (w, i) {
      html += '<span class="cal-wd' + (i === 0 ? ' sun' : (i === 6 ? ' sat' : '')) + '">' + w + '</span>';
    });
    html += '</div><div class="cal-grid">';
    for (var i = 0; i < totalCells; i++) {
      var d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      var ds = toDateStr(d);
      var out = d.getMonth() !== (m - 1);
      var wd = d.getDay();
      var isToday = ds === today;
      var sel = ds === state.calSelected;
      var list = byDate[ds] || [];
      var schGame = scheduleGameByDate(ds);
      var cls = 'cal-cell' + (out ? ' out' : '') + (wd === 0 ? ' sun' : '') + (wd === 6 ? ' sat' : '') + (isToday ? ' today' : '') + (sel ? ' selected' : '') + (schGame ? ' has-sch' : '');
      html += '<button type="button" class="' + cls + '" data-action="select-day" data-date="' + ds + '" aria-label="' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일' + (schGame ? ', 2027 ' + (schGame.home_away === '홈' ? '홈' : '원정') + ' vs ' + esc(schGame.opponent || '') : '') + (list.length ? ', 직관 ' + list.length + '경기' : '') + '"' + (sel ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>';
      html += '<span class="cal-daynum">' + d.getDate() + '</span>';
      if (schGame) {
        html += '<span class="sch-dot ' + (schGame.home_away === '홈' ? 'home' : 'away') + '" aria-hidden="true"></span>';
      }
      if (list.length === 1) {
        var sid = entryStickerId(list[0]);
        var onlyRes = entryResult(list[0]);
        html += '<span class="cal-sticker">' + suriSvg(sid, '', onlyRes) + '</span>';
      } else if (list.length) {
        html += '<span class="cal-badges">';
        list.slice(0, 2).forEach(function (e) {
          var r = entryResult(e);
          var meta = RESULT_META[r];
          html += '<span class="mini-badge res-' + meta.cls + '">' + meta.short + '</span>';
        });
        if (list.length > 2) html += '<span class="cal-more">+' + (list.length - 2) + '</span>';
        html += '</span>';
      }
      html += '</button>';
    }
    html += '</div>';
    html += '<div class="cal-legend"><span><img class="suri-svg legend-svg" src="./assets/svg/suri-win.svg" alt="">승리</span><span><img class="suri-svg legend-svg" src="./assets/svg/suri-loss.svg" alt="">패배</span><span><i class="lg-draw"></i>무승부</span><span><i class="lg-plan"></i>예정</span></div>';
    if (getSchedule()) {
      html += '<div class="cal-legend cal-legend-sch"><span>2027 일정</span><span><i class="sch-dot home"></i>홈(대전)</span><span><i class="sch-dot away"></i>원정</span></div>';
    }
    html += calQuickHtml();
    html += '</section>';
    return html;
  }

  /* 2027 시즌 월 바로가기 퀵 필 */
  function calQuickHtml() {
    var sch = getSchedule();
    if (!sch) return '';
    var idx = ensureScheduleIndex();
    if (!idx.dates.length) return '';
    var y = state.calMonth.y, m = state.calMonth.m;
    var opening = sch.opening_day || idx.dates[0];
    var od = parseDateStr(opening);
    var openYm = opening.slice(0, 7);
    var html = '<div class="cal-quick" role="group" aria-label="2027 시즌 월 바로가기">';
    html += '<button type="button" class="quick-pill quick-opening' + (y === od.getFullYear() && m === od.getMonth() + 1 ? ' active' : '') + '" data-action="cal-jump" data-date="' + esc(opening) + '">⚾ 2027 개막 (' + (od.getMonth() + 1) + '월)</button>';
    var months = {};
    idx.dates.forEach(function (ds) { months[ds.slice(0, 7)] = true; });
    Object.keys(months).sort().forEach(function (ym) {
      if (ym === openYm) return;
      var yy = Number(ym.slice(0, 4)), mm = Number(ym.slice(5, 7));
      html += '<button type="button" class="quick-pill' + (y === yy && m === mm ? ' active' : '') + '" data-action="cal-jump" data-ym="' + ym + '">' + mm + '월</button>';
    });
    html += '</div>';
    return html;
  }

  function dayMatchHtml(sch) {
    var t = teamMeta(resolveOpponentName(sch.opponent));
    var ha = sch.home_away === '홈' ? 'home' : 'away';
    var html = '<div class="day-match">';
    html += '<div class="dm-title"><span class="team-dot" style="background:' + t.color + '" aria-hidden="true">' + t.emoji + '</span><span>vs ' + esc(t.name) + '</span><span class="pill pill-' + ha + '">' + (ha === 'home' ? '🏠 홈' : '🚌 원정') + '</span>' + (sch.note ? '<span class="chip chip-soft">' + esc(sch.note) + '</span>' : '') + '</div>';
    html += '<div class="dm-sub">📍 ' + esc(sch.stadium || '') + ' · 2027 정규시즌' + (sch.dow ? ' · ' + esc(sch.dow) + '요일' : '') + '</div>';
    html += '</div>';
    return html;
  }

  function dayEntryHtml(e) {
    var r = entryResult(e);
    var meta = RESULT_META[r];
    var t = teamMeta(e.opponent);
    var hasScore = e.hanwhaScore !== null && e.oppScore !== null;
    var seat = seatText(e);
    var photos = (e.photoIds || []).filter(function (id) { return state.photos.has(id); });
    var html = '<button class="day-entry" type="button" data-action="open-detail" data-id="' + esc(e.id) + '">';
    html += resultStampHtml(r, 'sm', entryStickerId(e));
    html += '<span class="de-main"><span class="de-title"><span class="team-dot" style="width:22px;height:22px;font-size:11px;background:' + t.color + '" aria-hidden="true">' + t.emoji + '</span>vs ' + esc(e.opponent || '상대 미정') + ' <span class="pill pill-' + (e.homeAway === 'away' ? 'away' : 'home') + '">' + (e.homeAway === 'away' ? '원정' : '홈') + '</span></span>' +
      '<span class="de-sub">📍 ' + esc(e.stadium || '구장 미입력') + (seat ? ' · ' + esc(seat) : '') + (e.memo ? ' · ' + esc(e.memo.slice(0, 24)) : '') + '</span></span>';
    if (photos.length) {
      var p = state.photos.get(photos[0]);
      if (p) html += '<img class="de-thumb" src="' + p.dataUrl + '" alt="" data-action="open-photo" data-photo-id="' + esc(photos[0]) + '" data-entry-id="' + esc(e.id) + '">';
    }
    html += '<span class="de-score">' + (hasScore ? esc(e.hanwhaScore) + ' : ' + esc(e.oppScore) : 'vs') + '</span>';
    html += '</button>';
    return html;
  }

  function dayPanelHtml() {
    var sel = state.calSelected;
    if (!sel) {
      return '<section class="day-panel card" id="dayPanel"><p class="day-empty">' + suriSvg('home', '', '') + '<span>날짜를 누르면 그 날의 직관 기록을 볼 수 있어요.</span></p></section>';
    }
    var list = (groupEntriesByDate()[sel] || []);
    var sch = scheduleGameByDate(sel);
    var html = '<section class="day-panel card" id="dayPanel">';
    html += '<div class="day-head"><h3>' + fmtDateKorean(sel) + '</h3><button class="btn btn-sm btn-primary" type="button" data-action="add-for-date" data-date="' + sel + '">' + (sch ? '＋ 이 경기 직관 기록' : '＋ 직관 추가') + '</button></div>';
    if (sch) html += dayMatchHtml(sch);
    if (!list.length) {
      html += '<p class="day-empty">' + suriSvg('home', '', '') + '<span>' + (sch ? '이 날 직관을 미리 기록해 둘 수 있어요! 위 버튼을 누르면 상대·구장·날짜가 자동으로 채워져요.' : '이 날은 기록된 직관이 없어요. 위 버튼으로 바로 추가할 수 있어요!') + '</span></p>';
    } else {
      list.forEach(function (e) { html += dayEntryHtml(e); });
    }
    html += '</section>';
    return html;
  }

  function scrollDayPanelIntoView() {
    var panel = document.getElementById('dayPanel');
    if (panel && panel.scrollIntoView) {
      try { panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) { panel.scrollIntoView(); }
    }
  }

  function jumpCalendarToDate(date) {
    var d = parseDateStr(date);
    state.calView = 'calendar';
    state.prefs.calView = 'calendar';
    savePrefs();
    state.calMonth = { y: d.getFullYear(), m: d.getMonth() + 1 };
    state.calSelected = date;
    renderCalendar();
    scrollDayPanelIntoView();
  }

  function jumpCalendarToMonth(ym) {
    var y = Number(ym.slice(0, 4));
    var m = Number(ym.slice(5, 7));
    state.calMonth = { y: y, m: m };
    state.calSelected = firstScheduleDateInMonth(y, m);
    ensureCalSelected();
    renderCalendar();
    scrollDayPanelIntoView();
  }

  function calendarListHtml() {
    var list = sortEntries(state.entries, 'newest');
    if (!list.length) {
      return '<div class="card"><div class="empty-state">' + suriSvg('home', 'empty-suri', '') + '아직 직관 기록이 없어요.<br>첫 직관을 기록해 볼까요?</div></div>';
    }
    var html = '';
    var lastMonth = '';
    list.forEach(function (e) {
      var ym = e.date.slice(0, 7);
      if (ym !== lastMonth) {
        var d = parseDateStr(e.date);
        html += '<div class="month-label">' + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월</div>';
        lastMonth = ym;
      }
      html += entryCardHtml(e);
    });
    return html;
  }

  /* =========================================================
     11. 기록장
     ========================================================= */

  function filteredLogEntries() {
    var q = (state.logQuery || '').trim().toLowerCase();
    var f = state.logFilter || '전체';
    var list = state.entries.filter(function (e) {
      if (f !== '전체' && entryResult(e) !== f) return false;
      if (!q) return true;
      var hay = [e.opponent, e.stadium, e.hanwhaPitcher, e.oppPitcher, e.memo, e.foodNote, (e.foodTags || []).join(' '), e.seatZone, e.seatRow, e.seatNo].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    return sortEntries(list, state.logSort);
  }

  function logModeSegHtml() {
    var m = state.logMode === 'goods' ? 'goods' : 'entries';
    return '<div class="log-mode-row"><div class="seg log-mode-seg" role="group" aria-label="기록장 보기 방식">' +
      '<button type="button" data-action="log-mode" data-mode="entries" class="' + (m === 'entries' ? 'active' : '') + '" aria-pressed="' + (m === 'entries' ? 'true' : 'false') + '">📖 직관 기록</button>' +
      '<button type="button" data-action="log-mode" data-mode="goods" class="' + (m === 'goods' ? 'active' : '') + '" aria-pressed="' + (m === 'goods' ? 'true' : 'false') + '">🎁 굿즈</button>' +
      '</div></div>';
  }

  function goodsCollectionHtml() {
    var total = 0;
    var counts = {};
    state.goods.forEach(function (g) {
      total += Number(g.price) || 0;
      counts[g.category] = (counts[g.category] || 0) + 1;
    });
    var html = '<section class="card goods-summary"><span class="card-tape" aria-hidden="true"></span>';
    html += '<div class="goods-summary-top"><div><div class="gs-label">🎁 내 굿즈 컬렉션</div><div class="gs-total">' + fmtWon(total) + '</div><div class="gs-sub">' + state.goods.length + '개 아이템' + (state.goods.length ? ' · 컬렉션 가치 합계' : '') + '</div></div>';
    html += '<img class="suri-svg goods-suri" src="./assets/svg/suri-bread.svg" alt="식빵 수리" draggable="false"></div>';
    if (state.goods.length) {
      html += '<div class="goods-cat-row">';
      GOODS_CATS.forEach(function (c) {
        if (counts[c]) html += '<span class="chip chip-soft">' + esc(c) + ' ' + counts[c] + '</span>';
      });
      html += '</div>';
    }
    html += '<button class="btn btn-primary btn-block mt-8" type="button" data-action="add-goods">＋ 굿즈 추가</button>';
    html += '</section>';
    if (!state.goods.length) {
      html += '<div class="card"><div class="empty-state">' + suriSvg('bread', 'empty-suri sm', '') + '아직 등록한 굿즈가 없어요.<br>유니폼·응원용품·키링을 모아 보세요!<br><span class="hint">유니폼으로 등록하면 직관 기록의 착용 유니폼 칩에도 떠요</span></div></div>';
      return html;
    }
    var list = state.goods.slice().sort(function (a, b) {
      var da = a.purchaseDate || a.createdAt || '';
      var db = b.purchaseDate || b.createdAt || '';
      if (da !== db) return da < db ? 1 : -1;
      return 0;
    });
    html += '<div class="goods-grid">';
    list.forEach(function (g) {
      var p = g.photoId && state.photos.get(g.photoId);
      html += '<article class="goods-card" data-action="edit-goods" data-id="' + esc(g.id) + '" tabindex="0" role="button" aria-label="' + esc(g.name) + ' 굿즈 수정">' +
        '<div class="goods-thumb">' + (p ? '<img src="' + p.dataUrl + '" alt="' + esc(g.name) + ' 사진" loading="lazy">' : '<span class="goods-ph" aria-hidden="true">🎁</span>') + '<span class="goods-cat">' + esc(g.category) + '</span></div>' +
        '<div class="goods-info"><div class="goods-name">' + esc(g.name) + '</div><div class="goods-price">' + fmtWon(g.price) + '</div>' +
        (g.purchaseDate ? '<div class="goods-date">📅 ' + esc(g.purchaseDate) + '</div>' : '') +
        (g.memo ? '<div class="goods-memo">' + esc(g.memo) + '</div>' : '') +
        '</div>' +
        '<button class="goods-del" type="button" data-action="delete-goods" data-id="' + esc(g.id) + '" aria-label="' + esc(g.name) + ' 삭제">✕</button>' +
        '</article>';
    });
    html += '</div>';
    return html;
  }

  function renderLog() {
    var el = $('#view-log');
    if (!el) return;
    var counts = resultCounts(state.entries);
    var isGoods = state.logMode === 'goods';
    var html = '<div class="page-head"><div><h1 class="page-title">' + (isGoods ? '🎁 굿즈 컬렉션' : '📖 기록장') + '</h1><p class="page-sub">' + (isGoods ? '내가 모은 이글스 굿즈를 정리해 봐요' : '모은 직관을 한 장씩 넘겨 봐요') + '</p></div></div>';
    html += logModeSegHtml();
    if (isGoods) {
      el.innerHTML = html + goodsCollectionHtml();
      return;
    }
    html += '<div class="log-top">' +
      '<span class="stat-pill">전체 <b>' + state.entries.length + '</b></span>' +
      '<span class="stat-pill win">승 <b>' + counts['승'] + '</b></span>' +
      '<span class="stat-pill draw">무 <b>' + counts['무'] + '</b></span>' +
      '<span class="stat-pill lose">패 <b>' + counts['패'] + '</b></span>' +
      (counts['예정'] ? '<span class="stat-pill">예정 <b>' + counts['예정'] + '</b></span>' : '') +
      '</div>';
    html += '<div class="search-wrap"><span class="search-ico" aria-hidden="true">🔍</span><input class="search-input" id="logSearch" type="search" placeholder="상대, 구장, 선발, 먹거리, 메모 검색" value="' + esc(state.logQuery) + '" autocomplete="off" aria-label="기록 검색"></div>';
    html += '<div class="chip-row" id="logFilters" role="group" aria-label="결과 필터">';
    ['전체', '승', '무', '패', '예정'].forEach(function (f) {
      html += '<button type="button" class="chip-btn' + (state.logFilter === f ? ' selected' : '') + '" data-action="log-filter" data-filter="' + f + '" aria-pressed="' + (state.logFilter === f ? 'true' : 'false') + '">' + f + '</button>';
    });
    html += '</div>';
    html += '<div class="log-tools"><span id="logCount"></span><button class="sort-btn" type="button" data-action="log-sort">' + (state.logSort === 'newest' ? '↓ 최신순' : '↑ 오래된순') + '</button></div>';
    html += '<div id="logListWrap"></div>';
    el.innerHTML = html;
    renderLogList();
  }

  function renderLogList() {
    var wrap = $('#logListWrap');
    if (!wrap) return;
    var list = filteredLogEntries();
    var total = state.entries.length;
    var countEl = $('#logCount');
    if (countEl) countEl.textContent = (state.logFilter === '전체' && !state.logQuery.trim()) ? '전체 ' + total + '개 기록' : total + '개 중 ' + list.length + '개';
    if (!list.length) {
      wrap.innerHTML = total === 0
        ? '<div class="card"><div class="empty-state">' + suriSvg('home', 'empty-suri', '') + '아직 직관 기록이 없어요.<br>오른쪽 아래 <b>＋ 직관 기록</b>으로 첫 기록을 남겨 보세요!</div></div>'
        : '<div class="card"><div class="empty-state"><span class="empty-emoji">🔍</span>조건에 맞는 기록이 없어요.<br>검색어나 필터를 바꿔 보세요.</div></div>';
      return;
    }
    var html = '';
    var showMonths = state.logFilter === '전체' && !state.logQuery.trim();
    var lastMonth = '';
    list.forEach(function (e) {
      if (showMonths) {
        var ym = e.date.slice(0, 7);
        if (ym !== lastMonth) {
          var d = parseDateStr(e.date);
          html += '<div class="month-label">' + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월</div>';
          lastMonth = ym;
        }
      }
      html += entryCardHtml(e);
    });
    wrap.innerHTML = html;
  }

  /* =========================================================
     12. 승률 · 통계
     ========================================================= */

  function computeStreak(completedAsc) {
    if (!completedAsc.length) return { type: 'none', n: 0 };
    var last = entryResult(completedAsc[completedAsc.length - 1]);
    if (last === '무') return { type: 'draw', n: 1 };
    var n = 0;
    for (var i = completedAsc.length - 1; i >= 0; i--) {
      if (entryResult(completedAsc[i]) === last) n++; else break;
    }
    return { type: last === '승' ? 'win' : 'lose', n: n };
  }

  function bucketAdd(bucket, r) {
    bucket.total++;
    if (r === '승') bucket.w++;
    else if (r === '무') bucket.d++;
    else if (r === '패') bucket.l++;
    else bucket.planned++;
  }

  function bucketRate(b) {
    var dec = b.w + b.l;
    return dec > 0 ? b.w / dec : null;
  }

  function barRowsHtml(map, kind) {
    var keys = Object.keys(map).sort(function (a, b) {
      if (map[b].total !== map[a].total) return map[b].total - map[a].total;
      var ra = bucketRate(map[a]); var rb = bucketRate(map[b]);
      return (rb === null ? -1 : rb) - (ra === null ? -1 : ra);
    });
    return keys.map(function (k) {
      var b = map[k];
      var rate = bucketRate(b);
      var pct = rate !== null ? Math.round(rate * 100) : 0;
      var nameHtml;
      if (kind === 'opponent') {
        var t = teamMeta(k);
        nameHtml = '<span class="team-dot" style="width:20px;height:20px;font-size:11px;background:' + t.color + '" aria-hidden="true">' + t.emoji + '</span><span class="nm">' + esc(t.short) + '</span>';
      } else {
        nameHtml = '<span class="nm">' + esc(k) + '</span>';
      }
      return '<div class="sb-row"><div class="sb-head"><span class="sb-name">' + nameHtml + '</span>' +
        '<span class="sb-val"><b>' + fmtPct(rate) + '</b> · ' + b.total + '경기 ' + b.w + '승 ' + b.d + '무 ' + b.l + '패</span></div>' +
        '<div class="sb-track"><div class="sb-fill" style="width:' + pct + '%"></div></div></div>';
    }).join('');
  }

  function splitRowHtml(label, emoji, b, blue) {
    var rate = bucketRate(b);
    var pct = rate !== null ? Math.round(rate * 100) : 0;
    return '<div class="split-row"><div class="split-head"><b>' + emoji + ' ' + label + '</b><span>' + b.total + '경기 · ' + b.w + '승 ' + b.d + '무 ' + b.l + '패 · 승률 <b>' + fmtPct(rate) + '</b></span></div>' +
      '<div class="bar-track"><div class="bar-fill' + (blue ? ' blue' : '') + '" style="width:' + pct + '%"></div></div></div>';
  }

  function mateBuckets(entries) {
    var map = {};
    (entries || []).forEach(function (e) {
      var mates = Array.isArray(e.mates) ? e.mates : [];
      mates.forEach(function (m) {
        if (!m) return;
        if (!map[m]) map[m] = { total: 0, w: 0, d: 0, l: 0, planned: 0 };
        bucketAdd(map[m], entryResult(e));
      });
    });
    return map;
  }

  function uniformBuckets(entries) {
    var map = {};
    (entries || []).forEach(function (e) {
      var u = e.uniform ? String(e.uniform).trim() : '';
      if (!u) return;
      if (!map[u]) map[u] = { total: 0, w: 0, d: 0, l: 0, planned: 0 };
      bucketAdd(map[u], entryResult(e));
    });
    return map;
  }

  function breakdownCardHtml(title, map, emptyMsg) {
    var keys = Object.keys(map);
    var html = '<section class="card"><h2 class="section-title" style="margin-bottom:12px">' + title + '</h2>';
    if (!keys.length) html += '<div class="inline-empty">' + suriSvg('home', 'empty-suri sm', '') + '<span>' + emptyMsg + '</span></div>';
    else html += barRowsHtml(map, 'plain');
    html += '</section>';
    return html;
  }

  function ledgerSummary(entries) {
    var total = 0, expEntries = 0;
    var byMonth = {}, byCat = {};
    (entries || []).forEach(function (e) {
      var t = entryExpenseTotal(e);
      if (!t) return;
      expEntries++;
      total += t;
      var ym = (e.date || '').slice(0, 7) || '날짜 미상';
      byMonth[ym] = (byMonth[ym] || 0) + t;
      EXPENSE_CATS.forEach(function (c) {
        var v = e.expenses ? Number(e.expenses[c.key]) || 0 : 0;
        if (v > 0) byCat[c.key] = (byCat[c.key] || 0) + v;
      });
    });
    return { total: total, expEntries: expEntries, avg: expEntries ? Math.round(total / expEntries) : 0, byMonth: byMonth, byCat: byCat };
  }

  function ledgerCardHtml(entries) {
    var s = ledgerSummary(entries);
    var html = '<section class="card ledger-card"><h2 class="section-title">💸 가계부 요약</h2>';
    if (!s.expEntries) {
      html += '<div class="inline-empty">' + suriSvg('chimaek', 'empty-suri sm', '') + '<span>직관 기록에 <b>오늘 쓴 비용</b>을 적으면<br>여기에 총지출·월별·항목별 가계부가 모여요.</span></div></section>';
      return html;
    }
    html += '<div class="ledger-totals">';
    html += '<div class="ledger-tile main"><span class="lt-label">총 지출</span><b class="lt-val">' + fmtWon(s.total) + '</b></div>';
    html += '<div class="ledger-tile"><span class="lt-label">경기당 평균</span><b class="lt-val">' + fmtWon(s.avg) + '</b><span class="lt-sub">지출 기록 ' + s.expEntries + '경기 기준</span></div>';
    html += '</div>';

    var months = Object.keys(s.byMonth).sort();
    var maxM = 1;
    months.forEach(function (k) { if (s.byMonth[k] > maxM) maxM = s.byMonth[k]; });
    html += '<h3 class="ledger-sub">📅 월별 지출</h3>';
    months.forEach(function (ym) {
      var v = s.byMonth[ym];
      var pct = Math.max(4, Math.round(v / maxM * 100));
      var label = /^\d{4}-\d{2}$/.test(ym) ? (ym.slice(0, 4) + '.' + ym.slice(5, 7)) : ym;
      html += '<div class="ledger-row"><div class="ledger-row-head"><span class="lr-label">' + esc(label) + '</span><b class="lr-val">' + fmtWon(v) + '</b></div><div class="bar-track ledger-track"><div class="bar-fill" style="width:' + pct + '%"></div></div></div>';
    });

    var cats = EXPENSE_CATS.filter(function (c) { return s.byCat[c.key]; }).sort(function (a, b) { return s.byCat[b.key] - s.byCat[a.key]; });
    var maxC = 1;
    cats.forEach(function (c) { if (s.byCat[c.key] > maxC) maxC = s.byCat[c.key]; });
    html += '<h3 class="ledger-sub">🏷️ 항목별 지출</h3>';
    cats.forEach(function (c) {
      var v = s.byCat[c.key];
      var pct = Math.max(4, Math.round(v / maxC * 100));
      var share = Math.round(v / s.total * 100);
      html += '<div class="ledger-row"><div class="ledger-row-head"><span class="lr-label">' + c.emoji + ' ' + esc(c.label) + '</span><span class="lr-right"><span class="lr-share">' + share + '%</span><b class="lr-val">' + fmtWon(v) + '</b></span></div><div class="bar-track ledger-track"><div class="bar-fill' + (c.key === 'goods' ? ' yellow' : (c.key === 'transport' ? ' blue' : '')) + '" style="width:' + pct + '%"></div></div></div>';
    });
    html += '</section>';
    return html;
  }

  function renderStats() {
    var el = $('#view-stats');
    if (!el) return;
    var entries = state.entries;
    var counts = resultCounts(entries);
    var completed = entries.filter(function (e) { var r = entryResult(e); return r === '승' || r === '패' || r === '무'; });
    var completedAsc = completed.slice().sort(compareDateAsc);
    var decided = counts['승'] + counts['패'];
    var rate = decided > 0 ? counts['승'] / decided : null;
    var totalCompleted = completed.length;

    var html = '<div class="page-head"><div><h1 class="page-title">📊 승률 · 통계</h1><p class="page-sub">직관 가면 이기는 비율, 얼마나 될까?</p></div></div>';

    if (!entries.length) {
      html += '<div class="card"><div class="empty-state">' + suriSvg('home', 'empty-suri', '') + '통계를 보여 드리려면 직관 기록이 필요해요.<br><b>＋ 직관 기록</b>으로 첫 경기를 남겨 보세요!</div></div>';
      el.innerHTML = html;
      return;
    }

    /* 도넛 차트 */
    var C = 2 * Math.PI * 54;
    var segs = [
      { n: counts['승'], color: '#FF6B2B' },
      { n: counts['무'], color: '#FFD166' },
      { n: counts['패'], color: '#7C97B8' }
    ];
    var offset = 0;
    var circles = '<circle cx="60" cy="60" r="54" fill="none" stroke="#FFE3D1" stroke-width="20"/>';
    if (totalCompleted > 0) {
      segs.forEach(function (s) {
        if (!s.n) return;
        var len = C * s.n / totalCompleted;
        circles += '<circle cx="60" cy="60" r="54" fill="none" stroke="' + s.color + '" stroke-width="20" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '"/>';
        offset += len;
      });
    }
    html += '<section class="card stats-hero">';
    if (rate !== null && rate >= 0.5) html += suriSvg('win', 'hero-corner-suri', '승리의 수리');
    html += '<div class="donut-wrap"><svg viewBox="0 0 120 120" aria-hidden="true">' + circles + '</svg><div class="donut-center"><span class="dc-pct">' + fmtPct(rate) + '</span><span class="dc-label">직관 승률</span></div></div>';
    html += '<div class="legend"><span class="legend-item"><i class="legend-dot lg-win"></i>승 <b>' + counts['승'] + '</b></span><span class="legend-item"><i class="legend-dot lg-draw"></i>무 <b>' + counts['무'] + '</b></span><span class="legend-item"><i class="legend-dot lg-lose"></i>패 <b>' + counts['패'] + '</b></span>' + (counts['예정'] ? '<span class="legend-item"><i class="legend-dot lg-plan"></i>예정 <b>' + counts['예정'] + '</b></span>' : '') + '</div>';

    var seasonRate = state.games && state.games.standings ? Number(state.games.standings.winRate) : NaN;
    if (rate !== null && !isNaN(seasonRate)) {
      var diff = rate - seasonRate;
      var diffTxt = (diff >= 0 ? '+' : '−') + Math.abs(diff).toFixed(3);
      html += '<div class="compare-row"><span class="compare-chip">🦅 한화 시즌 승률 <b>' + fmtRate(seasonRate) + '</b></span><span class="compare-chip">📖 내 직관 승률 <b>' + fmtRate(rate) + '</b></span><span class="compare-chip">차이 <b>' + diffTxt + '</b></span></div>';
    }
    html += '<p class="stats-hero-note">승률 = 승 ÷ (승 + 패) · 무승부와 예정 경기는 제외했어요</p></section>';

    /* 시즌 리캡 카드 저장 */
    html += '<div class="recap-cta"><button class="btn btn-primary btn-block" type="button" data-action="recap-card">✨ 시즌 리캡 카드 저장</button><p class="recap-cta-note">승률·연속 기록·최애 구장·총지출을 1080×1350 PNG 한 장으로!</p></div>';

    /* 구장/상대 집계 */
    var stadiums = {};
    var opps = {};
    var ha = {
      home: { total: 0, w: 0, d: 0, l: 0, planned: 0 },
      away: { total: 0, w: 0, d: 0, l: 0, planned: 0 }
    };
    entries.forEach(function (e) {
      var r = entryResult(e);
      var stName = e.stadium || '구장 미입력';
      if (!stadiums[stName]) stadiums[stName] = { total: 0, w: 0, d: 0, l: 0, planned: 0 };
      bucketAdd(stadiums[stName], r);
      var opName = e.opponent || '상대 미정';
      if (!opps[opName]) opps[opName] = { total: 0, w: 0, d: 0, l: 0, planned: 0 };
      bucketAdd(opps[opName], r);
      bucketAdd(ha[e.homeAway === 'away' ? 'away' : 'home'], r);
    });

    var oppKeys = Object.keys(opps);
    var topOpp = null, topWinOpp = null;
    oppKeys.forEach(function (k) {
      if (!topOpp || opps[k].total > opps[topOpp].total) topOpp = k;
      if (opps[k].w > 0 && (!topWinOpp || opps[k].w > opps[topWinOpp].w)) topWinOpp = k;
    });

    /* 요약 타일 */
    html += '<div class="stat-grid">';
    html += '<div class="stat-tile"><div class="st-emoji" aria-hidden="true">📖</div><div class="st-label">총 직관</div><div class="st-val">' + entries.length + '경기</div><div class="st-sub">결과 기록 ' + totalCompleted + (counts['예정'] ? ' · 예정 ' + counts['예정'] : '') + '</div></div>';
    html += '<div class="stat-tile"><div class="st-emoji" aria-hidden="true">🏟️</div><div class="st-label">다녀온 구장</div><div class="st-val">' + Object.keys(stadiums).length + '곳</div><div class="st-sub">' + esc(Object.keys(stadiums).slice(0, 2).join(', ') || '—') + (Object.keys(stadiums).length > 2 ? ' 외' : '') + '</div></div>';
    html += '<div class="stat-tile"><div class="st-emoji" aria-hidden="true">❤️</div><div class="st-label">최다 직관 상대</div><div class="st-val">' + (topOpp ? esc(teamMeta(topOpp).short) : '—') + '</div><div class="st-sub">' + (topOpp ? opps[topOpp].total + '번 만났어요' : '기록 없음') + '</div></div>';
    html += '<div class="stat-tile"><div class="st-emoji" aria-hidden="true">🏆</div><div class="st-label">최다 승리 상대</div><div class="st-val">' + (topWinOpp ? esc(teamMeta(topWinOpp).short) : '—') + '</div><div class="st-sub">' + (topWinOpp ? opps[topWinOpp].w + '승 챙겼어요' : '아직 없어요') + '</div></div>';
    html += '</div>';

    /* 연속 기록 */
    var streak = computeStreak(completedAsc);
    var sEmoji = '⚾', sBig = '아직 결과가 없어요', sSuri = 'home';
    if (streak.type === 'win') { sBig = streak.n + '연승 중!'; sSuri = 'win'; }
    else if (streak.type === 'lose') { sBig = streak.n + '연패 중…'; sSuri = 'loss'; }
    else if (streak.type === 'draw') { sEmoji = '🤝'; sBig = '최근 경기는 무승부'; sSuri = 'cheerleader'; }
    var last5 = completedAsc.slice(-5).map(function (e) { return entryResult(e) === '승' ? 'W' : (entryResult(e) === '패' ? 'L' : 'D'); });
    var sVisual = suriSvg(sSuri, 'streak-suri', '수리 스티커');
    html += '<section class="card streak-card">' + sVisual + '<div class="streak-text"><div class="streak-label">현재 연속 기록</div><div class="streak-big">' + sBig + '</div><div class="streak-sub">최근 5경기 ' + (last5.length ? formDotsHtml(last5, true) : '—') + '</div></div></section>';

    /* 홈 vs 원정 */
    html += '<section class="card"><h2 class="section-title" style="margin-bottom:12px">🏠 홈 vs 🚌 원정</h2>' +
      splitRowHtml('홈', '🏠', ha.home, false) +
      splitRowHtml('원정', '🚌', ha.away, true) +
      '</section>';

    /* 메이트별 · 유니폼별 승률 */
    html += breakdownCardHtml('👥 메이트별 승률', mateBuckets(entries), '직관 기록에 <b>함께 간 사람</b>을 적으면 여기에 메이트별 승률이 모여요. 기록을 수정해 메이트를 골라 보세요!');
    html += breakdownCardHtml('👕 유니폼별 승률', uniformBuckets(entries), '직관 기록에 <b>착용 유니폼</b>을 고르면 여기에 유니폼별 승률이 모여요. 어떤 유니폼이 이기는지 확인해 보세요!');

    /* 가계부 요약 */
    html += ledgerCardHtml(entries);

    /* 구장별 */
    html += '<section class="card"><h2 class="section-title" style="margin-bottom:12px">🏟️ 구장별 승률</h2>' + barRowsHtml(stadiums, 'stadium') + '</section>';

    /* 상대팀별 */
    html += '<section class="card"><h2 class="section-title" style="margin-bottom:12px">⚔️ 상대팀별 승률</h2>' + barRowsHtml(opps, 'opponent') + '</section>';

    html += '<p class="note-text">무승부는 승률 계산에서 빠져요 (KBO 방식). 예정 경기는 개수에만 포함돼요.</p>';
    el.innerHTML = html;
  }

  /* =========================================================
     13. 오버레이 · 토스트 · 확인창
     ========================================================= */

  var toastTimer = null;

  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function syncBodyScrollLock() {
    var anyOpen = !!document.querySelector('.overlay.open') || $('#lightbox').classList.contains('open');
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function openOverlay(sel) {
    var el = $(sel);
    if (el) el.classList.add('open');
    syncBodyScrollLock();
  }

  function closeOverlay(sel) {
    var el = $(sel);
    if (el) el.classList.remove('open');
    syncBodyScrollLock();
  }

  var confirmResolver = null;

  function showConfirm(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      confirmResolver = resolve;
      $('#confirmTitle').textContent = opts.title || '확인';
      $('#confirmMsg').textContent = opts.message || '';
      $('#confirmOk').textContent = opts.confirmText || '확인';
      $('#confirmCancel').textContent = opts.cancelText || '취소';
      $('#confirmOk').className = 'btn ' + (opts.danger ? 'btn-danger' : 'btn-primary');
      $('#confirmOverlay').classList.add('open');
    });
  }

  function settleConfirm(val) {
    $('#confirmOverlay').classList.remove('open');
    var r = confirmResolver;
    confirmResolver = null;
    if (r) r(val);
  }

  /* =========================================================
     14. 사진 라이트박스
     ========================================================= */

  function openLightbox(entryId, photoId) {
    var e = findEntry(entryId);
    if (!e) return;
    var ids = (e.photoIds || []).filter(function (id) { return state.photos.has(id); });
    if (!ids.length) return;
    var idx = ids.indexOf(photoId);
    if (idx < 0) idx = 0;
    state.lightbox = {
      photos: ids.map(function (id) { return state.photos.get(id).dataUrl; }),
      index: idx
    };
    renderLightbox();
    $('#lightbox').classList.add('open');
    syncBodyScrollLock();
  }

  function renderLightbox() {
    var lb = state.lightbox;
    if (!lb.photos.length) return;
    $('#lightboxImg').src = lb.photos[lb.index];
    $('#lightboxCount').textContent = (lb.index + 1) + ' / ' + lb.photos.length;
    var multi = lb.photos.length > 1;
    $('.lightbox-nav.prev').classList.toggle('hidden', !multi);
    $('.lightbox-nav.next').classList.toggle('hidden', !multi);
  }

  function stepLightbox(delta) {
    var lb = state.lightbox;
    if (!lb.photos.length) return;
    lb.index = (lb.index + delta + lb.photos.length) % lb.photos.length;
    renderLightbox();
  }

  function closeLightbox() {
    $('#lightbox').classList.remove('open');
    $('#lightboxImg').removeAttribute('src');
    state.lightbox = { photos: [], index: 0 };
    syncBodyScrollLock();
  }

  /* =========================================================
     15. 직관 기록 편집 시트
     ========================================================= */

  function fillStadiumSelect() {
    var sel = $('#edStadium');
    if (!sel) return;
    sel.innerHTML = STADIUMS.map(function (st) {
      return '<option value="' + esc(st.name) + '">' + esc(st.name) + (st.home ? ' (홈)' : '') + '</option>';
    }).join('');
  }

  function setStadiumValue(name) {
    var sel = $('#edStadium');
    var exists = STADIUMS.some(function (st) { return st.name === name; });
    if (!exists && name) {
      var opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      sel.appendChild(opt);
    }
    sel.value = name || STADIUMS[0].name;
  }

  function renderOpponentChips() {
    var wrap = $('#edOpponents');
    if (!wrap) return;
    var cur = state.editing ? state.editing.draft.opponent : '';
    wrap.innerHTML = TEAMS.map(function (t) {
      var on = t.name === cur;
      return '<button type="button" class="chip-btn' + (on ? ' selected' : '') + '" data-opp="' + esc(t.name) + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span aria-hidden="true">' + t.emoji + '</span>' + esc(t.short) + '</button>';
    }).join('');
  }

  function renderHomeAwaySeg() {
    var cur = state.editing ? (state.editing.draft.homeAway === 'away' ? 'away' : 'home') : 'home';
    $all('#edHomeAway [data-ha]').forEach(function (b) {
      var on = b.getAttribute('data-ha') === cur;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderFoodChips() {
    var wrap = $('#edFoodTags');
    if (!wrap || !state.editing) return;
    var sel = state.editing.draft.foodTags || [];
    var pool = state.foodPool.slice();
    sel.forEach(function (t) { if (pool.indexOf(t) === -1) pool.push(t); });
    wrap.innerHTML = pool.map(function (tag) {
      var on = sel.indexOf(tag) !== -1;
      return '<button type="button" class="chip-btn' + (on ? ' selected soft' : '') + '" data-food="' + esc(tag) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '✓ ' : '') + esc(tag) + '</button>';
    }).join('');
  }

  /* v2: 함께 간 사람(메이트) 칩 — 여러 명 선택 가능 */
  function renderMateChips() {
    var wrap = $('#edMates');
    if (!wrap || !state.editing) return;
    var sel = state.editing.draft.mates || [];
    var pool = MATE_PRESETS.slice();
    sel.forEach(function (m) { if (pool.indexOf(m) === -1) pool.push(m); });
    wrap.innerHTML = pool.map(function (name) {
      var on = sel.indexOf(name) !== -1;
      return '<button type="button" class="chip-btn' + (on ? ' selected' : '') + '" data-mate="' + esc(name) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '✓ ' : '') + esc(name) + '</button>';
    }).join('');
  }

  function addCustomMate() {
    if (!state.editing) return;
    var inp = $('#edMateCustom');
    var v = inp.value.trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!v) return;
    var arr = state.editing.draft.mates || [];
    if (arr.indexOf(v) === -1 && arr.length < 10) arr.push(v);
    state.editing.draft.mates = arr;
    inp.value = '';
    renderMateChips();
  }

  /* v2: 착용 유니폼 칩 — 기본 프리셋 + 굿즈 컬렉션의 '유니폼' 아이템 */
  function renderUniformChips() {
    var wrap = $('#edUniform');
    if (!wrap || !state.editing) return;
    var cur = state.editing.draft.uniform || '';
    var pool = UNIFORM_PRESETS.slice();
    var goodsUniforms = {};
    state.goods.forEach(function (g) {
      if (g.category === '유니폼' && g.name && pool.indexOf(g.name) === -1) {
        pool.push(g.name);
        goodsUniforms[g.name] = true;
      }
    });
    if (cur && pool.indexOf(cur) === -1) pool.push(cur);
    wrap.innerHTML = pool.map(function (name) {
      var on = name === cur;
      return '<button type="button" class="chip-btn' + (on ? ' selected' : '') + '" data-uniform="' + esc(name) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '✓ ' : '') + (goodsUniforms[name] ? '🎽 ' : '') + esc(name) + '</button>';
    }).join('');
  }

  function addCustomUniform() {
    if (!state.editing) return;
    var inp = $('#edUniformCustom');
    var v = inp.value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!v) return;
    state.editing.draft.uniform = v;
    inp.value = '';
    renderUniformChips();
  }

  /* v2: 오늘 쓴 비용 입력 읽기 · 합계 라벨 */
  function readExpenseInputs() {
    var out = {};
    EXPENSE_CATS.forEach(function (c) {
      var inp = document.querySelector('#entryForm [data-exp="' + c.key + '"]');
      out[c.key] = inp ? parseWonInput(inp.value) : 0;
    });
    return normalizeExpenses(out);
  }

  function updateExpenseTotalLabel() {
    var label = $('#edExpenseTotalLabel');
    if (!label) return;
    label.textContent = fmtWon(entryExpenseTotal({ expenses: readExpenseInputs() }));
  }

  function fillExpenseInputs(exp) {
    var e = normalizeExpenses(exp);
    EXPENSE_CATS.forEach(function (c) {
      var inp = document.querySelector('#entryForm [data-exp="' + c.key + '"]');
      if (inp) inp.value = e[c.key] > 0 ? String(e[c.key]) : '';
    });
    updateExpenseTotalLabel();
  }

  function renderEditorPhotos() {
    var wrap = $('#edPhotos');
    if (!wrap || !state.editing) return;
    wrap.innerHTML = state.editing.photos.map(function (p, i) {
      return '<div class="photo-thumb"><img src="' + p.dataUrl + '" alt="첨부 사진 ' + (i + 1) + '"><button type="button" class="photo-remove" data-remove-photo="' + i + '" aria-label="사진 ' + (i + 1) + ' 삭제">✕</button></div>';
    }).join('');
  }

  function updateResultPreview() {
    var a = parseScoreInput($('#edHanwhaScore').value);
    var b = parseScoreInput($('#edOppScore').value);
    var r = resultFromScores(a, b);
    var meta = RESULT_META[r];
    var prev = $('#edResultPreview');
    if (prev) {
      prev.className = 'result-sticker sm res-' + meta.cls;
      prev.textContent = meta.label;
    }
    if (state.editing) {
      state.editing.draft.hanwhaScore = a;
      state.editing.draft.oppScore = b;
      if (state.editing.stickerAuto) renderStickerGrid();
    }
  }

  /* 수리 스티커팩 그리드 */
  function renderStickerGrid() {
    var wrap = $('#edStickers');
    if (!wrap || !state.editing) return;
    var ed = state.editing;
    var fallback = defaultStickerFor(entryResult(ed.draft));
    var cur = ed.stickerAuto ? fallback : (stickerById(ed.draft.sticker) ? ed.draft.sticker : fallback);
    wrap.innerHTML = SURI_STICKERS.map(function (st) {
      var on = st.id === cur;
      return '<button type="button" class="sticker-btn' + (on ? ' selected' : '') + '" data-sticker="' + st.id + '" aria-pressed="' + (on ? 'true' : 'false') + '"><img src="' + SURI_BASE + st.file + '" alt="" draggable="false"><span>' + esc(st.name) + '</span></button>';
    }).join('');
    var autoBtn = $('#edStickerAuto');
    if (autoBtn) autoBtn.setAttribute('aria-pressed', ed.stickerAuto ? 'true' : 'false');
  }

  function openEditor(opts) {
    opts = opts || {};
    var draft;
    var mode = 'new';
    var entryId = null;
    var photos = [];
    if (opts.entryId) {
      var found = findEntry(opts.entryId);
      if (!found) { toast('기록을 찾을 수 없어요'); return; }
      mode = 'edit';
      entryId = found.id;
      draft = normalizeEntry(found);
      photos = (draft.photoIds || []).filter(function (id) { return state.photos.has(id); }).map(function (id) {
        var p = state.photos.get(id);
        return { id: p.id, dataUrl: p.dataUrl, createdAt: p.createdAt, isNew: false };
      });
    } else {
      draft = normalizeEntry(Object.assign({
        id: uid('e'),
        date: todayStr(),
        stadium: STADIUMS[0].name,
        homeAway: 'home'
      }, opts.prefill || {}));
    }
    state.editing = { mode: mode, entryId: entryId, draft: draft, photos: photos, removedPhotoIds: [], stickerAuto: !draft.sticker };

    $('#editorTitle').textContent = mode === 'edit' ? '직관 기록 수정' : '새 직관 기록';
    $('#edDeleteBtn').classList.toggle('hidden', mode !== 'edit');

    $('#edDate').value = draft.date || todayStr();
    $('#edHanwhaPitcher').value = draft.hanwhaPitcher || '';
    $('#edOppPitcher').value = draft.oppPitcher || '';
    $('#edSeatZone').value = draft.seatZone || '';
    $('#edSeatRow').value = draft.seatRow || '';
    $('#edSeatNo').value = draft.seatNo || '';
    $('#edHanwhaScore').value = draft.hanwhaScore !== null ? String(draft.hanwhaScore) : '';
    $('#edOppScore').value = draft.oppScore !== null ? String(draft.oppScore) : '';
    $('#edFoodNote').value = draft.foodNote || '';
    $('#edMemo').value = draft.memo || '';
    $('#edFoodCustom').value = '';
    $('#edMateCustom').value = '';
    $('#edUniformCustom').value = '';
    $('#edPhotoStatus').textContent = '';
    setStadiumValue(draft.stadium || STADIUMS[0].name);
    renderOpponentChips();
    renderHomeAwaySeg();
    renderStickerGrid();
    renderFoodChips();
    renderMateChips();
    renderUniformChips();
    fillExpenseInputs(draft.expenses);
    var expDetails = $('#edExpenseDetails');
    if (expDetails) expDetails.open = entryExpenseTotal(draft) > 0;
    renderEditorPhotos();
    updateResultPreview();
    openOverlay('#editorOverlay');
    var body = $('#entryForm');
    if (body) body.scrollTop = 0;
  }

  function closeEditor() {
    state.editing = null;
    closeOverlay('#editorOverlay');
  }

  async function handlePhotoFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    var status = $('#edPhotoStatus');
    var added = 0, failed = 0;
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!f || !f.type || f.type.indexOf('image/') !== 0) { failed++; continue; }
      if (status) status.textContent = '사진을 압축하는 중… (' + (i + 1) + '/' + files.length + ')';
      try {
        var dataUrl = await compressImage(f);
        if (state.editing && dataUrl) {
          state.editing.photos.push({ id: uid('p'), dataUrl: dataUrl, createdAt: new Date().toISOString(), isNew: true });
          added++;
          renderEditorPhotos();
        }
      } catch (err) {
        console.warn('photo compress failed', err);
        failed++;
      }
    }
    var statusNow = $('#edPhotoStatus');
    if (statusNow) {
      statusNow.textContent = added ? ('사진 ' + added + '장을 추가했어요' + (failed ? ' (실패 ' + failed + '장)' : '')) : '사진을 불러오지 못했어요';
    }
    if (!added && failed) toast('사진을 불러오지 못했어요. 다른 사진으로 다시 시도해 주세요');
  }

  function addCustomFood() {
    if (!state.editing) return;
    var inp = $('#edFoodCustom');
    var v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v) return;
    if (v.length > 16) v = v.slice(0, 16);
    if (state.foodPool.indexOf(v) === -1) state.foodPool.push(v);
    if (state.editing.draft.foodTags.indexOf(v) === -1) state.editing.draft.foodTags.push(v);
    inp.value = '';
    renderFoodChips();
  }

  async function saveEntryFromForm() {
    var ed = state.editing;
    if (!ed) return;
    var draft = ed.draft;
    var date = $('#edDate').value;
    if (!date) { toast('날짜를 골라 주세요'); return; }
    if (!draft.opponent) { toast('상대 팀을 골라 주세요'); return; }

    var aRaw = $('#edHanwhaScore').value.trim();
    var bRaw = $('#edOppScore').value.trim();
    if ((aRaw === '') !== (bRaw === '')) { toast('스코어는 양쪽 다 입력하거나 둘 다 비워 주세요'); return; }
    var a = parseScoreInput(aRaw), b = parseScoreInput(bRaw);
    if (aRaw !== '' && (a === null || b === null)) { toast('스코어는 숫자로 입력해 주세요'); return; }
    if ((a !== null && a > 99) || (b !== null && b > 99)) { toast('스코어는 0~99 사이로 입력해 주세요'); return; }

    var nowIso = new Date().toISOString();
    var entry = normalizeEntry(Object.assign({}, draft, {
      id: ed.mode === 'edit' ? ed.entryId : uid('e'),
      date: date,
      stadium: $('#edStadium').value || STADIUMS[0].name,
      homeAway: draft.homeAway === 'away' ? 'away' : 'home',
      hanwhaPitcher: $('#edHanwhaPitcher').value.trim(),
      oppPitcher: $('#edOppPitcher').value.trim(),
      seatZone: $('#edSeatZone').value.trim(),
      seatRow: $('#edSeatRow').value.trim(),
      seatNo: $('#edSeatNo').value.trim(),
      hanwhaScore: a,
      oppScore: b,
      foodTags: draft.foodTags.slice(),
      foodNote: $('#edFoodNote').value.trim(),
      mates: (draft.mates || []).slice(),
      uniform: draft.uniform || '',
      expenses: readExpenseInputs(),
      memo: $('#edMemo').value.trim(),
      sticker: ed.stickerAuto ? '' : (stickerById(draft.sticker) ? draft.sticker : ''),
      photoIds: ed.photos.map(function (p) { return p.id; }),
      createdAt: ed.mode === 'edit' ? (draft.createdAt || nowIso) : nowIso,
      updatedAt: nowIso
    }));
    entry.result = entryResult(entry);

    /* 새 사진 저장 */
    var failedPhotoIds = [];
    for (var i = 0; i < ed.photos.length; i++) {
      var p = ed.photos[i];
      if (!p.isNew) continue;
      var rec = { id: p.id, entryId: entry.id, dataUrl: p.dataUrl, createdAt: p.createdAt || nowIso };
      try {
        await photoPut(rec);
        state.photos.set(rec.id, rec);
      } catch (err) {
        console.warn('photo save failed', err);
        failedPhotoIds.push(p.id);
      }
    }
    if (failedPhotoIds.length) {
      entry.photoIds = entry.photoIds.filter(function (id) { return failedPhotoIds.indexOf(id) === -1; });
    }

    /* 삭제된 사진 지우기 */
    for (var j = 0; j < ed.removedPhotoIds.length; j++) {
      var rid = ed.removedPhotoIds[j];
      try { await photoDelete(rid); } catch (err) { console.warn('photo delete failed', err); }
      state.photos.delete(rid);
    }

    /* 기록 저장 (있으면 교체, 없으면 추가) */
    var idx = -1;
    for (var k = 0; k < state.entries.length; k++) {
      if (state.entries[k].id === entry.id) { idx = k; break; }
    }
    if (idx >= 0) state.entries[idx] = entry; else state.entries.push(entry);
    saveEntries();

    state.editing = null;
    closeOverlay('#editorOverlay');
    if ($('#detailOverlay').classList.contains('open')) {
      state.detailId = null;
      closeOverlay('#detailOverlay');
    }
    renderCurrent();
    var msg = ed.mode === 'edit' ? '직관 기록을 수정했어요 ✨' : '직관 기록을 저장했어요 🎉';
    if (failedPhotoIds.length) msg += ' (사진 ' + failedPhotoIds.length + '장은 기기 저장에 실패했어요)';
    toast(msg);
  }

  /* =========================================================
     16. 상세 시트 & 삭제
     ========================================================= */

  function dlTile(label, val) {
    return '<div class="dl-tile"><div class="dl-label">' + label + '</div><div class="dl-val">' + esc(val) + '</div></div>';
  }

  function openDetail(id) {
    var e = findEntry(id);
    if (!e) { toast('기록을 찾을 수 없어요'); return; }
    state.detailId = id;
    renderDetail();
    openOverlay('#detailOverlay');
  }

  function closeDetail() {
    state.detailId = null;
    closeOverlay('#detailOverlay');
  }

  function renderDetail() {
    var e = findEntry(state.detailId);
    if (!e) return;
    var body = $('#detailBody');
    var r = entryResult(e);
    var meta = RESULT_META[r];
    var t = teamMeta(e.opponent);
    var hasScore = e.hanwhaScore !== null && e.oppScore !== null;
    var seat = seatText(e);
    var photos = (e.photoIds || []).filter(function (id) { return state.photos.has(id); });
    var html = '';

    html += '<div class="detail-hero">' + resultStampHtml(r, '', entryStickerId(e)) + '<div class="detail-hero-main">';
    html += '<div class="detail-date">' + fmtDateKorean(e.date) + ' · ' + (e.homeAway === 'away' ? '🚌 원정' : '🏠 홈') + '</div>';
    html += '<div class="detail-opp"><span class="team-dot" style="display:inline-flex;width:22px;height:22px;font-size:11px;background:' + t.color + ';vertical-align:middle;margin-right:4px" aria-hidden="true">' + t.emoji + '</span>한화 이글스 vs ' + esc(e.opponent || '상대 미정') + '</div>';
    html += '<div class="detail-score">' + (hasScore ? '<b>' + esc(e.hanwhaScore) + '</b><span>:</span><b>' + esc(e.oppScore) + '</b><span>한화 : 상대</span>' : '<b>vs</b><span>스코어 미기록 (예정)</span>') + '</div>';
    html += '</div></div>';

    html += '<div class="detail-grid">';
    html += dlTile('🏟️ 구장', e.stadium || '미입력');
    html += dlTile('🎫 좌석', seat || '미입력');
    html += dlTile('⚾ 한화 선발', e.hanwhaPitcher || '미정');
    html += dlTile('⚾ 상대 선발', e.oppPitcher || '미정');
    if (e.mates && e.mates.length) html += dlTile('👥 함께 간 사람', e.mates.join(', '));
    if (e.uniform) html += dlTile('👕 착용 유니폼', e.uniform);
    html += '</div>';

    var expTotal = entryExpenseTotal(e);
    if (expTotal > 0) {
      html += '<div class="detail-section"><h3>💸 오늘 쓴 비용 <span class="exp-total-inline">' + fmtWon(expTotal) + '</span></h3><div class="exp-breakdown">';
      EXPENSE_CATS.forEach(function (c) {
        var v = e.expenses ? Number(e.expenses[c.key]) || 0 : 0;
        if (v > 0) html += '<div class="exp-chip"><span>' + c.emoji + ' ' + esc(c.label) + '</span><b>' + fmtWon(v) + '</b></div>';
      });
      html += '</div></div>';
    }

    if ((e.foodTags && e.foodTags.length) || e.foodNote) {
      html += '<div class="detail-section"><h3>🍗 먹거리 <img class="emoji-svg" src="./assets/svg/suri-chimaek.svg" alt="치맥 수리" draggable="false"></h3><div class="entry-food">';
      (e.foodTags || []).forEach(function (tag) { html += '<span class="food-tag">🍗 ' + esc(tag) + '</span>'; });
      html += '</div>';
      if (e.foodNote) html += '<p class="detail-memo" style="margin-top:6px">✏️ ' + esc(e.foodNote) + '</p>';
      html += '</div>';
    }
    if (e.memo) {
      html += '<div class="detail-section"><h3>✏️ 메모</h3><p class="detail-memo">' + esc(e.memo) + '</p></div>';
    }
    if (photos.length) {
      html += '<div class="detail-section"><h3>📸 사진 ' + photos.length + '장</h3><div class="detail-photos">';
      photos.forEach(function (id) {
        var p = state.photos.get(id);
        if (!p) return;
        html += '<img src="' + p.dataUrl + '" alt="직관 사진" data-action="open-photo" data-photo-id="' + esc(id) + '" data-entry-id="' + esc(e.id) + '">';
      });
      html += '</div></div>';
    }
    html += '<div class="detail-share">' +
      '<button class="btn btn-primary btn-block" type="button" data-action="share-card" data-id="' + esc(e.id) + '">🎟️ 공유 카드 저장</button>' +
      '<button class="btn btn-soft btn-block mt-8' + (canNativeShare() ? '' : ' hidden') + '" type="button" data-action="share-card-native" data-id="' + esc(e.id) + '">📤 공유하기</button>' +
      '<p class="share-note">1080×1350 PNG로 저장돼요 · 인스타·블로그에 올리기 좋아요</p></div>';
    body.innerHTML = html;
    body.scrollTop = 0;
  }

  async function deleteEntryById(id) {
    var ok = await showConfirm({
      title: '기록 삭제',
      message: '이 직관 기록과 첨부된 사진을 삭제할까요?\n삭제하면 되돌릴 수 없어요.',
      confirmText: '삭제',
      cancelText: '취소',
      danger: true
    });
    if (!ok) return false;
    var e = findEntry(id);
    if (!e) return false;
    for (var i = 0; i < (e.photoIds || []).length; i++) {
      var pid = e.photoIds[i];
      try { await photoDelete(pid); } catch (err) { console.warn('photo delete failed', err); }
      state.photos.delete(pid);
    }
    state.entries = state.entries.filter(function (x) { return x.id !== id; });
    saveEntries();
    return true;
  }

  /* =========================================================
     16-B. 굿즈 컬렉션 편집
     ========================================================= */

  function renderGoodsCatChips() {
    var wrap = $('#gdCats');
    if (!wrap || !state.goodsEditing) return;
    var cur = state.goodsEditing.draft.category || '기타';
    wrap.innerHTML = GOODS_CATS.map(function (c) {
      var on = c === cur;
      return '<button type="button" class="chip-btn' + (on ? ' selected' : '') + '" data-gcat="' + esc(c) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c) + '</button>';
    }).join('');
  }

  function renderGoodsPhoto() {
    var wrap = $('#gdPhoto');
    if (!wrap || !state.goodsEditing) return;
    var p = state.goodsEditing.photo;
    wrap.innerHTML = p
      ? '<div class="photo-thumb"><img src="' + p.dataUrl + '" alt="굿즈 사진"><button type="button" class="photo-remove" data-remove-gphoto="1" aria-label="굿즈 사진 삭제">✕</button></div>'
      : '';
  }

  function openGoodsEditor(opts) {
    opts = opts || {};
    var mode = 'new', id = null, draft, photo = null;
    if (opts.id) {
      var found = null;
      for (var i = 0; i < state.goods.length; i++) {
        if (state.goods[i].id === opts.id) { found = state.goods[i]; break; }
      }
      if (!found) { toast('굿즈를 찾을 수 없어요'); return; }
      mode = 'edit';
      id = found.id;
      draft = normalizeGoods(found);
      if (draft.photoId && state.photos.has(draft.photoId)) {
        var p = state.photos.get(draft.photoId);
        photo = { id: p.id, dataUrl: p.dataUrl, isNew: false };
      }
    } else {
      draft = normalizeGoods({ id: uid('g'), category: '기타' });
    }
    state.goodsEditing = { mode: mode, id: id, draft: draft, photo: photo, removedPhotoId: null };

    $('#goodsTitle').textContent = mode === 'edit' ? '굿즈 수정' : '굿즈 추가';
    $('#gdDeleteBtn').classList.toggle('hidden', mode !== 'edit');
    $('#gdName').value = draft.name || '';
    $('#gdPrice').value = draft.price > 0 ? String(draft.price) : '';
    $('#gdDate').value = draft.purchaseDate || '';
    $('#gdMemo').value = draft.memo || '';
    $('#gdPhotoStatus').textContent = '';
    renderGoodsCatChips();
    renderGoodsPhoto();
    openOverlay('#goodsOverlay');
    var body = $('#goodsForm');
    if (body) body.scrollTop = 0;
  }

  function closeGoodsEditor() {
    state.goodsEditing = null;
    closeOverlay('#goodsOverlay');
  }

  async function handleGoodsPhotoFile(file) {
    if (!state.goodsEditing || !file || !file.type || file.type.indexOf('image/') !== 0) return;
    var status = $('#gdPhotoStatus');
    if (status) status.textContent = '사진을 압축하는 중…';
    try {
      var dataUrl = await compressImage(file);
      if (state.goodsEditing && dataUrl) {
        var old = state.goodsEditing.photo;
        if (old && !old.isNew) state.goodsEditing.removedPhotoId = old.id;
        state.goodsEditing.photo = { id: uid('p'), dataUrl: dataUrl, isNew: true };
        renderGoodsPhoto();
        if (status) status.textContent = '사진을 추가했어요';
      }
    } catch (err) {
      console.warn('goods photo compress failed', err);
      if (status) status.textContent = '사진을 불러오지 못했어요';
    }
  }

  async function saveGoodsFromForm() {
    var ged = state.goodsEditing;
    if (!ged) return;
    var name = $('#gdName').value.trim().slice(0, 40);
    if (!name) { toast('굿즈 이름을 입력해 주세요'); return; }
    var nowIso = new Date().toISOString();
    var g = normalizeGoods(Object.assign({}, ged.draft, {
      id: ged.mode === 'edit' ? ged.id : uid('g'),
      name: name,
      category: ged.draft.category || '기타',
      price: parseWonInput($('#gdPrice').value),
      purchaseDate: $('#gdDate').value || '',
      memo: $('#gdMemo').value.trim(),
      createdAt: ged.mode === 'edit' ? (ged.draft.createdAt || nowIso) : nowIso,
      updatedAt: nowIso
    }));

    /* 굿즈 사진: 새 사진이면 IndexedDB에 저장, 지운 사진은 삭제 */
    try {
      if (ged.photo && ged.photo.isNew) {
        var rec = { id: ged.photo.id, entryId: GOODS_PHOTO_PREFIX + g.id, dataUrl: ged.photo.dataUrl, createdAt: nowIso, kind: 'goods' };
        await photoPut(rec);
        state.photos.set(rec.id, rec);
        g.photoId = rec.id;
      } else if (ged.photo && !ged.photo.isNew) {
        g.photoId = ged.photo.id;
      } else {
        g.photoId = '';
      }
      if (ged.removedPhotoId && (!ged.photo || ged.photo.id !== ged.removedPhotoId)) {
        try { await photoDelete(ged.removedPhotoId); } catch (err) { console.warn('goods photo delete failed', err); }
        state.photos.delete(ged.removedPhotoId);
      }
    } catch (err) {
      console.warn('goods photo save failed', err);
      toast('굿즈 사진 저장에 실패해 사진 없이 저장했어요');
      g.photoId = '';
    }

    var idx = -1;
    for (var i = 0; i < state.goods.length; i++) {
      if (state.goods[i].id === g.id) { idx = i; break; }
    }
    if (idx >= 0) state.goods[idx] = g; else state.goods.push(g);
    saveGoods();

    state.goodsEditing = null;
    closeOverlay('#goodsOverlay');
    renderCurrent();
    updateSettingsSummary();
    toast(ged.mode === 'edit' ? '굿즈를 수정했어요 ✨' : '굿즈를 추가했어요 🎁');
  }

  async function deleteGoodsById(id) {
    var g = null;
    for (var i = 0; i < state.goods.length; i++) {
      if (state.goods[i].id === id) { g = state.goods[i]; break; }
    }
    if (!g) return false;
    var ok = await showConfirm({
      title: '굿즈 삭제',
      message: '“' + g.name + '” 굿즈를 삭제할까요?\n삭제하면 되돌릴 수 없어요.',
      confirmText: '삭제',
      cancelText: '취소',
      danger: true
    });
    if (!ok) return false;
    if (g.photoId) {
      try { await photoDelete(g.photoId); } catch (err) { console.warn('goods photo delete failed', err); }
      state.photos.delete(g.photoId);
    }
    state.goods = state.goods.filter(function (x) { return x.id !== id; });
    saveGoods();
    renderCurrent();
    updateSettingsSummary();
    toast('굿즈를 삭제했어요');
    return true;
  }

  /* =========================================================
     16-C. 티켓 공유 카드 & 시즌 리캡 PNG (1080×1350)
     ========================================================= */

  var CANVAS_FONT = '"Noto Sans CJK KR", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", "Pretendard", sans-serif';
  var CV = {
    cream: '#FFF8F0', cream2: '#FFF1E2', paper: '#FFFDF9', ink: '#2B2623', soft: '#7A5A43', faint: '#A88E7C',
    orange: '#FF6B2B', orangeSoft: '#FFE3D1', orangeTint: '#FFF3EA', yellow: '#FFD166', yellowSoft: '#FFF1C9',
    blue: '#7C97B8', blueSoft: '#E3EDF9', greenSoft: '#DDF3E7'
  };

  function cfont(weight, size) { return weight + ' ' + size + 'px ' + CANVAS_FONT; }

  function rr(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function canvasBg(ctx, W, H) {
    ctx.fillStyle = CV.cream;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(74,43,22,0.08)';
    for (var y = 18; y < H; y += 36) {
      for (var x = 18; x < W; x += 36) {
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawTape(ctx, cx, cy, w, h) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-2 * Math.PI / 180);
    ctx.fillStyle = CV.orangeSoft;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.save();
    ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(255,107,43,0.55)';
    for (var x = -w / 2 - h; x < w / 2 + h; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, h / 2); ctx.lineTo(x + 16, h / 2);
      ctx.lineTo(x + 16 + h, -h / 2); ctx.lineTo(x + h, -h / 2);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(43,38,35,0.45)';
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function dashedLine(ctx, x1, y1, x2, y2, color, lw) {
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    var str = String(text === null || text === undefined ? '' : text);
    var lines = [];
    str.split(/\n/).forEach(function (p) {
      if (p === '') { lines.push(''); return; }
      var cur = '';
      for (var i = 0; i < p.length; i++) {
        var ch = p.charAt(i);
        var test = cur + ch;
        if (ctx.measureText(test).width > maxWidth && cur !== '') {
          lines.push(cur);
          cur = ch;
        } else {
          cur = test;
        }
      }
      if (cur !== '') lines.push(cur);
    });
    return lines;
  }

  function fitFontSize(ctx, text, weight, startSize, minSize, maxWidth) {
    var size = startSize;
    while (size > minSize) {
      ctx.font = cfont(weight, size);
      if (ctx.measureText(String(text)).width <= maxWidth) break;
      size -= 2;
    }
    return size;
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines, weight, size, color, align) {
    ctx.font = cfont(weight, size);
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    var lines = wrapCanvasLines(ctx, text, maxWidth);
    var shown = lines.slice(0, maxLines);
    if (lines.length > maxLines && shown.length) {
      var last = shown[shown.length - 1];
      while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
      shown[shown.length - 1] = last + '…';
    }
    shown.forEach(function (line, i) { ctx.fillText(line, x, y + i * lineHeight); });
    return shown.length;
  }

  function loadCanvasSvg(src) {
    if (state.imgCache[src]) return Promise.resolve(state.imgCache[src]);
    return fetch(src).then(function (res) {
      if (!res.ok) throw new Error('img load failed');
      return res.text();
    }).then(function (txt) {
      var svg = txt.replace('<svg ', '<svg width="480" height="480" ');
      var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { state.imgCache[src] = img; resolve(img); };
        img.onerror = function () { reject(new Error('svg decode failed')); };
        img.src = url;
      });
    });
  }

  function drawStickerCard(ctx, img, cx, cy, size, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle || 0) * Math.PI / 180);
    rr(ctx, -size / 2 + 6, -size / 2 + 10, size, size, size * 0.16);
    ctx.fillStyle = 'rgba(43,38,35,0.18)'; ctx.fill();
    rr(ctx, -size / 2, -size / 2, size, size, size * 0.16);
    ctx.fillStyle = CV.cream; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = CV.ink; ctx.stroke();
    if (img) ctx.drawImage(img, -size * 0.43, -size * 0.43, size * 0.86, size * 0.86);
    ctx.restore();
  }

  function drawResultStamp(ctx, cx, cy, r, result, angle) {
    var bg = { '승': CV.orange, '패': CV.blue, '무': CV.yellow, '예정': CV.paper };
    var fg = { '승': '#FFFFFF', '패': '#FFFFFF', '무': CV.ink, '예정': CV.soft };
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle || -8) * Math.PI / 180);
    ctx.beginPath(); ctx.arc(3, 5, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(43,38,35,0.25)'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = bg[result] || CV.paper; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = CV.ink; ctx.stroke();
    if (result === '예정') {
      ctx.setLineDash([10, 8]); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, r - 12, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = fg[result] || CV.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = cfont(900, result === '예정' ? Math.round(r * 0.6) : Math.round(r * 0.92));
    ctx.fillText(result === '예정' ? '예정' : result, 0, 4);
    ctx.restore();
  }

  function drawNotches(ctx, y) {
    [[56, y], [1024, y]].forEach(function (pt) {
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 24, 0, Math.PI * 2);
      ctx.fillStyle = CV.cream; ctx.fill();
      ctx.lineWidth = 8; ctx.strokeStyle = CV.ink; ctx.stroke();
    });
  }

  function drawBarcode(ctx, x, y) {
    var widths = [4, 2, 6, 2, 4, 8, 2, 4, 6, 2, 4, 8];
    ctx.fillStyle = CV.ink;
    var bx = x;
    widths.forEach(function (bw) { ctx.fillRect(bx, y, bw, 46); bx += bw + 5; });
  }

  function buildShareCanvas(e, stickerImg) {
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    canvasBg(ctx, W, H);

    /* 종이 티켓 카드 */
    rr(ctx, 64, 70, 968, 1230, 48); ctx.fillStyle = 'rgba(43,38,35,0.16)'; ctx.fill();
    rr(ctx, 56, 56, 968, 1230, 48); ctx.fillStyle = CV.paper; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = CV.ink; ctx.stroke();
    drawTape(ctx, 540, 62, 180, 42);

    var r = entryResult(e);
    var t = teamMeta(e.opponent);
    var hasScore = e.hanwhaScore !== null && e.oppScore !== null;
    var ha = e.homeAway === 'away' ? 'away' : 'home';

    /* 헤더 */
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = CV.soft; ctx.font = cfont(900, 30);
    ctx.fillText('🦅 한화 이글스 직관 티켓', 108, 122);
    ctx.fillStyle = CV.faint; ctx.font = cfont(800, 24); ctx.textAlign = 'right';
    ctx.fillText('No. ' + String(e.date || '').replace(/-/g, '.'), 972, 120);
    ctx.textAlign = 'left';

    var dateSize = fitFontSize(ctx, fmtDateKorean(e.date), 900, 50, 36, 860);
    ctx.fillStyle = CV.ink; ctx.font = cfont(900, dateSize);
    ctx.fillText(fmtDateKorean(e.date), 108, 200);
    var shareSeat = seatText(e);
    var subLine = (ha === 'away' ? '🚌 원정' : '🏠 홈') + ' · ' + (e.stadium || '구장 미입력') + (shareSeat ? ' · 🎫 ' + shareSeat : '');
    var subSize = fitFontSize(ctx, subLine, 800, 30, 20, 860);
    ctx.fillStyle = CV.soft; ctx.font = cfont(800, subSize);
    ctx.fillText(subLine, 108, 248);
    dashedLine(ctx, 108, 282, 972, 282, 'rgba(43,38,35,0.25)', 3);

    /* 상대 + 스코어 + 결과 스탬프 */
    var oppText = 'vs ' + (e.opponent || '상대 미정');
    var oppSize = fitFontSize(ctx, oppText, 900, 58, 34, 520);
    ctx.fillStyle = t.color || CV.orange;
    ctx.beginPath(); ctx.arc(124, 352, 16, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = CV.ink; ctx.stroke();
    ctx.fillStyle = CV.ink; ctx.font = cfont(900, oppSize); ctx.textAlign = 'left';
    ctx.fillText(oppText, 154, 372);

    if (hasScore) {
      var sA = String(e.hanwhaScore), sB = String(e.oppScore);
      ctx.fillStyle = CV.ink; ctx.font = cfont(900, 146);
      ctx.fillText(sA, 108, 522);
      var wA = ctx.measureText(sA).width;
      ctx.fillStyle = CV.faint; ctx.font = cfont(900, 104);
      ctx.fillText(':', 108 + wA + 14, 512);
      var wC = ctx.measureText(':').width;
      ctx.fillStyle = CV.ink; ctx.font = cfont(900, 146);
      ctx.fillText(sB, 108 + wA + wC + 30, 522);
      ctx.fillStyle = CV.soft; ctx.font = cfont(800, 26);
      ctx.fillText('한화 : 상대', 112, 570);
    } else {
      ctx.fillStyle = CV.ink; ctx.font = cfont(900, 126);
      ctx.fillText('vs', 108, 520);
      ctx.fillStyle = CV.soft; ctx.font = cfont(800, 28);
      ctx.fillText('스코어 전 · 예정 경기', 112, 568);
    }
    drawResultStamp(ctx, 596, 420, 66, r, -8);

    /* 수리 스티커 카드 */
    drawStickerCard(ctx, stickerImg, 838, 432, 268, 5);

    dashedLine(ctx, 108, 648, 972, 648, 'rgba(43,38,35,0.25)', 3);

    /* 정보 2열 */
    function infoItem(x, y, label, value) {
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = CV.faint; ctx.font = cfont(800, 22);
      ctx.fillText(label, x, y);
      ctx.fillStyle = CV.ink; ctx.font = cfont(800, 32);
      var lines = wrapCanvasLines(ctx, value || '—', 392);
      ctx.fillText(lines[0] || '—', x, y + 40);
    }
    infoItem(108, 704, '⚾ 한화 선발', e.hanwhaPitcher || '미정');
    infoItem(566, 704, '⚾ 상대 선발', e.oppPitcher || '미정');
    infoItem(108, 796, '👥 함께 간 사람', (e.mates && e.mates.length) ? e.mates.join(', ') : '—');
    infoItem(566, 796, '👕 착용 유니폼', e.uniform || '—');

    /* 먹거리 칩 */
    var expTotal = entryExpenseTotal(e);
    var chipsMaxRight = expTotal > 0 ? 560 : 972;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = CV.faint; ctx.font = cfont(800, 22);
    ctx.fillText('🍗 먹거리', 108, 892);
    var chips = (e.foodTags || []).slice(0, 5).map(function (tag) { return '🍗 ' + tag; });
    if (e.foodNote) chips.push('✏️ ' + e.foodNote.slice(0, 12));
    if (!chips.length) {
      ctx.fillStyle = CV.ink; ctx.font = cfont(800, 30);
      ctx.fillText('—', 108, 936);
    } else {
      var cx = 108, cy = 908, ch = 44;
      ctx.font = cfont(800, 23);
      chips.forEach(function (txt) {
        var tw = ctx.measureText(txt).width + 30;
        if (cx + tw > chipsMaxRight) return;
        rr(ctx, cx, cy, tw, ch, 22);
        ctx.fillStyle = CV.orangeSoft; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = CV.ink; ctx.stroke();
        ctx.fillStyle = CV.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, cx + 15, cy + ch / 2 + 1);
        ctx.textBaseline = 'alphabetic';
        cx += tw + 10;
      });
    }

    /* 총 지출 */
    if (expTotal > 0) {
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = CV.faint; ctx.font = cfont(800, 22);
      ctx.fillText('💸 오늘 쓴 비용', 972, 892);
      ctx.fillStyle = CV.orange; ctx.font = cfont(900, 38);
      ctx.fillText(fmtWon(expTotal), 972, 940);
      var brk = [];
      ctx.font = cfont(800, 20);
      EXPENSE_CATS.forEach(function (c) {
        var v = e.expenses ? Number(e.expenses[c.key]) || 0 : 0;
        if (v <= 0) return;
        var part = c.label + ' ' + fmtWon(v);
        var test = brk.concat([part]).join(' · ');
        if (ctx.measureText(test).width <= 380) brk.push(part);
      });
      if (brk.length) {
        ctx.fillStyle = CV.soft; ctx.font = cfont(800, 20);
        ctx.fillText(brk.join(' · '), 972, 968);
      }
      ctx.textAlign = 'left';
    }

    /* 메모 박스 */
    rr(ctx, 108, 992, 864, 164, 24);
    ctx.fillStyle = CV.orangeTint; ctx.fill();
    ctx.save();
    ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = CV.ink; ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = CV.soft; ctx.font = cfont(800, 22);
    ctx.fillText('✏️ 오늘의 한 줄', 132, 1030);
    if (e.memo) {
      drawWrappedText(ctx, e.memo, 132, 1072, 816, 40, 2, 700, 30, CV.ink, 'left');
    } else {
      ctx.fillStyle = CV.faint; ctx.font = cfont(700, 28);
      ctx.fillText('메모 없이도 오늘의 직관은 기록됐어요 🦅', 132, 1072);
    }

    /* 티켓 절취선 + 푸터 */
    dashedLine(ctx, 56, 1196, 1024, 1196, 'rgba(43,38,35,0.3)', 4);
    drawNotches(ctx, 1196);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = CV.soft; ctx.font = cfont(800, 22);
    ctx.fillText('이글스 직관 다꾸 🦅 · 내 기기에만 저장되는 직관 기록', 108, 1252);
    drawBarcode(ctx, 836, 1224);

    return canvas;
  }

  function computeRecap() {
    var entries = state.entries;
    var counts = resultCounts(entries);
    var completed = entries.filter(function (e) { var r = entryResult(e); return r === '승' || r === '패' || r === '무'; });
    var completedAsc = completed.slice().sort(compareDateAsc);
    var decided = counts['승'] + counts['패'];
    var rate = decided > 0 ? counts['승'] / decided : null;
    var streak = computeStreak(completedAsc);

    var stadiumCnt = {};
    entries.forEach(function (e) {
      var k = e.stadium || '구장 미입력';
      stadiumCnt[k] = (stadiumCnt[k] || 0) + 1;
    });
    var favStadium = '', maxS = 0;
    Object.keys(stadiumCnt).forEach(function (k) { if (stadiumCnt[k] > maxS) { maxS = stadiumCnt[k]; favStadium = k; } });

    var stickerCnt = {};
    entries.forEach(function (e) { var sid = entryStickerId(e); stickerCnt[sid] = (stickerCnt[sid] || 0) + 1; });
    var topSticker = SURI_STICKERS[0].id, maxSt = 0;
    SURI_STICKERS.forEach(function (s) { if ((stickerCnt[s.id] || 0) > maxSt) { maxSt = stickerCnt[s.id]; topSticker = s.id; } });

    var mB = mateBuckets(entries);
    var topMate = '', maxM = 0;
    Object.keys(mB).forEach(function (k) { if (mB[k].total > maxM) { maxM = mB[k].total; topMate = k; } });

    var uB = uniformBuckets(entries);
    var topUniform = '', maxU = 0;
    Object.keys(uB).forEach(function (k) { if (uB[k].total > maxU) { maxU = uB[k].total; topUniform = k; } });

    var ledger = ledgerSummary(entries);

    var years = {};
    entries.forEach(function (e) { if (e.date) years[String(e.date).slice(0, 4)] = true; });
    var yList = Object.keys(years).sort();
    var seasonLabel = yList.length ? (yList[0] === yList[yList.length - 1] ? yList[0] + ' 시즌' : yList[0] + '–' + yList[yList.length - 1] + ' 시즌') : '시즌';
    var last5 = completedAsc.slice(-5).map(function (e) { return entryResult(e); });

    return {
      count: entries.length,
      counts: counts,
      rate: rate,
      totalCompleted: completed.length,
      streak: streak,
      favStadium: favStadium,
      favStadiumCount: maxS,
      topSticker: topSticker,
      topStickerName: (stickerById(topSticker) || SURI_STICKERS[0]).name,
      topMate: topMate,
      topMateCount: maxM,
      topUniform: topUniform,
      topUniformCount: maxU,
      ledger: ledger,
      seasonLabel: seasonLabel,
      last5: last5
    };
  }

  function buildRecapCanvas(recap, stickerImg) {
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    canvasBg(ctx, W, H);

    rr(ctx, 64, 70, 968, 1230, 48); ctx.fillStyle = 'rgba(43,38,35,0.16)'; ctx.fill();
    rr(ctx, 56, 56, 968, 1230, 48); ctx.fillStyle = CV.paper; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = CV.ink; ctx.stroke();
    drawTape(ctx, 540, 62, 180, 42);

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = CV.soft; ctx.font = cfont(900, 30);
    ctx.fillText('🦅 이글스 직관 다꾸', 108, 122);
    ctx.fillStyle = CV.faint; ctx.font = cfont(800, 24); ctx.textAlign = 'right';
    ctx.fillText('SEASON RECAP', 972, 120);
    ctx.textAlign = 'left';

    ctx.fillStyle = CV.ink; ctx.font = cfont(900, 58);
    ctx.fillText('나의 직관 시즌 리캡', 108, 204);

    ctx.font = cfont(800, 26);
    var seasonTxt = recap.seasonLabel;
    var sw = ctx.measureText(seasonTxt).width + 36;
    rr(ctx, 108, 224, sw, 44, 22);
    ctx.fillStyle = CV.yellowSoft; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = CV.ink; ctx.stroke();
    ctx.fillStyle = CV.ink; ctx.textBaseline = 'middle';
    ctx.fillText(seasonTxt, 126, 247);
    ctx.textBaseline = 'alphabetic';

    dashedLine(ctx, 108, 290, 972, 290, 'rgba(43,38,35,0.25)', 3);

    /* 승률 도넛 */
    var cx = 300, cy = 486, rad = 112, lw = 42;
    var totalDec = recap.totalCompleted;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.lineWidth = lw; ctx.strokeStyle = CV.orangeSoft; ctx.stroke();
    if (totalDec > 0) {
      var segs = [
        { n: recap.counts['승'], color: CV.orange },
        { n: recap.counts['무'], color: CV.yellow },
        { n: recap.counts['패'], color: CV.blue }
      ];
      var start = -Math.PI / 2;
      segs.forEach(function (sg) {
        if (!sg.n) return;
        var ang = Math.PI * 2 * sg.n / totalDec;
        ctx.beginPath(); ctx.arc(cx, cy, rad, start, start + ang);
        ctx.lineWidth = lw; ctx.strokeStyle = sg.color; ctx.stroke();
        start += ang;
      });
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = CV.ink; ctx.font = cfont(900, 60); ctx.textBaseline = 'middle';
    ctx.fillText(fmtPct(recap.rate), cx, cy - 4);
    ctx.fillStyle = CV.soft; ctx.font = cfont(800, 22);
    ctx.fillText('직관 승률', cx, cy + 36);
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = CV.ink; ctx.font = cfont(800, 28);
    ctx.fillText('승 ' + recap.counts['승'] + '  ·  무 ' + recap.counts['무'] + '  ·  패 ' + recap.counts['패'], cx, 648);

    /* 최애 수리 스티커 */
    drawStickerCard(ctx, stickerImg, 790, 428, 246, 4);
    ctx.textAlign = 'center';
    ctx.fillStyle = CV.faint; ctx.font = cfont(800, 22);
    ctx.fillText('최애 수리 스티커', 790, 592);
    var stNameSize = fitFontSize(ctx, recap.topStickerName, 900, 32, 22, 290);
    ctx.fillStyle = CV.ink; ctx.font = cfont(900, stNameSize);
    ctx.fillText(recap.topStickerName, 790, 630);
    ctx.textAlign = 'left';

    dashedLine(ctx, 108, 682, 972, 682, 'rgba(43,38,35,0.25)', 3);

    /* 스탯 타일 2열 × 3행 */
    function tile(x, y, label, value, sub) {
      var w = 420, h = 140;
      rr(ctx, x + 4, y + 6, w, h, 22); ctx.fillStyle = 'rgba(43,38,35,0.15)'; ctx.fill();
      rr(ctx, x, y, w, h, 22); ctx.fillStyle = CV.cream; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = CV.ink; ctx.stroke();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = CV.soft; ctx.font = cfont(800, 22);
      ctx.fillText(label, x + 22, y + 38);
      var vs = fitFontSize(ctx, value, 900, 40, 24, w - 44);
      ctx.fillStyle = CV.ink; ctx.font = cfont(900, vs);
      ctx.fillText(value, x + 22, y + 88);
      if (sub) {
        ctx.fillStyle = CV.soft; ctx.font = cfont(800, 20);
        var subLines = wrapCanvasLines(ctx, sub, w - 44);
        ctx.fillText(subLines[0] || '', x + 22, y + 120);
      }
    }

    var streakVal = '—';
    if (recap.streak.type === 'win') streakVal = recap.streak.n + '연승 중!';
    else if (recap.streak.type === 'lose') streakVal = recap.streak.n + '연패 중…';
    else if (recap.streak.type === 'draw') streakVal = '최근 무승부';

    var subGames = '결과 기록 ' + recap.totalCompleted + '경기' + (recap.counts['예정'] ? ' · 예정 ' + recap.counts['예정'] : '');
    tile(108, 704, '📖 총 직관', recap.count + '경기', subGames);
    tile(564, 704, '🔥 현재 연속', streakVal, recap.last5.length ? '최근 5경기 ' + recap.last5.join(' ') : '결과 기록 없음');
    tile(108, 860, '🏟️ 최애 구장', recap.favStadium || '—', recap.favStadium ? recap.favStadiumCount + '번 직관' : '구장 기록 없음');
    tile(564, 860, '💸 총 지출', recap.ledger.total > 0 ? fmtWon(recap.ledger.total) : '—', recap.ledger.expEntries ? '경기당 평균 ' + fmtWon(recap.ledger.avg) : '지출 기록 없음');
    tile(108, 1016, '👥 최다 메이트', recap.topMate || '—', recap.topMate ? recap.topMateCount + '경기 함께' : '메이트 기록 없음');
    tile(564, 1016, '👕 최다 유니폼', recap.topUniform || '—', recap.topUniform ? recap.topUniformCount + '번 착용' : '유니폼 기록 없음');

    /* 티켓 절취선 + 푸터 */
    dashedLine(ctx, 56, 1196, 1024, 1196, 'rgba(43,38,35,0.3)', 4);
    drawNotches(ctx, 1196);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = CV.soft; ctx.font = cfont(800, 22);
    ctx.fillText('이글스 직관 다꾸 🦅 · 시즌 리캡', 108, 1252);
    drawBarcode(ctx, 836, 1224);

    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve, reject) {
      if (!canvas.toBlob) { reject(new Error('toBlob unavailable')); return; }
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob); else reject(new Error('toBlob null'));
      }, 'image/png');
    });
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  async function downloadCanvasPng(canvas, filename) {
    var blob = await canvasToBlob(canvas);
    downloadBlob(blob, filename);
    return blob;
  }

  function canNativeShare() {
    return !!(navigator && navigator.share && navigator.canShare);
  }

  async function generateShareCard(entryId, preferNativeShare) {
    var e = findEntry(entryId);
    if (!e) { toast('기록을 찾을 수 없어요'); return null; }
    try {
      var img = await loadCanvasSvg(stickerSrc(entryStickerId(e)));
      var canvas = buildShareCanvas(e, img);
      if (preferNativeShare && canNativeShare()) {
        try {
          var blob0 = await canvasToBlob(canvas);
          var file = new File([blob0], 'eagles-' + e.date + '.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: '이글스 직관 티켓 ' + e.date, text: fmtDateKorean(e.date) + ' vs ' + (e.opponent || '') });
            toast('📤 공유 시트를 열었어요');
            return blob0;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return null;
          console.warn('native share failed', err);
        }
      }
      await downloadCanvasPng(canvas, 'eagles-' + e.date + '.png');
      toast('🎟️ 공유 카드를 PNG로 저장했어요');
      return canvas;
    } catch (err) {
      console.warn('share card failed', err);
      toast('공유 카드를 만들지 못했어요');
      return null;
    }
  }

  async function generateRecapCard() {
    if (!state.entries.length) { toast('직관 기록이 있으면 리캡 카드를 만들 수 있어요'); return null; }
    try {
      var recap = computeRecap();
      var img = await loadCanvasSvg(stickerSrc(recap.topSticker || 'home'));
      var canvas = buildRecapCanvas(recap, img);
      await downloadCanvasPng(canvas, 'eagles-recap-' + todayStr().replace(/-/g, '') + '.png');
      toast('✨ 시즌 리캡 카드를 PNG로 저장했어요');
      return canvas;
    } catch (err) {
      console.warn('recap card failed', err);
      toast('시즌 리캡 카드를 만들지 못했어요');
      return null;
    }
  }

  /* =========================================================
     17. 설정 · 백업
     ========================================================= */

  function updateSettingsSummary() {
    var summary = $('#settingsSummary');
    if (summary) summary.textContent = '기록 ' + state.entries.length + '개 · 굿즈 ' + state.goods.length + '개 · 사진 ' + state.photos.size + '장 저장됨';
    var last = state.prefs.lastBackupAt;
    var note = $('#lastBackupNote');
    if (note) note.textContent = last ? ('마지막 백업: ' + fmtStamp(last)) : '';
    var btn = $('#btnInstall');
    var desc = $('#installDesc');
    var standalone = false;
    try {
      standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    } catch (err) { standalone = false; }
    if (standalone) {
      if (btn) btn.classList.add('hidden');
      if (desc) desc.innerHTML = '이미 홈 화면에서 앱처럼 열고 있어요 🎉';
    } else if (state.deferredInstall) {
      if (btn) btn.classList.remove('hidden');
      if (desc) desc.innerHTML = '아래 버튼을 누르면 바로 설치 창이 열려요.';
    } else {
      if (btn) btn.classList.add('hidden');
      if (desc) desc.innerHTML = 'Android Chrome이라면 메뉴 <b>⋮ → \'홈 화면에 추가\' 또는 \'앱 설치\'</b>로 앱처럼 쓸 수 있어요. (HTTPS 또는 localhost에서 설치 버튼이 나타나요)';
    }
  }

  function openSettings() {
    updateSettingsSummary();
    openOverlay('#settingsOverlay');
  }

  function exportBackup(includePhotos) {
    var photoList = [];
    if (includePhotos) {
      state.photos.forEach(function (p) {
        if (p && p.id && p.dataUrl) photoList.push({ id: p.id, entryId: p.entryId || '', dataUrl: p.dataUrl, createdAt: p.createdAt || '' });
      });
    }
    var payload = {
      app: 'eagles-diary',
      appName: '이글스 직관 다꾸',
      version: 2,
      exportedAt: new Date().toISOString(),
      includePhotos: !!includePhotos,
      entries: state.entries,
      goods: state.goods,
      photos: photoList
    };
    try {
      var json = JSON.stringify(payload, null, 2);
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'eagles-diary-backup-' + todayStr().replace(/-/g, '') + (includePhotos ? '-photos' : '') + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      state.prefs.lastBackupAt = new Date().toISOString();
      savePrefs();
      updateSettingsSummary();
      toast(includePhotos ? '사진까지 담은 백업 파일을 내보냈어요 📤' : '기록만 담은 백업 파일을 내보냈어요 📤');
    } catch (err) {
      console.warn('export failed', err);
      toast('백업 파일을 만들지 못했어요');
    }
  }

  async function handleImportFile(file) {
    var text;
    try { text = await file.text(); } catch (err) { toast('파일을 읽지 못했어요'); return; }
    var data;
    try { data = JSON.parse(text); } catch (err) { toast('JSON 파일을 읽을 수 없어요'); return; }
    var entries = Array.isArray(data) ? data : (data && Array.isArray(data.entries) ? data.entries : null);
    if (!entries) { toast('이글스 직관 다꾸 백업 파일이 아니에요'); return; }
    var photos = (data && Array.isArray(data.photos)) ? data.photos : [];
    var goodsIncoming = (data && Array.isArray(data.goods)) ? data.goods.filter(function (x) { return x && typeof x === 'object'; }).map(normalizeGoods) : [];

    var existingIds = {};
    state.entries.forEach(function (e) { existingIds[e.id] = true; });
    var incoming = entries.filter(function (x) { return x && typeof x === 'object'; }).map(normalizeEntry);
    var newOnes = [];
    var seen = {};
    incoming.forEach(function (e) {
      if (existingIds[e.id] || seen[e.id]) return;
      seen[e.id] = true;
      newOnes.push(e);
    });

    var existingGoodsIds = {};
    state.goods.forEach(function (g) { existingGoodsIds[g.id] = true; });
    var newGoods = [];
    var seenG = {};
    goodsIncoming.forEach(function (g) {
      if (!g.id || !g.name || existingGoodsIds[g.id] || seenG[g.id]) return;
      seenG[g.id] = true;
      newGoods.push(g);
    });

    var photoById = {};
    photos.forEach(function (p) { if (p && p.id && p.dataUrl) photoById[p.id] = p; });

    if (!newOnes.length && !newGoods.length) {
      toast('새로 추가할 기록이나 굿즈가 없어요 (이미 있는 항목이에요)');
      return;
    }

    var referenced = {};
    newOnes.forEach(function (e) {
      e.photoIds = e.photoIds.filter(function (id) { return !!photoById[id] || state.photos.has(id); });
      e.photoIds.forEach(function (id) { referenced[id] = true; });
    });
    newGoods.forEach(function (g) {
      if (g.photoId && (photoById[g.photoId] || state.photos.has(g.photoId))) {
        referenced[g.photoId] = true;
      } else {
        g.photoId = '';
      }
    });
    var photoToAdd = 0;
    Object.keys(referenced).forEach(function (id) {
      if (!state.photos.has(id) && photoById[id]) photoToAdd++;
    });

    var parts = [];
    if (newOnes.length) parts.push('기록 ' + newOnes.length + '개');
    if (newGoods.length) parts.push('굿즈 ' + newGoods.length + '개');
    var ok = await showConfirm({
      title: '백업 가져오기',
      message: parts.join(' · ') + (photoToAdd ? ' · 사진 ' + photoToAdd + '장' : '') + '을 추가할까요?\n기존 기록은 그대로 유지돼요.',
      confirmText: '가져오기',
      cancelText: '취소'
    });
    if (!ok) return;

    var addedPhotos = 0;
    var ids = Object.keys(referenced);
    for (var i = 0; i < ids.length; i++) {
      var pid = ids[i];
      if (state.photos.has(pid)) continue;
      var p = photoById[pid];
      if (!p) continue;
      var rec = { id: p.id, entryId: p.entryId || '', dataUrl: p.dataUrl, createdAt: p.createdAt || new Date().toISOString() };
      if (p.kind === 'goods' || String(rec.entryId).indexOf(GOODS_PHOTO_PREFIX) === 0) rec.kind = 'goods';
      try {
        await photoPut(rec);
        state.photos.set(rec.id, rec);
        addedPhotos++;
      } catch (err) {
        console.warn('import photo failed', err);
      }
    }
    newOnes.forEach(function (e) { state.entries.push(e); });
    if (newOnes.length) saveEntries();
    if (newGoods.length) {
      newGoods.forEach(function (g) { state.goods.push(g); });
      saveGoods();
    }
    updateSettingsSummary();
    renderCurrent();
    toast(parts.join(' · ') + (addedPhotos ? ' · 사진 ' + addedPhotos + '장' : '') + '을 가져왔어요 📥');
  }

  async function wipeAll() {
    var ok = await showConfirm({
      title: '모든 기록·사진 삭제',
      message: '기록 ' + state.entries.length + '개 · 굿즈 ' + state.goods.length + '개 · 사진 ' + state.photos.size + '장을 이 기기에서 모두 지울까요?\n되돌릴 수 없어요.',
      confirmText: '전부 삭제',
      cancelText: '취소',
      danger: true
    });
    if (!ok) return;
    var ok2 = await showConfirm({
      title: '정말 지울까요?',
      message: '한 번 더 확인할게요. 백업 파일이 있다면 나중에 다시 가져올 수 있어요.',
      confirmText: '지우기',
      cancelText: '취소',
      danger: true
    });
    if (!ok2) return;
    state.entries = [];
    saveEntries();
    state.goods = [];
    saveGoods();
    try { await photoClearAll(); } catch (err) { console.warn('photo clear failed', err); }
    state.photos = new Map();
    updateSettingsSummary();
    renderCurrent();
    toast('모든 기록과 굿즈, 사진을 지웠어요');
  }

  /* =========================================================
     18. 탭 & 라우팅
     ========================================================= */

  function updateFabVisibility() {
    var fab = $('#fab');
    if (!fab) return;
    var hide = state.tab === 'stats' || state.tab === 'stadium' || (state.tab === 'log' && state.logMode === 'goods');
    fab.classList.toggle('hidden-fab', hide);
  }

  function renderCurrent() {
    if (state.tab === 'home') renderHome();
    else if (state.tab === 'calendar') renderCalendar();
    else if (state.tab === 'log') renderLog();
    else if (state.tab === 'stadium') renderStadium();
    else if (state.tab === 'stats') renderStats();
  }

  function switchTab(tab, initial) {
    state.tab = tab;
    ['home', 'calendar', 'log', 'stadium', 'stats'].forEach(function (v) {
      var el = document.getElementById('view-' + v);
      if (el) el.classList.toggle('active', v === tab);
    });
    $all('.nav-btn').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    updateFabVisibility();
    renderCurrent();
    if (!initial) window.scrollTo(0, 0);
  }

  function calShift(delta) {
    var y = state.calMonth.y;
    var m = state.calMonth.m + delta;
    while (m < 1) { m += 12; y--; }
    while (m > 12) { m -= 12; y++; }
    state.calMonth = { y: y, m: m };
    state.calSelected = null;
    renderCalendar();
  }

  /* =========================================================
     19. 이벤트 연결
     ========================================================= */

  function onMainClick(e) {
    var target = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-action');

    if (action === 'select-day') {
      var ds = target.getAttribute('data-date');
      var dsDate = parseDateStr(ds);
      if (dsDate.getFullYear() !== state.calMonth.y || dsDate.getMonth() + 1 !== state.calMonth.m) {
        state.calMonth = { y: dsDate.getFullYear(), m: dsDate.getMonth() + 1 };
      }
      state.calSelected = ds;
      renderCalendar();
      scrollDayPanelIntoView();
    } else if (action === 'add-for-date') {
      openEditor({ prefill: prefillForDate(target.getAttribute('data-date')) });
    } else if (action === 'add-from-game') {
      var gm = findGameById(target.getAttribute('data-game-id'));
      openEditor({ prefill: gm ? entryPrefillFromGame(gm) : { date: todayStr() } });
    } else if (action === 'jump-schedule') {
      var jumpDate = target.getAttribute('data-date');
      switchTab('calendar');
      state.calView = 'calendar';
      state.prefs.calView = 'calendar';
      savePrefs();
      var jd = parseDateStr(jumpDate);
      state.calMonth = { y: jd.getFullYear(), m: jd.getMonth() + 1 };
      state.calSelected = jumpDate;
      renderCalendar();
      window.scrollTo(0, 0);
      setTimeout(scrollDayPanelIntoView, 80);
    } else if (action === 'cal-jump') {
      var jumpYm = target.getAttribute('data-ym');
      var jumpDt = target.getAttribute('data-date');
      if (jumpDt) jumpCalendarToDate(jumpDt);
      else if (jumpYm) jumpCalendarToMonth(jumpYm);
    } else if (action === 'open-detail') {
      openDetail(target.getAttribute('data-id'));
    } else if (action === 'open-photo') {
      e.stopPropagation();
      openLightbox(target.getAttribute('data-entry-id'), target.getAttribute('data-photo-id'));
    } else if (action === 'toggle-table') {
      state.expandedTable = !state.expandedTable;
      renderHome();
    } else if (action === 'refresh-games') {
      fetchGames(true);
      fetchSchedule();
    } else if (action === 'goto-stats') {
      switchTab('stats');
    } else if (action === 'recap-card') {
      generateRecapCard();
    } else if (action === 'cal-view') {
      state.calView = target.getAttribute('data-view');
      state.prefs.calView = state.calView;
      savePrefs();
      renderCalendar();
    } else if (action === 'cal-prev') {
      calShift(-1);
    } else if (action === 'cal-next') {
      calShift(1);
    } else if (action === 'cal-today') {
      var t = new Date();
      state.calMonth = { y: t.getFullYear(), m: t.getMonth() + 1 };
      state.calSelected = todayStr();
      renderCalendar();
    } else if (action === 'log-filter') {
      state.logFilter = target.getAttribute('data-filter');
      renderLog();
    } else if (action === 'log-sort') {
      state.logSort = state.logSort === 'newest' ? 'oldest' : 'newest';
      renderLog();
    } else if (action === 'log-mode') {
      state.logMode = target.getAttribute('data-mode') === 'goods' ? 'goods' : 'entries';
      updateFabVisibility();
      renderLog();
    } else if (action === 'add-goods') {
      openGoodsEditor({});
    } else if (action === 'edit-goods') {
      openGoodsEditor({ id: target.getAttribute('data-id') });
    } else if (action === 'delete-goods') {
      e.stopPropagation();
      deleteGoodsById(target.getAttribute('data-id'));
    } else if (action === 'stadium-select') {
      state.stadiumSel = target.getAttribute('data-stadium') || 'daejeon';
      state.djFloor = 'all';
      state.djZone = null;
      renderStadium();
      window.scrollTo(0, 0);
    } else if (action === 'dj-zone') {
      var dzid = target.getAttribute('data-zone');
      var dst = stadiumById('daejeon');
      var dZone = null;
      if (dst && dst.zones) {
        for (var dzi = 0; dzi < dst.zones.length; dzi++) {
          if (dst.zones[dzi].id === dzid) { dZone = dst.zones[dzi]; break; }
        }
      }
      state.djZone = dzid;
      state.djFloor = (dZone && dZone.floor) ? dZone.floor : 'all';
      renderStadium();
    } else if (action === 'st-zone') {
      var szid = target.getAttribute('data-zone');
      state.djZone = (state.djZone === szid) ? null : szid;
      renderStadium();
    } else if (action === 'dj-floor') {
      var fid = target.getAttribute('data-floor') || 'all';
      state.djFloor = fid;
      var fst = stadiumById('daejeon');
      var fZone = null;
      if (fst && fst.zones && fid !== 'all') {
        for (var fzi = 0; fzi < fst.zones.length; fzi++) {
          if (fst.zones[fzi].floor === fid) { fZone = fst.zones[fzi]; break; }
        }
      }
      state.djZone = fZone ? fZone.id : null;
      renderStadium();
    } else if (action === 'refresh-stadiums') {
      fetchStadiums(true);
    }
  }

  function onMainKeydown(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (t && t.classList && t.classList.contains('entry-card')) {
      e.preventDefault();
      openDetail(t.getAttribute('data-id'));
      return;
    }
    if (t && t.getAttribute && t.getAttribute('data-action') && t.getAttribute('role') === 'button') {
      e.preventDefault();
      if (t.click) t.click();
      else t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  }

  function onGlobalClick(e) {
    var t = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!t) return;
    var action = t.getAttribute('data-action');
    if (action === 'open-photo') {
      // 상세 시트 안의 사진도 라이트박스로 열기
      e.stopPropagation();
      openLightbox(t.getAttribute('data-entry-id'), t.getAttribute('data-photo-id'));
    }
    else if (action === 'close-editor') closeEditor();
    else if (action === 'close-detail') closeDetail();
    else if (action === 'close-goods') closeGoodsEditor();
    else if (action === 'close-settings') closeOverlay('#settingsOverlay');
    else if (action === 'close-lightbox') closeLightbox();
    else if (action === 'share-card') generateShareCard(t.getAttribute('data-id'), false);
    else if (action === 'share-card-native') generateShareCard(t.getAttribute('data-id'), true);
    else if (action === 'lightbox-prev') stepLightbox(-1);
    else if (action === 'lightbox-next') stepLightbox(1);
  }

  function onGlobalKeydown(e) {
    var lbOpen = $('#lightbox').classList.contains('open');
    if (e.key === 'Escape') {
      if (lbOpen) closeLightbox();
      else if ($('#confirmOverlay').classList.contains('open')) settleConfirm(false);
      else if ($('#editorOverlay').classList.contains('open')) closeEditor();
      else if ($('#detailOverlay').classList.contains('open')) closeDetail();
      else if ($('#goodsOverlay').classList.contains('open')) closeGoodsEditor();
      else if ($('#settingsOverlay').classList.contains('open')) closeOverlay('#settingsOverlay');
    } else if (lbOpen) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  }

  function bindEvents() {
    /* 탭바 */
    $all('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });

    /* 플로팅 버튼 & 설정 */
    $('#fab').addEventListener('click', function () { openEditor({ prefill: defaultPrefill() }); });
    $('#settingsBtn').addEventListener('click', openSettings);

    /* 메인 영역 (위임) */
    var main = $('#main');
    main.addEventListener('click', onMainClick);
    main.addEventListener('keydown', onMainKeydown);
    main.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'logSearch') {
        state.logQuery = e.target.value;
        renderLogList();
      }
    });

    /* 전역 클릭/키보드 */
    document.addEventListener('click', onGlobalClick);
    document.addEventListener('keydown', onGlobalKeydown);

    /* 오버레이 배경 클릭으로 닫기 */
    $('#editorOverlay').addEventListener('click', function (e) { if (e.target === this) closeEditor(); });
    $('#detailOverlay').addEventListener('click', function (e) { if (e.target === this) closeDetail(); });
    $('#settingsOverlay').addEventListener('click', function (e) { if (e.target === this) closeOverlay('#settingsOverlay'); });
    $('#confirmOverlay').addEventListener('click', function (e) { if (e.target === this) settleConfirm(false); });
    $('#lightbox').addEventListener('click', function (e) { if (e.target === this) closeLightbox(); });

    /* 확인 다이얼로그 */
    $('#confirmOk').addEventListener('click', function () { settleConfirm(true); });
    $('#confirmCancel').addEventListener('click', function () { settleConfirm(false); });

    /* 편집 시트 */
    $('#edOpponents').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-opp]') : null;
      if (!b || !state.editing) return;
      state.editing.draft.opponent = b.getAttribute('data-opp');
      renderOpponentChips();
    });
    $('#edStickers').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-sticker]') : null;
      if (!b || !state.editing) return;
      state.editing.draft.sticker = b.getAttribute('data-sticker');
      state.editing.stickerAuto = false;
      renderStickerGrid();
    });
    $('#edStickerAuto').addEventListener('click', function () {
      if (!state.editing) return;
      state.editing.stickerAuto = true;
      state.editing.draft.sticker = '';
      renderStickerGrid();
    });
    $('#edStadium').addEventListener('change', function () {
      if (!state.editing) return;
      state.editing.draft.stadium = this.value;
      state.editing.draft.homeAway = this.value === STADIUMS[0].name ? 'home' : 'away';
      renderHomeAwaySeg();
    });
    $('#edHomeAway').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-ha]') : null;
      if (!b || !state.editing) return;
      state.editing.draft.homeAway = b.getAttribute('data-ha');
      renderHomeAwaySeg();
    });
    $('#edFoodTags').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-food]') : null;
      if (!b || !state.editing) return;
      var tag = b.getAttribute('data-food');
      var arr = state.editing.draft.foodTags;
      var i = arr.indexOf(tag);
      if (i >= 0) arr.splice(i, 1); else arr.push(tag);
      renderFoodChips();
    });
    $('#edFoodAddBtn').addEventListener('click', addCustomFood);
    $('#edFoodCustom').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addCustomFood(); }
    });

    /* v2: 메이트 · 유니폼 · 가계부 입력 */
    $('#edMates').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-mate]') : null;
      if (!b || !state.editing) return;
      var name = b.getAttribute('data-mate');
      var arr = state.editing.draft.mates || [];
      var i = arr.indexOf(name);
      if (i >= 0) arr.splice(i, 1); else if (arr.length < 10) arr.push(name);
      state.editing.draft.mates = arr;
      renderMateChips();
    });
    $('#edMateAddBtn').addEventListener('click', addCustomMate);
    $('#edMateCustom').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addCustomMate(); }
    });
    $('#edUniform').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-uniform]') : null;
      if (!b || !state.editing) return;
      var name = b.getAttribute('data-uniform');
      state.editing.draft.uniform = (state.editing.draft.uniform === name) ? '' : name;
      renderUniformChips();
    });
    $('#edUniformAddBtn').addEventListener('click', addCustomUniform);
    $('#edUniformCustom').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addCustomUniform(); }
    });
    $all('#entryForm [data-exp]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 9);
        updateExpenseTotalLabel();
      });
    });

    $('#edPhotoAddBtn').addEventListener('click', function () { $('#edPhotoInput').click(); });
    $('#edPhotoInput').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files || []);
      this.value = '';
      handlePhotoFiles(files);
    });
    $('#edPhotos').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-remove-photo]') : null;
      if (!b || !state.editing) return;
      var idx = Number(b.getAttribute('data-remove-photo'));
      var p = state.editing.photos[idx];
      if (!p) return;
      if (!p.isNew) state.editing.removedPhotoIds.push(p.id);
      state.editing.photos.splice(idx, 1);
      renderEditorPhotos();
    });
    ['#edHanwhaScore', '#edOppScore'].forEach(function (sel) {
      $(sel).addEventListener('input', function () {
        var v = this.value.replace(/[^0-9]/g, '').slice(0, 2);
        if (v !== this.value) this.value = v;
        updateResultPreview();
      });
    });
    $('#edTodayBtn').addEventListener('click', function () {
      if (!state.editing) return;
      $('#edDate').value = todayStr();
      state.editing.draft.date = todayStr();
    });
    $('#entryForm').addEventListener('submit', function (e) { e.preventDefault(); saveEntryFromForm(); });
    $('#edSaveBtn').addEventListener('click', function () { saveEntryFromForm(); });
    $('#edDeleteBtn').addEventListener('click', async function () {
      if (!state.editing || state.editing.mode !== 'edit') return;
      var id = state.editing.entryId;
      var ok = await deleteEntryById(id);
      if (ok) {
        state.editing = null;
        closeOverlay('#editorOverlay');
        renderCurrent();
        toast('기록을 삭제했어요');
      }
    });

    /* 상세 시트 */
    $('#detailEditBtn').addEventListener('click', function () {
      var id = state.detailId;
      if (!id) return;
      closeDetail();
      openEditor({ entryId: id });
    });
    $('#detailDeleteBtn').addEventListener('click', async function () {
      var id = state.detailId;
      if (!id) return;
      var ok = await deleteEntryById(id);
      if (ok) {
        closeDetail();
        renderCurrent();
        toast('기록을 삭제했어요');
      }
    });

    /* 설정/백업 */
    $('#btnExport').addEventListener('click', function () {
      var checked = document.querySelector('input[name="exportMode"]:checked');
      var includePhotos = !checked || checked.value === 'full';
      exportBackup(includePhotos);
    });
    $('#btnImport').addEventListener('click', function () { $('#importFile').click(); });
    $('#importFile').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (f) handleImportFile(f);
    });
    $('#btnInstall').addEventListener('click', function () {
      if (!state.deferredInstall) return;
      state.deferredInstall.prompt();
      var ev = state.deferredInstall;
      if (ev.userChoice && ev.userChoice.then) {
        ev.userChoice.then(function () {
          state.deferredInstall = null;
          updateSettingsSummary();
        }).catch(function () { state.deferredInstall = null; });
      } else {
        state.deferredInstall = null;
        updateSettingsSummary();
      }
    });
    $('#btnWipe').addEventListener('click', wipeAll);

    /* v2: 굿즈 컬렉션 편집 시트 */
    $('#gdCats').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-gcat]') : null;
      if (!b || !state.goodsEditing) return;
      state.goodsEditing.draft.category = b.getAttribute('data-gcat');
      renderGoodsCatChips();
    });
    $('#gdPhotoAddBtn').addEventListener('click', function () { $('#gdPhotoInput').click(); });
    $('#gdPhotoInput').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (f) handleGoodsPhotoFile(f);
    });
    $('#gdPhoto').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-remove-gphoto]') : null;
      if (!b || !state.goodsEditing) return;
      var old = state.goodsEditing.photo;
      if (old && !old.isNew) state.goodsEditing.removedPhotoId = old.id;
      state.goodsEditing.photo = null;
      renderGoodsPhoto();
    });
    $('#goodsForm').addEventListener('submit', function (e) { e.preventDefault(); saveGoodsFromForm(); });
    $('#gdSaveBtn').addEventListener('click', function () { saveGoodsFromForm(); });
    $('#gdDeleteBtn').addEventListener('click', async function () {
      if (!state.goodsEditing || state.goodsEditing.mode !== 'edit') return;
      var gid = state.goodsEditing.id;
      state.goodsEditing = null;
      closeOverlay('#goodsOverlay');
      await deleteGoodsById(gid);
    });
    $('#goodsOverlay').addEventListener('click', function (e) { if (e.target === this) closeGoodsEditor(); });

    /* 앱 설치 프롬프트 */
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      state.deferredInstall = e;
      if ($('#settingsOverlay').classList.contains('open')) updateSettingsSummary();
    });
    window.addEventListener('appinstalled', function () {
      state.deferredInstall = null;
      toast('홈 화면에 추가됐어요 🎉');
    });
  }

  /* =========================================================
     20. 서비스 워커 & 초기화
     ========================================================= */

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    var host = location.hostname;
    var secure = location.protocol === 'https:' || host === 'localhost' || host === '127.0.0.1';
    if (!secure) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.warn('SW registration failed', err);
      });
    });
  }

  function init() {
    loadPrefs();
    state.entries = loadEntries().map(normalizeEntry);
    state.goods = loadGoods().map(normalizeGoods);
    state.calMonth = (function () {
      var n = new Date();
      return { y: n.getFullYear(), m: n.getMonth() + 1 };
    })();
    state.calSelected = todayStr();
    state.calView = state.prefs.calView === 'list' ? 'list' : 'calendar';

    initGamesSync();
    initScheduleSync();
    initStadiumsSync();
    fillStadiumSelect();
    bindEvents();
    switchTab('home', true);

    loadPhotosFromDB().then(function () {
      if (state.tab !== 'home') renderCurrent();
    });

    fetchGames(false);
    fetchSchedule();
    fetchStadiums(false);
    registerServiceWorker();

    /* 바로가기: ?add=1 로 열면 편집 시트가 열려요 */
    var params = new URLSearchParams(location.search);
    if (params.get('add') === '1') {
      setTimeout(function () { openEditor({ prefill: defaultPrefill() }); }, 60);
    }
    var tabParam = params.get('tab');
    if (tabParam && ['home', 'calendar', 'log', 'stadium', 'stats'].indexOf(tabParam) !== -1) {
      switchTab(tabParam, true);
    }

    /* 탭으로 돌아오면 5분 이상 지난 경기 정보 새로 고침 */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      var last = state.gamesAt ? new Date(state.gamesAt).getTime() : 0;
      if (Date.now() - last > 5 * 60 * 1000) fetchGames(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
