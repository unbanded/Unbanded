/**
 * Plugin builtin "afk" — répondeur automatique aux mentions tant que le
 * statut AFK est actif.
 *
 *   /afk [message]   active le statut (message optionnel, défaut i18n)
 *   /unafk           désactive le statut
 *   /unfak           alias de /unafk
 *   /rmafk           alias de /unafk  ("return / remove afk")
 *
 * Le statut est persisté dans BTTStore. Détecte les nouveaux messages via
 * MutationObserver (production) ou ctx.api.onNewMessage (demo). Répond une
 * seule fois par expéditeur toutes les COOLDOWN_MS pour éviter le spam.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'afk';
  var COOLDOWN_MS = 60000; // 60 s entre deux réponses au même expéditeur
  var TOAST = window.__BTT_toast || function () {};
  var STORE = window.BTTStore || null;
  var I18N  = window.BTTI18n || null;

  /** Traduction avec repli anglais brut. */
  function t(key) {
    try {
      if (I18N && typeof I18N.t === 'function') {
        var s = I18N.t(key);
        if (s != null && s !== key) return s;
      }
    } catch (e) {}
    var FALLBACK = {
      'afk.default': "I'm away from keyboard right now. I'll get back to you soon.",
      'afk.active':  "AFK mode activated: {msg}",
      'afk.replied': "[AFK auto-replied]",
      'afk.cleared': "AFK mode deactivated.",
      'afk.alreadyOffline': "You're already AFK."
    };
    return FALLBACK[key] || key;
  }
  /** Lit l'état AFK depuis le store. */
  function readState() {
    try { return STORE ? STORE.get(STORAGE_KEY, null) : null; } catch (e) { return null; }
  }
  /** Écrit l'état AFK dans le store. */
  function writeState(state) {
    try { if (STORE) STORE.set(STORAGE_KEY, state); } catch (e) {}
  }
  /** Efface l'état AFK du store. */
  function clearState() {
    try { if (STORE) STORE.remove(STORAGE_KEY); } catch (e) {}
  }

  /**
   * Vérifie si un texte de message mentionne l'utilisateur courant.
   * @param {string} text — texte du message
   * @param {string} myName — nom de l'utilisateur courant
   * @returns {boolean}
   */
  function isMention(text, myName) {
    if (!text || !myName) return false;
    var norm = function (s) { return String(s || '').toLowerCase(); };
    var nText = norm(text);
    var nName = norm(myName);
    if (!nName) return false;
    // @mention explicite
    var atRe = new RegExp('@' + nName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (atRe.test(nText)) return true;
    // nom entre guillemets / guillemets courbes
    if (nText.indexOf('"' + nName + '"') !== -1) return true;
    if (nText.indexOf("'" + nName + "'") !== -1) return true;
    // le nom apparaît comme mot isolé (séparé par espace, ponctuation ou début/fin)
    var wordRe = new RegExp('(^|[^a-z0-9])' + nName + '(?![a-z0-9])');
    return wordRe.test(nText);
  }

  /** Substitution {param} → value dans une chaîne. */
  function subs(s, params) {
    if (!params) return s;
    try {
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) s = s.split('{' + k + '}').join(String(params[k]));
      }
    } catch (e) {}
    return s;
  }

  /**
   * Parcourt un Node (DOM) à la recherche de messages BAND et invoque le
   * callback avec { text, sender } pour chaque message trouvé.
   */
  function scanNodes(root, cb) {
    if (!root || !root.querySelectorAll) return;
    try {
      var nodes = root.querySelectorAll(
        '[class*="message" i], [class*="msg" i], [class*="bubble" i], [class*="content" i]'
      );
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var text = '';
        var sender = '';
        var txtEl = n.querySelector('[class*="text" i], [class*="body" i], [class*="content" i], span, div');
        if (txtEl) {
          text = (txtEl.textContent || txtEl.innerText || '').trim();
        }
        var authorEl = n.querySelector('[class*="name" i], [class*="author" i], [class*="nick" i], [class*="sender" i], img[alt], img[title]');
        if (authorEl) {
          sender = ((authorEl.textContent || authorEl.getAttribute('alt') || authorEl.getAttribute('title') || '').trim());
        }
        if (text && cb) cb({ text: text, sender: sender, dom: n });
      }
    } catch (e) { /* ignore parsing errors */ }
  }

  /**
   * Crée / réactive l'observateur DOM qui surveille les nouveaux messages.
   * Appelle api._onNewMessage(...) pour chaque nouveau message détecté.
   */
  function setupObserver(api) {
    var cb = api._onNewMessage;
    if (!cb) return null;
    var seen = new WeakSet();
    function handleMutation(mutations) {
      try {
        for (var mi = 0; mi < mutations.length; mi++) {
          var nodes = mutations[mi].addedNodes || [];
          for (var ni = 0; ni < nodes.length; ni++) {
            var node = nodes[ni];
            if (!node || node.nodeType !== 1) continue;
            // Node directement message
            scanNodes(node, function (msg) {
              if (seen.has(msg.dom)) return;
              seen.add(msg.dom);
              api._onNewMessage({ text: msg.text, sender: msg.sender, id: Math.random().toString(36), time: new Date() });
            });
            // Node contenant des messages
            if (node.querySelectorAll) {
              scanNodes(node, function (msg) {
                if (seen.has(msg.dom)) return;
                seen.add(msg.dom);
                api._onNewMessage({ text: msg.text, sender: msg.sender, id: Math.random().toString(36), time: new Date() });
              });
            }
          }
        }
      } catch (e) { /* ignore */ }
    }
    try {
      var mo = new MutationObserver(handleMutation);
      mo.observe(document.documentElement || document.body, { childList: true, subtree: true });
      return mo;
    } catch (e) {
      return null;
    }
  }

  var PLUGIN = {
    name: 'afk',
    version: '1.0.0',
    description: "Auto-replies to mentions while AFK ('/afk [msg]', '/unafk', '/rmafk')",
    descriptionKey: 'plg.desc.afk',

    onLoad: function (ctx) {
      var api      = ctx.api;
      var pm       = ctx.pm;
      var log      = ctx.log;
      var observer = null;

      function toast(msg, type) { try { TOAST(msg, type); } catch (e) {} }

      /** Vérifie si le statut AFK est actif. */
      function isActive() {
        var s = readState();
        return !!(s && s.active);
      }

      /** Démarre / arrête l'observateur selon l'état AFK. */
      function refreshObserver() {
        if (observer) { try { observer.disconnect(); } catch (e) {} observer = null; }
        if (!isActive()) return;

        var cb = function (msg) {
          try {
            if (!msg || !msg.text) return;
            var me = api.getCurrentUser ? api.getCurrentUser() : null;
            var myName = me && me.name ? me.name : null;
            if (!myName) return;
            // Ne pas répondre à soi-même.
            if (msg.sender && msg.sender.toLowerCase() === myName.toLowerCase()) return;
            if (!isMention(msg.text, myName)) return;
            // Cooldown par expéditeur.
            var state = readState();
            if (!state || !state.active) return;
            var now = Date.now();
            state.lastReply = state.lastReply || {};
            var key = msg.sender || msg.text;
            if (state.lastReply[key] && now - state.lastReply[key] < COOLDOWN_MS) return;
            state.lastReply[key] = now;
            writeState(state);
            // Envoi du message AFK.
            var reply = state.message || t('afk.default');
            api.sendText(reply).then(function () {
              toast(subs(t('afk.replied')));
            }).catch(function (err) {
              log('[AFK] sendText failed:', err);
            });
          } catch (err) {
            log('[AFK] handler error:', err);
          }
        };

        try { api.onNewMessage(cb); } catch (e) {}
        observer = setupObserver(api);
      }

      // --- Commandes ---------------------------------------------------

      ctx.registerCommand('afk', t("Sets AFK auto-responder for mentions"), function (args) {
        var msg = '';
        if (args && args.length) {
          msg = args.join(' ').trim();
          // Strip a leading @username that was inserted via @-autocomplete
          msg = msg.replace(/^@\S+\s*/, '').trim();
        }
        if (!msg) {
          msg = t('afk.default');
        }
        var state = readState() || {};
        if (state.active) {
          toast(t('afk.alreadyOffline'));
          return;
        }
        var st = { active: true, message: msg, since: Date.now(), lastReply: {} };
        writeState(st);
        toast(subs(t('afk.active'), { msg: msg }));
        refreshObserver();
      }, '/afk [message] — activates AFK auto-reply to mentions (type @ for participant autocomplete)');

      ctx.registerCommand('unafk', t("Deactivates AFK auto-responder"), function () {
        clearState();
        toast(t('afk.cleared'));
        if (observer) { try { observer.disconnect(); } catch (e) {} observer = null; }
      }, '/unafk — deactivates AFK mode');

      // Alias /unfak → /unafk
      try { pm.registerAlias('unfak', 'unafk'); } catch (e) {}
      // Alias /rmafk → /unafk (return / remove afk)
      try { pm.registerAlias('rmafk', 'unafk'); } catch (e) {}

      // --- Relecture de l'état AFK d'une session précédente ---
      if (isActive()) refreshObserver();

      log('Plugin afk loaded.');
    }
  };

  window.PluginAfk = PLUGIN;
  if (typeof module !== 'undefined' && module.exports) module.exports = PLUGIN;
})();

