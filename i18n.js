// 言語の切り替え（日本語・英語・繁体字中国語・韓国語・スペイン語・ポルトガル語）。
// 言語は「この端末で選んだ言語」→ 無ければ端末の言語（どれにも当たらなければ英語）で決まる。?lang=xx で上書きもできる。
// 切り替えたらページを読み込み直す（画面ごとに描き直すより確実なので）。
//   I18N.L(日本語, 英語, [値…]) … いまの言語の文を返す。英語の文をキーにして i18n-tr.js の訳を引く。{0} {1} は値で埋める
//   I18N.T(日本語)             … 下の表の擬音・決まった言葉を、いまの言語にする
//   I18N.tr(英語)              … 英語の文を、いまの言語にする
//   HTMLの data-en / data-en-aria / data-en-placeholder は日本語以外のときに差し替える
// 訳を直すときは tools/i18n_tr/*.txt を直して `python3 tools/i18n_tool.py build`
(function () {
  const KEY = 'kanji-fighter-lang';
  const LANGS = ['ja', 'en', 'zh', 'ko', 'es', 'pt'];
  // 言語の一覧に出す名前（その言語自身の書き方で）
  const NAMES = { ja: '日本語', en: 'English', zh: '繁體中文', ko: '한국어', es: 'Español', pt: 'Português' };
  const LOCALES = { ja: 'ja-JP', en: 'en-US', zh: 'zh-TW', ko: 'ko-KR', es: 'es', pt: 'pt-BR' };
  const pickLang = (s) => { s = String(s || '').toLowerCase(); return LANGS.find((k) => s === k || s.startsWith(k + '-')) || null; };
  let lang = null;
  try { lang = pickLang(new URLSearchParams(location.search).get('lang')); } catch (e) {}
  if (!lang) try { lang = pickLang(localStorage.getItem(KEY)); } catch (e) {}
  if (!lang) for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'ja'])) { lang = pickLang(l); if (lang) break; }
  if (!lang) lang = 'en';
  const en = lang !== 'ja';                       // 日本語以外（英語の文を元にする）
  const cjk = lang === 'ja' || lang === 'zh';     // 漢字の言語（1文字ずつ折り返す・字を大きめに）
  const latin = lang === 'en' || lang === 'es' || lang === 'pt';   // アルファベットの言語（長くなるので字を少し小さく）
  const TR = (window.I18N_TR && window.I18N_TR[lang]) || {};

  // 擬音・技の名前・決まった言葉（日本語 → 英語。英語以外は英語から訳を引く）
  const EN = {
    // 技
    '対空!': 'ANTI-AIR!', 'フルスイング!': 'FULL SWING!', '横薙ぎ!': 'SWEEP!', '突き!': 'STAB!', '叩きつけ!': 'SLAM!',
    '急降下!': 'DIVE BOMB!', '居合!': 'QUICKDRAW!', 'ズルズル!': 'SLUUURP!', 'ビヨーン!': 'BOING!',
    // キャラの状態
    'ヒック': 'hic', 'よいしょ': 'oof', 'ワハハ': 'HAHA', 'くさっ!': 'STINKY!', 'ニャー': 'MEOW', 'ドサッ': 'THUD',
    'スカッ': 'MISS', '蘇った!': 'REVIVED!', 'ヒュン': 'FWIP', 'ゴォー': 'FWOOSH', 'ドーン': 'BOOM', 'ゴォォォー!!': 'FWOOOOSH!!',
    'バババン': 'BANG BANG BANG', 'シュッ': 'SHING', 'シュルル': 'WHIRR', 'えいっ♡': 'TAKE THIS♡', 'パッ': 'POOF', 'キラン': 'TING',
    '無の境地': 'ZEN MODE', 'プゥ〜': 'PFFFT~', 'モー!': 'MOO!', 'ゴゴゴゴ…': 'RUMBLE…', 'ザブーン': 'SPLASH', 'バサッ': 'FLAP',
    'スッ…': 'fade…', 'アオーン!': 'AWOOOO!', '推せる!!': 'STAN!!', 'ズブズブ': 'GLORP', 'ワーッ!!': 'WAAAH!!', 'ビクッ': 'EEK',
    'ポイッ': 'TOSS', 'ガシャン': 'CLANK', '無効': 'NULLIFIED', 'ドロン（分身）': 'POOF (DECOY)', 'キラン（反射）': 'TING (REFLECT)',
    'ガード': 'GUARD', 'ハッ!': 'HUH!', 'ダウン!': 'DOWN!', '魔法!': 'MAGIC!',
    // 当たったときの効果
    'アチチ!': 'HOT HOT!', 'ビリビリ': 'BZZZT', 'カチーン': 'FROZEN', 'ゴオオッ!!': 'WHOOOSH!!', 'ズドン': 'KA-THOOM',
    'ドカーン!!': 'KABOOM!!', 'ガブッ': 'CHOMP', 'ワン!': 'WOOF!', '天罰': 'SMITE', 'ジワジワ…': 'toxic…', 'ワハハ!': 'HAHAHA!',
    'ドキッ': 'BA-DUMP', 'カチッ': 'TICK', 'からっ!': 'SPICY!', 'ムキー!': 'GRRR!', 'ゴン': 'BONK', 'ズバッ!': 'CRIT!',
    'ビュオー': 'WHOOSH', 'シャッ': 'SWISH', 'グサッ': 'THUNK', 'ピカッ': 'FLASH', 'まっくら': 'PITCH BLACK',
    'ザン': 'SLASH', 'ザン!': 'SLASH!', '出血': 'BLEED', 'ズドッ': 'THWACK', 'ザシュッ': 'SHWING', 'ビヨーン': 'BOING',
    'ジャラジャラ': 'CLINK CLANK', 'グイッ': 'YANK', 'バン': 'BANG', 'チャリーン': 'KA-CHING', '斬!!': 'CUT!!', 'ツルッ': 'SLIP',
    'ゴロゴロ': 'ROLL ROLL', 'ピヨピヨ': 'TWEET TWEET', 'ザッ': 'POCKET SAND', 'ぽわ〜ん': 'la la la~', 'ニョロ': 'SSSS',
    'ぐるぐる': 'WRAP WRAP', 'ブスッ!!': 'STAB!!', 'チクッ': 'PRICK', 'ワサワサ': 'BZZ BZZ', 'ぺちゃんこ': 'PANCAKED',
    'ドドドッ': 'STAMPEDE', 'ガブ': 'CHOMP', 'ねばー': 'STICKY', 'ズルズル': 'SLURP', 'シャキン': 'SHING', 'ゴーン': 'BONNNG',
    'うらめしや〜': 'cursed~', '滅': '滅', 'のろ〜': 'sloooow', '尊い…': 'too precious…', '…はぁ': '…sigh', 'スパッ': 'SNIP',
    // おみくじ
    '凶…': 'BAD LUCK…', '末吉': 'MEH', '吉': 'LUCKY', '中吉': 'NICE', '大吉!': 'JACKPOT!', '大大吉!!': 'MEGA JACKPOT!!',
  };

  const tr = (s) => (lang === 'en' || TR[s] == null ? s : TR[s]);
  const fill = (s, v) => (v ? String(s).replace(/\{(\d+)\}/g, (m, i) => (v[i] != null ? v[i] : m)) : s);
  function L(ja, enText, vals) {
    if (lang === 'ja') return ja;
    if (Array.isArray(enText)) return enText.map(tr);
    return fill(tr(enText), vals);
  }
  const T = (ja) => (lang !== 'ja' && EN[ja] != null ? tr(EN[ja]) : ja);

  function applyDom() {
    document.documentElement.classList.add('lang-' + lang);
    if (lang === 'ja') return;
    for (const el of document.querySelectorAll('[data-en]')) el.innerHTML = tr(el.dataset.en);
    for (const el of document.querySelectorAll('[data-en-aria]')) el.setAttribute('aria-label', tr(el.dataset.enAria));
    for (const el of document.querySelectorAll('[data-en-placeholder]')) el.setAttribute('placeholder', tr(el.dataset.enPlaceholder));
  }
  function setLang(l) {
    try { localStorage.setItem(KEY, l); } catch (e) {}
    // ?lang= で開いていたら、それを外して読み込み直す
    try { const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); location.replace(u.toString()); return; } } catch (e) {}
    location.reload();
  }

  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
  window.I18N = { lang, en, cjk, latin, locale: LOCALES[lang], LANGS, NAMES, L, T, tr, applyDom, setLang };
  applyDom();   // このファイルは画面の要素より後に読み込むので、すぐ差し替えられる
})();
