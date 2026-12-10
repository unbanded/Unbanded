/**
 * BTTStore - Persistance locale (localStorage si disponible, mémoire sinon).
 * Clés préfixées "btt:", valeurs JSON.
 */
(function () {
  var PREFIX = 'btt:';
  var memory = {};
  var hasLS = false;

  // --- Diagnostic : journalise qui remet le thème à "default". ---
  // Permet d'identifier une ancienne instance / un autre contexte qui écrase
  // le choix utilisateur (visible dans /debug et Unbanded.diag()).
  try {
    if (typeof localStorage !== 'undefined' && localStorage && !window.__BTT_themeWriteLog) {
      window.__BTT_themeWriteLog = [];
      var _logWrite = function (kind, raw) {
        try {
          var st = '';
          try { st = String(new Error().stack || '').split('\n').slice(2, 6).join(' | '); } catch (e0) {}
          var entry = { kind: kind, at: Date.now(), raw: String(raw), stack: st };
          window.__BTT_themeWriteLog.push(entry);
          if (window.__BTT_themeWriteLog.length > 30) window.__BTT_themeWriteLog.shift();
          try { console.warn('[Unbanded] activeTheme <- ' + kind + ' ' + raw + '\n' + st); } catch (e1) {}
        } catch (e2) {}
      };
      var _origSet = localStorage.setItem.bind(localStorage);
      localStorage.setItem = function (k, v) {
        if (k === PREFIX + 'activeTheme') {
          try {
            var parsed = JSON.parse(String(v));
            if (parsed === 'default') _logWrite('set', v);
          } catch (e3) { if (String(v).indexOf('default') !== -1) _logWrite('set', v); }
        }
        return _origSet(k, v);
      };
      var _origRemove = localStorage.removeItem.bind(localStorage);
      localStorage.removeItem = function (k) {
        if (k === PREFIX + 'activeTheme') _logWrite('remove', '');
        return _origRemove(k);
      };
      var _origClear = localStorage.clear.bind(localStorage);
      localStorage.clear = function () { _logWrite('clear', ''); return _origClear(); };
    }
  } catch (eDiagLS) {}

  try {
    hasLS = typeof localStorage !== 'undefined' && !!localStorage;
    if (hasLS) {
      localStorage.setItem(PREFIX + '__probe', '1');
      localStorage.removeItem(PREFIX + '__probe');
    }
  } catch (e) { hasLS = false; }

  function get(key, def) {
    try {
      var raw = null;
      if (hasLS) raw = localStorage.getItem(PREFIX + key);
      else if (Object.prototype.hasOwnProperty.call(memory, key)) raw = memory[key];
      if (raw == null) return def;
      return JSON.parse(raw);
    } catch (e) { return def; }
  }

  function set(key, value, opts) {
    var raw;
    try { raw = JSON.stringify(value); } catch (e) { return; }
    // Protection : évite qu'un autre script/état transitoire écrase le thème choisi
    // avec "default". Seules les actions explicites peuvent remettre default.
    if (key === 'activeTheme' && value === 'default' && !(opts && opts.allowDefault)) {
      return;
    }
    try {
      if (hasLS) localStorage.setItem(PREFIX + key, raw);
      else memory[key] = raw;
    } catch (e) { memory[key] = raw; }
  }

  function remove(key) {
    try {
      if (hasLS) localStorage.removeItem(PREFIX + key);
      delete memory[key];
    } catch (e) {}
  }

  window.BTTStore = { get: get, set: set, remove: remove, PREFIX: PREFIX };
  if (typeof module !== 'undefined' && module.exports) module.exports = window.BTTStore;
})();