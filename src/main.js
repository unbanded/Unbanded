(function () {
  'use strict';

  var t0 = Date.now();
  var adapter = new window.BandAdapter();
  var pm = new window.PluginManager(adapter, null);
  var ui = new window.BandUI(pm, adapter);
  pm.ui = ui;

  (async function () {
    window.registerBuiltInCommands(pm);
    if (window.PluginPat || window.PluginPetPet) {
      pm.registerBuiltin(window.PluginPat || window.PluginPetPet);
    }
    if (window.PluginGames) pm.registerBuiltin(window.PluginGames);
    if (window.PluginTools) pm.registerBuiltin(window.PluginTools);
    if (window.PluginMessageLogger) pm.registerBuiltin(window.PluginMessageLogger);
    // Thème actif + CSS personnalisé (persistés)
    try { window.BTTThemes.syncBuiltins(); } catch (eSync) {}
    try { window.BTTThemes.applyActive('boot'); } catch (eTheme) { console.warn('[Unbanded] Thème :', eTheme); }
    try { window.BTTThemes.guard(); } catch (eGuardBoot) {}
    try { window.BTTThemes.squareChatField(); } catch (eShapeBoot) {}
    try { window.BTTThemes.watchChatSquare(); } catch (eShapeWatchBoot) {}
    try { window.BTTStyles.apply(window.BTTStyles.get()); } catch (eCss) { console.warn('[Unbanded] CSS perso :', eCss); }
    // Plugins persistés (imports URL/fichier des sessions précédentes)
    try { await pm.loadPersisted(); } catch (ePersist) { console.warn('[Unbanded] Plugins persistés :', ePersist); }
    window.BTTI18n.init();
    ui.inject();
    // API publique (plugins avancés, console, scripts externes).
    try {
      window.Unbanded = {
        version: window.BTT_VERSION || 'dev',
        adapter: adapter,
        pm: pm,
        ui: ui,
        store: window.BTTStore,
        themes: window.BTTThemes,
        styles: window.BTTStyles,
        toast: window.__BTT_toast,
        openSettings: function (tab) { return ui.openSettings(tab); },
        closeSettings: function () { return ui.closeSettings(); },
        // Diagnostic thème : utile pour vérifier ce que voit réellement le script.
        diag: function () {
          var out = { version: window.BTT_VERSION || 'dev', active: null, intent: null, applied: null, accent: null, themes: 0 };
          try { out.active = window.BTTStore.get('activeTheme', null); } catch (e1) {}
          try { out.intent = window.BTTStore.get('themeIntent', null); } catch (e2) {}
          try { out.themes = window.BTTThemes.list().length; } catch (e3) {}
          try {
            var t = window.BTTThemes.get(out.active || 'default');
            out.applied = t && t.id;
          } catch (e4) {}
          try { out.accent = getComputedStyle(document.documentElement).getPropertyValue('--btt-accent').trim(); } catch (e5) {}
          try {
            var log = window.__BTT_themeWriteLog || [];
            out.defaultWrites = log.length;
            out.lastDefaultWrite = log.length ? log[log.length - 1] : null;
          } catch (e6) {}
          try { out.chatSquare = typeof window.BTTThemes.squareChatField === 'function' ? 'ok' : 'old-script'; }
          catch (e7) { out.chatSquare = 'old-script'; }
          try { out.chatSquareWatch = typeof window.BTTThemes.watchChatSquare === 'function' ? 'ok' : 'old-script'; }
          catch (e8) { out.chatSquareWatch = 'old-script'; }
          return out;
        },
        registerCommand: function (name, desc, handler) { return pm.registerCommand(name, desc, handler); },
        registerAlias: function (alias, target) { return pm.registerAlias(alias, target); },
        // Ajout express de plugin (content-script privé / console).
        // Ex : Unbanded.addPlugin('https://…/mon-plugin.js')
        addPlugin: function (url, opts) { return pm.loadPlugin(url, opts); }
      };
    } catch (eApi) { console.warn('[Unbanded] API publique :', eApi); }
    var showToast = true;
    try { showToast = window.BTTStore.get('startupToast', true) !== false; } catch (eOpt) {}
    var ms = Date.now() - t0;
    if (showToast && window.__BTT_toast) {
      window.__BTT_toast(window.BTTI18n.t('toast.loaded', {v: window.BTT_VERSION || 'dev', ms: ms}), 'ok');
    }
    console.log('[Unbanded] Prêt en ' + ms + ' ms. Plugins : ' + pm.plugins.size + ' | Commandes : ' + pm.commands.size);
    try {
      var diagBoot = window.Unbanded.diag();
      console.log('[Unbanded] v' + diagBoot.version + ' · thème=' + diagBoot.active + ' · intent=' + diagBoot.intent + ' · accent=' + diagBoot.accent + ' · ' + diagBoot.themes + ' thèmes');
    } catch (eDiag) {}
    var tick = setInterval(function () {
      try { ui.ensureInjected(); } catch (e) {}
      // Ré-ancre les couches CSS en fin de <head> : le SPA de band.us peut
      // déplacer/supplanter les <style> lors des navigations → le CSS perso
      // et le thème restent appliqués à tout le site en permanence.
      try { window.BTTThemes.guard(); } catch (eG0) {}
      try { window.BTTThemes.applyActive('tick1'); } catch (e) {}
      try { window.BTTStyles.apply(window.BTTStyles.get()); } catch (e) {}
      try { window.BTTStyles.keepCustomLast(); } catch (e) {}
      try { window.BTTStyles.repair(); } catch (e) {}
      // Le theme doit avoir le dernier mot apres les styles (le SPA peut avoir
      // deplace les noeuds <style> entre-temps).
      try { window.BTTThemes.applyActive('tick2'); } catch (e) {}
      try { window.BTTThemes.squareChatField(); } catch (eShape) {}
      try { window.BTTThemes.watchChatSquare(); } catch (eShapeWatch) {}
    }, 2500);
    if (tick && typeof tick.unref === 'function') tick.unref();
    // Garde rapide : si une autre instance/onglet remet le thème à "default"
    // entre deux ticks, on le restaure en moins d'une seconde.
    var guardTick = setInterval(function () {
      try { window.BTTThemes.guard(); } catch (e) {}
      try { window.BTTThemes.squareChatField(); } catch (eShape) {}
    }, 700);
    if (guardTick && typeof guardTick.unref === 'function') guardTick.unref();
  })();
})();
