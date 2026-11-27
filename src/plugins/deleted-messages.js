/**
 * Plugin builtin "message-logger" — archive les messages et affiche en rouge
 * ceux qui sont supprimés.
 *
 *   /msglog            affiche l'état (archivés / supprimés détectés)
 *   /msglog clear      vide l'archive
 *   /msglog on|off     active/désactive la détection
 *
 * Fonctionnement : observe le DOM du chat, capture les messages entrants dans
 * une archive bornée, et quand un nœud message disparaît, insère un marqueur
 * rouge avec le contenu original.
 */
(function () {
  'use strict';

  var STORE_KEY = 'msglog';
  var MAX_ARCHIVE = 500;
  var MAX_DELETED = 200;

  function store() { return window.BTTStore || null; }
  function toast(msg, type) { try { (window.__BTT_toast || function () {})(msg, type); } catch (e) {} }
  function t(key, fb, params) {
    try {
      if (window.BTTI18n && typeof window.BTTI18n.t === 'function') {
        var s = window.BTTI18n.t(key, params);
        if (s && s !== key) return s;
      }
    } catch (e) {}
    if (params) {
      for (var p in params) if (Object.prototype.hasOwnProperty.call(params, p)) fb = String(fb).split('{' + p + '}').join(String(params[p]));
    }
    return fb;
  }

  function now() { return Date.now(); }
  function uid() { return now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }

  function loadState() {
    try {
      var s = store();
      var v = s ? s.get(STORE_KEY, null) : null;
      if (v && typeof v === 'object') return v;
    } catch (e) {}
    return { enabled: true, archive: [], deleted: [] };
  }

  function saveState(st) {
    try {
      var s = store();
      if (!s) return;
      // Ne persiste qu'un résumé borné pour éviter de gonfler localStorage.
      s.set(STORE_KEY, {
        enabled: st.enabled !== false,
        archive: (st.archive || []).slice(-MAX_ARCHIVE).map(function (m) {
          return { id: m.id, text: m.text, author: m.author, at: m.at, channel: m.channel };
        }),
        deleted: (st.deleted || []).slice(-MAX_DELETED)
      });
    } catch (e) {}
  }

  function normalizeText(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }

  function isOwnUi(node) {
    try { return !!(node && node.closest && node.closest('[data-bt-root]')); } catch (e) { return false; }
  }

  function findChatRoot() {
    try {
      var sels = [
        '[data-testid="chat-messages"]',
        '.chat-messages',
        '.message-list',
        '.msg-container',
        '[class*="messageList" i]',
        '[class*="chatList" i]',
        '[class*="chatRoom" i]',
        '[class*="conversation" i]',
        '[role="main"]'
      ];
      for (var i = 0; i < sels.length; i++) {
        var el = document.querySelector(sels[i]);
        if (el) return el;
      }
    } catch (e) {}
    return document.body;
  }

  function messageNodes(root) {
    var out = [];
    if (!root || !root.querySelectorAll) return out;
    try {
      var nodes = root.querySelectorAll(
        '[class*="message" i],[class*="msg" i],[class*="bubble" i],[class*="chatItem" i],[data-message-id],[data-msg-id]'
      );
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!n || isOwnUi(n)) continue;
        if (n.__btMsglogIgnore) continue;
        // Heuristique : éviter de capturer de gros conteneurs.
        var txt = normalizeText(n.innerText || n.textContent || '');
        if (!txt || txt.length > 4000) continue;
        out.push(n);
      }
    } catch (e) {}
    return out;
  }

  function extractAuthor(node) {
    try {
      var a = node.querySelector('[class*="name" i],[class*="author" i],[class*="nick" i],[class*="sender" i],[class*="user" i]');
      if (a) {
        var t = normalizeText(a.textContent || a.getAttribute('title') || a.getAttribute('alt') || '');
        if (t && t.length < 80) return t;
      }
      var img = node.querySelector('img[alt],img[title]');
      if (img) {
        var t2 = normalizeText(img.getAttribute('alt') || img.getAttribute('title') || '');
        if (t2 && t2.length < 80) return t2;
      }
    } catch (e) {}
    return '';
  }

  function extractText(node) {
    try {
      // Préfère des sous-nœuds de contenu texte, sinon texte global.
      var parts = [];
      var candidates = node.querySelectorAll('[class*="text" i],[class*="content" i],[class*="body" i],[class*="bubble" i] p,[class*="bubble" i] span');
      var list = candidates && candidates.length ? candidates : [node];
      for (var i = 0; i < list.length && i < 30; i++) {
        var n = list[i];
        if (!n || isOwnUi(n)) continue;
        if (n.querySelector && n.querySelector('[class*="message" i] [class*="message" i]')) continue;
        var txt = normalizeText(n.innerText || n.textContent || '');
        if (txt) parts.push(txt);
      }
      var joined = normalizeText(parts.join(' '));
      if (joined) return joined.slice(0, 2000);
      return normalizeText(node.innerText || node.textContent || '').slice(0, 2000);
    } catch (e) { return ''; }
  }

  function ensureStyle() {
    try {
      if (document.getElementById('bt-msglog-style')) return;
      var st = document.createElement('style');
      st.id = 'bt-msglog-style';
      st.setAttribute('data-bt-root', '1');
      st.textContent =
        '.bt-msglog-deleted{' +
          'color:#ff6b6b !important;' +
          'background:rgba(255,107,107,.08) !important;' +
          'border-left:3px solid #ff6b6b !important;' +
          'padding:6px 8px !important;' +
          'border-radius:6px !important;' +
          'font-style:italic !important;' +
          'white-space:pre-wrap !important;' +
          'word-break:break-word !important;' +
          'line-height:1.35 !important;' +
        '}' +
        '.bt-msglog-deleted .bt-msglog-meta{' +
          'display:block;font-size:11px;opacity:.85;margin-bottom:2px;font-style:normal;' +
        '}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  function makeDeletedMarker(snapshot) {
    var wrap = document.createElement('div');
    wrap.className = 'bt-msglog-deleted';
    wrap.setAttribute('data-bt-root', '1');
    wrap.__btMsglogIgnore = true;
    var meta = document.createElement('span');
    meta.className = 'bt-msglog-meta';
    var who = snapshot && snapshot.author ? snapshot.author : t('msglog.unknown', 'Unknown');
    var when = snapshot && snapshot.at ? new Date(snapshot.at).toLocaleTimeString() : '';
    meta.textContent = t('msglog.deletedLabel', 'Deleted message') + (who ? ' — ' + who : '') + (when ? ' (' + when + ')' : '');
    var body = document.createElement('div');
    body.textContent = snapshot && snapshot.text ? snapshot.text : t('msglog.empty', '(empty message)');
    wrap.appendChild(meta);
    wrap.appendChild(body);
    return wrap;
  }

  var PLUGIN = {
    name: 'message-logger',
    version: '1.0.0',
    description: 'Archives messages and shows deleted ones in red',
    descriptionKey: 'plg.desc.messagelogger',

    onLoad: function (ctx) {
      var self = this;
      var st = loadState();
      self._state = st;
      self._tracked = new WeakMap(); // node -> snapshot
      self._seenIds = new Set();
      self._observer = null;
      self._poll = null;
      self._saveTimer = null;

      function scheduleSave() {
        if (self._saveTimer) return;
        self._saveTimer = setTimeout(function () { self._saveTimer = null; saveState(st); }, 1500);
      }

      function remember(snapshot) {
        if (!snapshot || !snapshot.text) return;
        st.archive.push(snapshot);
        if (st.archive.length > MAX_ARCHIVE) st.archive = st.archive.slice(-MAX_ARCHIVE);
        if (snapshot.id) self._seenIds.add(snapshot.id);
        scheduleSave();
      }

      function snapshotForNode(node) {
        var text = extractText(node);
        if (!text) return null;
        var author = extractAuthor(node);
        var channel = '';
        try { channel = ctx.getCurrentChannelId ? String(ctx.getCurrentChannelId() || '') : ''; } catch (e) {}
        var key = channel + '|' + author + '|' + text;
        // Evite doublons évidents lors des rescans.
        if (self._seenIds.has(key)) {
          var prev = self._tracked.get(node);
          if (prev) return prev;
        }
        var snap = { id: key, text: text, author: author, at: now(), channel: channel };
        self._seenIds.add(key);
        return snap;
      }

      function trackNode(node) {
        if (!st.enabled) return;
        if (!node || node.nodeType !== 1 || isOwnUi(node) || node.__btMsglogIgnore) return;
        if (self._tracked.has(node)) return;
        var snap = snapshotForNode(node);
        if (!snap) return;
        self._tracked.set(node, snap);
        remember(snap);
      }

      function scan(root) {
        if (!st.enabled) return;
        var nodes = messageNodes(root || document);
        for (var i = 0; i < nodes.length; i++) trackNode(nodes[i]);
      }

      function markDeleted(snap, parent, nextSibling) {
        if (!snap || !snap.text) return;
        st.deleted.push({ id: snap.id, text: snap.text, author: snap.author, at: snap.at, deletedAt: now() });
        if (st.deleted.length > MAX_DELETED) st.deleted = st.deleted.slice(-MAX_DELETED);
        scheduleSave();
        try {
          ensureStyle();
          var marker = makeDeletedMarker(snap);
          if (parent && parent.isConnected) {
            if (nextSibling && nextSibling.parentNode === parent) parent.insertBefore(marker, nextSibling);
            else parent.appendChild(marker);
          }
        } catch (e) {}
      }

      function handleRemoved(node) {
        if (!st.enabled || !node) return;
        if (node.nodeType === 1) {
          if (node.__btMsglogIgnore || isOwnUi(node)) return;
          var snap = self._tracked.get(node);
          if (snap) {
            markDeleted(snap, node.parentNode, node.nextSibling);
            self._tracked.delete(node);
          }
          // Descendants supprimés avec le conteneur.
          if (node.querySelectorAll) {
            var kids = node.querySelectorAll('[class*="message" i],[class*="msg" i],[class*="bubble" i],[class*="chatItem" i]');
            for (var i = 0; i < kids.length; i++) {
              var k = kids[i];
              var ks = self._tracked.get(k);
              if (ks) {
                // Parent du message supprimé est déjà parti; on évite double insertion.
                self._tracked.delete(k);
                st.deleted.push({ id: ks.id, text: ks.text, author: ks.author, at: ks.at, deletedAt: now() });
              }
            }
          }
        }
      }

      function onMutations(muts) {
        if (!st.enabled) return;
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (!m) continue;
          if (m.addedNodes && m.addedNodes.length) {
            for (var a = 0; a < m.addedNodes.length; a++) {
              var an = m.addedNodes[a];
              if (!an || an.nodeType !== 1) continue;
              if (an.__btMsglogIgnore || isOwnUi(an)) continue;
              trackNode(an);
              scan(an);
            }
          }
          if (m.removedNodes && m.removedNodes.length) {
            for (var r = 0; r < m.removedNodes.length; r++) {
              handleRemoved(m.removedNodes[r]);
            }
          }
        }
      }

      function startObserver() {
        if (self._observer) return;
        try {
          ensureStyle();
          var root = findChatRoot();
          scan(root);
          self._observer = new MutationObserver(onMutations);
          self._observer.observe(root || document.body || document.documentElement, { childList: true, subtree: true });
        } catch (e) {
          ctx.log('msglog observer error', e);
        }
        // Rescan périodique léger pour SPA/re-renders.
        try {
          self._poll = setInterval(function () {
            try {
              if (!st.enabled) return;
              var r = findChatRoot();
              scan(r);
              // Si root a changé, rebrancher observer.
              if (self._observer && r && self._observerRoot !== r) {
                self._observer.disconnect();
                self._observer.observe(r, { childList: true, subtree: true });
                self._observerRoot = r;
              } else if (!self._observerRoot) {
                self._observerRoot = r;
              }
            } catch (e) {}
          }, 2500);
        } catch (e) {}
      }

      function stopObserver() {
        if (self._observer) { try { self._observer.disconnect(); } catch (e) {} self._observer = null; }
        if (self._poll) { try { clearInterval(self._poll); } catch (e) {} self._poll = null; }
      }

      ctx.registerCommand('msglog', 'Message logger status / controls', async function (args) {
        var sub = String((args && args[0]) || '').toLowerCase();
        if (sub === 'clear') {
          st.archive = [];
          st.deleted = [];
          self._seenIds.clear();
          saveState(st);
          toast(t('msglog.cleared', 'Message archive cleared'), 'ok');
          return;
        }
        if (sub === 'on' || sub === 'enable') {
          st.enabled = true;
          saveState(st);
          startObserver();
          toast(t('msglog.enabled', 'Message logger enabled'), 'ok');
          return;
        }
        if (sub === 'off' || sub === 'disable') {
          st.enabled = false;
          saveState(st);
          stopObserver();
          toast(t('msglog.disabled', 'Message logger disabled'), 'ok');
          return;
        }
        var msg = t('msglog.status', 'Message logger: {state} — {a} archived, {d} deleted detected', {
          state: st.enabled ? t('msglog.stateOn', 'ON') : t('msglog.stateOff', 'OFF'),
          a: String(st.archive.length),
          d: String(st.deleted.length)
        });
        msg += '\n' + t('msglog.usage', 'Usage: /msglog [on|off|clear]');
        toast(msg, 'ok');
      }, '/msglog [on|off|clear]');

      if (st.enabled) startObserver();
      ctx.log('Message logger loaded. Archive:', st.archive.length);
    },

    onUnload: function () {
      try { if (this._observer) this._observer.disconnect(); } catch (e) {}
      try { if (this._poll) clearInterval(this._poll); } catch (e) {}
      try { if (this._saveTimer) { clearTimeout(this._saveTimer); saveState(this._state); } } catch (e) {}
      this._observer = null;
      this._poll = null;
    }
  };

  window.PluginMessageLogger = PLUGIN;
  if (typeof module !== 'undefined' && module.exports) module.exports = PLUGIN;
})();