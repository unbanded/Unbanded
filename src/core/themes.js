/**
 * BTTThemes - Thèmes d'application (v2, rétro-compatible v1).
 *
 * Format v1 (toujours supporté) :
 * {
 *   "name": "Mon thème", "author": "moi", "version": "1.0.0",
 *   "colors": { "accent": "#ff7ac6", "accentHover": "#f45fb2",
 *               "bg": "#2b1d33", "surface": "#241729", "surface2": "#3a2744",
 *               "text": "#ffe9f6", "muted": "#c7a3bd", "border": "#4a3357" },
 *   "css": "/* CSS optionnel appliqué à band.us *\/"
 * }
 *
 * Format v2 (recommandé) : mêmes champs + personnalisation étendue.
 * {
 *   "schema": 2,
 *   "name": "Mon thème", "author": "moi", "version": "2.0.0",
 *   "colors": { ...v1... },
 *   "palette": { "link": "#...", "success": "#...", "danger": "#...",
 *                "textStrong": "#...", "surface3": "#...", "shadow": "rgba(...)",
 *                "selectionBg": "#...", "selectionText": "#...",
 *                "scrollbar": "#...", "scrollbarHover": "#..." },
 *   "components": {
 *     "header":  { "bg": "#...", "text": "#...", "border": "#..." },
 *     "sidebar": { "bg": "#...", "text": "#...", "activeBg": "#..." },
 *     "card":    { "bg": "#...", "border": "#...", "hoverBg": "#..." },
 *     "button":  { "bg": "#...", "text": "#...", "hoverBg": "#..." },
 *     "input":   { "bg": "#...", "text": "#...", "border": "#...", "focusBorder": "#..." },
 *     "menu":    { "bg": "#...", "text": "#...", "hoverBg": "#..." },
 *     "chat":    { "bubbleMe": "#...", "bubbleFriend": "#...", ... },
 *     "link":    { "color": "#...", "hover": "#..." }
 *   },
 *   "radius": { "sm": "6px", "md": "10px", "lg": "14px", "pill": "999px" },
 *   "font":   { "family": "Inter, sans-serif", "size": "14px", "mono": "ui-monospace" },
 *   "vars":   { "--my-var": "#..." },
 *   "css": "/* CSS final, appliqué après le thème *\/"
 * }
 *
 * Tout est optionnel : les valeurs manquantes sont dérivées des 8 couleurs
 * de base. Un thème v1 est donc automatiquement converti en v2 à l'application.
 * Variables CSS exposées : --btt-<palette>, --btt-<composant>-<propriété>,
 * --btt-radius-*, --btt-font-*, plus les 8 --btt-* historiques.
 */
(function () {
  var SCHEMA_VERSION = 2;
  var KEYS = ['accent', 'accentHover', 'bg', 'surface', 'surface2', 'text', 'muted', 'border'];
  var DEFAULT_COLORS = {
    accent: '#6c5ce7', accentHover: '#5a4bd1',
    bg: '#232f3e', surface: '#1c2630', surface2: '#2f3e4e',
    text: '#ffffff', muted: '#aab7c4', border: '#3d4f60'
  };
  var HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

  // Couleurs sémantiques v2 (dérivées des 8 couleurs v1 si absentes).
  var PALETTE_KEYS = [
    'accentText', 'link', 'linkHover', 'success', 'warning', 'danger', 'info',
    'textStrong', 'textSoft', 'surface3', 'surfaceHover', 'overlay', 'shadow',
    'selectionBg', 'selectionText', 'scrollbar', 'scrollbarHover',
    'focusRing', 'skeleton', 'divider', 'badgeBg', 'badgeText', 'toastBg',
    'toastText', 'dropdownBg', 'dropdownText', 'toggleOn', 'toggleOff'
  ];
  // Composants v2 : chaque propriété est une couleur.
  var COMPONENTS = {
    header: ['bg', 'text', 'border'],
    sidebar: ['bg', 'text', 'border', 'activeBg', 'activeText'],
    card: ['bg', 'border', 'hoverBg'],
    button: ['bg', 'text', 'hoverBg', 'border'],
    input: ['bg', 'text', 'placeholder', 'border', 'focusBorder'],
    menu: ['bg', 'text', 'hoverBg', 'border'],
    chat: ['bg', 'headerBg', 'composerBg', 'bubbleMe', 'bubbleMeText', 'bubbleFriend', 'bubbleFriendText'],
    link: ['color', 'hover'],
    badge: ['bg', 'text', 'border'],
    toast: ['bg', 'text', 'border'],
    dropdown: ['bg', 'text', 'border', 'hoverBg'],
    toggle: ['onBg', 'onText', 'offBg', 'offText', 'border'],
    divider: ['color'],
    scrollbar: ['track', 'thumb', 'thumbHover']
  };
  var RADIUS_KEYS = ['sm', 'md', 'lg', 'pill'];
  var FONT_KEYS = ['family', 'size', 'mono'];

  // Valeur CSS sûre : couleur, longueur, police… sans injection de règle.
  var SAFE_VALUE = /^[^;{}<>@\\]+$/;
  var COLOR_VALUE = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[0-9.,%\s/]+\)|hsla?\(\s*[0-9.,%\s/]+\)|var\(--[a-zA-Z0-9_-]+\)|[a-zA-Z]{3,24})$/;
  var VAR_NAME = /^--[a-zA-Z0-9_-]+$/;

  var _lastNonDefault = 'default';
  var _appliedVars = [];

  // Garde du champ de chat carré : le site remplace le composer pendant la
  // saisie, ce qui supprime les styles inline. On réapplique immédiatement.
  var _squareObserver = null;
  var _chatObservers = [];
  var _squareScheduled = false;
  var _squareApplying = false;

  var BUILTIN = [
    { id: 'default', name: 'Site default', author: 'Unbanded', builtin: true, mode: 'dark', colors: {}, site: true },

    // --- Dark ---
    { id: 'midnight', name: 'Midnight', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#3b82f6', accentHover: '#2563eb', bg: '#0b1220', surface: '#111a2e', surface2: '#16233c', text: '#e8eef7', muted: '#8ea3bf', border: '#1f2f4a' } },
    { id: 'dracula', name: 'Dracula', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#bd93f9', accentHover: '#a77bf3', bg: '#282a36', surface: '#21222c', surface2: '#343746', text: '#f8f8f2', muted: '#9aa4c0', border: '#44475a' } },
    { id: 'nord', name: 'Nord', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#88c0d0', accentHover: '#81a1c1', bg: '#2e3440', surface: '#3b4252', surface2: '#434c5e', text: '#eceff4', muted: '#9aa5b8', border: '#4c566a' } },
    { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#cba6f7', accentHover: '#b48ef9', bg: '#1e1e2e', surface: '#181825', surface2: '#313244', text: '#cdd6f4', muted: '#9399b2', border: '#45475a' } },
    { id: 'monokai', name: 'Monokai', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#a6e22e', accentHover: '#8ec711', bg: '#272822', surface: '#1f201a', surface2: '#3e3d32', text: '#f8f8f2', muted: '#a6a28c', border: '#49483e' } },
    { id: 'sunset', name: 'Sunset', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#ff7ac6', accentHover: '#f45fb2', bg: '#2b1d33', surface: '#241729', surface2: '#3a2744', text: '#ffe9f6', muted: '#c7a3bd', border: '#4a3357' } },
    { id: 'ocean', name: 'Ocean', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#22d3ee', accentHover: '#0fb5d4', bg: '#0f2027', surface: '#132833', surface2: '#1c3644', text: '#e6f6fa', muted: '#8fb3c0', border: '#254554' } },
    { id: 'forest', name: 'Forest', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#34d399', accentHover: '#10b981', bg: '#10231a', surface: '#0d1c15', surface2: '#173125', text: '#e9f7ef', muted: '#93b8a5', border: '#1f4030' } },
    { id: 'tokyo-night', name: 'Tokyo Night', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#7aa2f7', accentHover: '#5d87e6', bg: '#1a1b26', surface: '#16161e', surface2: '#24283b', text: '#c0caf5', muted: '#565f89', border: '#414868' } },
    { id: 'gruvbox-dark', name: 'Gruvbox Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#fabd2f', accentHover: '#d79921', bg: '#282828', surface: '#1d2021', surface2: '#3c3836', text: '#ebdbb2', muted: '#a89984', border: '#504945' } },
    { id: 'solarized-dark', name: 'Solarized Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#268bd2', accentHover: '#1a6fb0', bg: '#002b36', surface: '#073642', surface2: '#0a4050', text: '#eee8d5', muted: '#93a1a1', border: '#586e75' } },
    { id: 'one-dark', name: 'One Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#61afef', accentHover: '#4e96d6', bg: '#282c34', surface: '#21252b', surface2: '#2c313c', text: '#abb2bf', muted: '#7f848e', border: '#3e4451' } },
    { id: 'rose-pine', name: 'Rosé Pine', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#c4a7e7', accentHover: '#b08dd8', bg: '#191724', surface: '#1f1d2e', surface2: '#26233a', text: '#e0def4', muted: '#908caa', border: '#403d52' } },
    { id: 'kanagawa', name: 'Kanagawa', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#7e9cd8', accentHover: '#6584c4', bg: '#1f1f28', surface: '#16161d', surface2: '#2a2a37', text: '#dcd7ba', muted: '#727169', border: '#363646' } },
    { id: 'everforest-dark', name: 'Everforest Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#a7c080', accentHover: '#93ac6e', bg: '#2d353b', surface: '#272e33', surface2: '#343f44', text: '#d3c6aa', muted: '#859289', border: '#475258' } },
    { id: 'ayu-dark', name: 'Ayu Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#e6b450', accentHover: '#d19d3a', bg: '#0b0e14', surface: '#11151c', surface2: '#1a1f29', text: '#bfbdb6', muted: '#6c7380', border: '#2d3640' } },
    { id: 'github-dark', name: 'GitHub Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#58a6ff', accentHover: '#388bfd', bg: '#0d1117', surface: '#161b22', surface2: '#21262d', text: '#c9d1d9', muted: '#8b949e', border: '#30363d' } },
    { id: 'material-dark', name: 'Material Dark', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#82aaff', accentHover: '#6b94e6', bg: '#212121', surface: '#1a1a1a', surface2: '#2c2c2c', text: '#eeffff', muted: '#8a9199', border: '#3a3a3a' } },
    { id: 'synthwave', name: 'Synthwave', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#ff7edb', accentHover: '#f060c8', bg: '#241b2f', surface: '#1a1325', surface2: '#34294f', text: '#f2f2e6', muted: '#848bbd', border: '#495495' } },
    { id: 'cyberpunk', name: 'Cyberpunk', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#fcee0a', accentHover: '#e0d400', bg: '#0a0a0f', surface: '#12121a', surface2: '#1d1d2b', text: '#f5f5f5', muted: '#8a8aa0', border: '#2e2e45' } },
    { id: 'horizon', name: 'Horizon', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#e95678', accentHover: '#d64566', bg: '#1c1e26', surface: '#16181f', surface2: '#232530', text: '#d5d8da', muted: '#6c6f93', border: '#2e303e' } },
    { id: 'palenight', name: 'Palenight', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#c792ea', accentHover: '#b07ed4', bg: '#292d3e', surface: '#232635', surface2: '#32374d', text: '#a6accd', muted: '#676e95', border: '#3f4458' } },
    { id: 'moonlight', name: 'Moonlight', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#82aaff', accentHover: '#6c94f0', bg: '#222436', surface: '#1e2030', surface2: '#2f334d', text: '#c8d3f5', muted: '#828bb8', border: '#444a73' } },
    { id: 'crimson', name: 'Crimson', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#e63946', accentHover: '#cc2f3b', bg: '#1a1112', surface: '#211517', surface2: '#331d20', text: '#f5e6e8', muted: '#b08a8f', border: '#4a282d' } },
    { id: 'amber-night', name: 'Amber Night', author: 'Unbanded', builtin: true, mode: 'dark', colors: { accent: '#f59e0b', accentHover: '#d97706', bg: '#1c1812', surface: '#17130e', surface2: '#2b2418', text: '#fef3c7', muted: '#b8a07a', border: '#443a28' } },

    // --- Light ---
    { id: 'light', name: 'Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#5b5bd6', accentHover: '#4a4ac2', bg: '#f2f4f7', surface: '#ffffff', surface2: '#e8ebf0', text: '#1c2430', muted: '#5d6b7e', border: '#d4dae2' } },
    { id: 'catppuccin-latte', name: 'Catppuccin Latte', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#8839ef', accentHover: '#7429d6', bg: '#eff1f5', surface: '#e6e9ef', surface2: '#ccd0da', text: '#4c4f69', muted: '#6c6f85', border: '#bcc0cc' } },
    { id: 'nord-light', name: 'Nord Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#5e81ac', accentHover: '#4c6f99', bg: '#eceff4', surface: '#e5e9f0', surface2: '#d8dee9', text: '#2e3440', muted: '#4c566a', border: '#c2c9d6' } },
    { id: 'solarized-light', name: 'Solarized Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#268bd2', accentHover: '#1a6fb0', bg: '#fdf6e3', surface: '#eee8d5', surface2: '#e4ddc8', text: '#073642', muted: '#586e75', border: '#d3cbb7' } },
    { id: 'github-light', name: 'GitHub Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#0969da', accentHover: '#0550ae', bg: '#ffffff', surface: '#f6f8fa', surface2: '#eaeef2', text: '#1f2328', muted: '#656d76', border: '#d0d7de' } },
    { id: 'gruvbox-light', name: 'Gruvbox Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#d65d0e', accentHover: '#af3a03', bg: '#fbf1c7', surface: '#f2e5bc', surface2: '#ebdbb2', text: '#3c3836', muted: '#665c54', border: '#d5c4a1' } },
    { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#907aa9', accentHover: '#7a6593', bg: '#faf4ed', surface: '#fffaf3', surface2: '#f2e9e1', text: '#575279', muted: '#797593', border: '#dfdad9' } },
    { id: 'one-light', name: 'One Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#4078f2', accentHover: '#3266d6', bg: '#fafafa', surface: '#ffffff', surface2: '#eaeaeb', text: '#383a42', muted: '#696c77', border: '#d3d3d4' } },
    { id: 'ayu-light', name: 'Ayu Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#f2ae49', accentHover: '#e0992f', bg: '#fcfcfc', surface: '#f3f4f5', surface2: '#e7e8e9', text: '#5c6166', muted: '#787b80', border: '#d9dadc' } },
    { id: 'material-light', name: 'Material Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#6182b8', accentHover: '#4f6fa3', bg: '#fafafa', surface: '#ffffff', surface2: '#eeeeee', text: '#546e7a', muted: '#90a4ae', border: '#dcdcdc' } },
    { id: 'everforest-light', name: 'Everforest Light', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#8da101', accentHover: '#778900', bg: '#fdf6e3', surface: '#f4f0d9', surface2: '#efebd4', text: '#5c6a72', muted: '#829181', border: '#ddd8be' } },
    { id: 'tokyo-day', name: 'Tokyo Day', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#2e7de9', accentHover: '#1f68cc', bg: '#e1e2e7', surface: '#d5d6db', surface2: '#c8c9ce', text: '#3760bf', muted: '#6172b0', border: '#b4b5b9' } },
    { id: 'paper', name: 'Paper', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#d33682', accentHover: '#b82a6e', bg: '#f5f5f0', surface: '#fffffb', surface2: '#eaeae2', text: '#333333', muted: '#666666', border: '#d6d6ce' } },
    { id: 'lavender', name: 'Lavender', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#7c3aed', accentHover: '#6d28d9', bg: '#f5f3ff', surface: '#ffffff', surface2: '#ede9fe', text: '#2e1065', muted: '#6b7280', border: '#ddd6fe' } },
    { id: 'mint', name: 'Mint', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#059669', accentHover: '#047857', bg: '#f0fdf4', surface: '#ffffff', surface2: '#dcfce7', text: '#14532d', muted: '#4b5563', border: '#bbf7d0' } },
    { id: 'peach', name: 'Peach', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#ea580c', accentHover: '#c2410c', bg: '#fff7ed', surface: '#ffffff', surface2: '#ffedd5', text: '#431407', muted: '#78716c', border: '#fed7aa' } },
    { id: 'sky', name: 'Sky', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#0284c7', accentHover: '#0369a1', bg: '#f0f9ff', surface: '#ffffff', surface2: '#e0f2fe', text: '#0c4a6e', muted: '#64748b', border: '#bae6fd' } },
    { id: 'rose-light', name: 'Rose', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#e11d48', accentHover: '#be123c', bg: '#fff1f2', surface: '#ffffff', surface2: '#ffe4e6', text: '#4c0519', muted: '#6b7280', border: '#fecdd3' } },
    { id: 'sand', name: 'Sand', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#a16207', accentHover: '#854d0e', bg: '#fefce8', surface: '#fffef5', surface2: '#fef9c3', text: '#422006', muted: '#78716c', border: '#fde68a' } },
    { id: 'cream', name: 'Cream', author: 'Unbanded', builtin: true, mode: 'light', colors: { accent: '#8b5cf6', accentHover: '#7c3aed', bg: '#fffbeb', surface: '#ffffff', surface2: '#fef3c7', text: '#1f2937', muted: '#6b7280', border: '#fde68a' } }
  ];

  function isColor(v) {
    return typeof v === 'string' && COLOR_VALUE.test(v.trim());
  }

  function safeValue(v) {
    if (typeof v !== 'string') return '';
    var s = v.trim();
    if (!s || s.length > 160 || !SAFE_VALUE.test(s)) return '';
    return s;
  }

  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    if (h.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) };
  }

  function luminance(hex) {
    var rgb = hexToRgb(hex);
    if (!rgb) return 0;
    return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
  }

  function isLightColor(hex) { return luminance(hex) > 150; }

  function mixHex(a, b, ratio) {
    var ca = hexToRgb(a), cb = hexToRgb(b);
    if (!ca || !cb) return a || b;
    var r = Math.round(ca.r + (cb.r - ca.r) * ratio);
    var g = Math.round(ca.g + (cb.g - ca.g) * ratio);
    var bl = Math.round(ca.b + (cb.b - ca.b) * ratio);
    function h2(n) { return ('0' + n.toString(16)).slice(-2); }
    return '#' + h2(r) + h2(g) + h2(bl);
  }

  function contrastOn(hex) { return isLightColor(hex) ? '#0b0b0b' : '#ffffff'; }

  function kebab(s) { return String(s).replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }); }

  function merge(colors) {
    var out = {};
    var k;
    for (var i = 0; i < KEYS.length; i++) { k = KEYS[i]; out[k] = DEFAULT_COLORS[k]; }
    if (colors && typeof colors === 'object') {
      for (var j = 0; j < KEYS.length; j++) {
        k = KEYS[j];
        if (isColor(colors[k])) out[k] = String(colors[k]).trim();
      }
    }
    return out;
  }

  /**
   * Dérive un thème v2 complet à partir des 8 couleurs de base.
   * C'est ce qui garantit qu'un thème v1 reste parfaitement lisible.
   */
  function derive(theme) {
    var c = merge(theme && theme.colors);
    var light = isLightColor(c.bg);
    var accentText = contrastOn(c.accent);
    var palette = {
      accentText: accentText,
      link: c.accent,
      linkHover: c.accentHover,
      success: light ? '#15803d' : '#22c55e',
      warning: light ? '#b45309' : '#f59e0b',
      danger: light ? '#b91c1c' : '#ef4444',
      info: light ? '#1d4ed8' : '#3b82f6',
      textStrong: c.text,
      textSoft: c.muted,
      surface3: mixHex(c.surface2, c.surface, 0.5),
      surfaceHover: mixHex(c.surface, c.surface2, 0.5),
      overlay: light ? 'rgba(15,23,42,0.35)' : 'rgba(0,0,0,0.55)',
      shadow: light ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.45)',
      selectionBg: c.accent,
      selectionText: accentText,
      scrollbar: c.border,
      scrollbarHover: c.muted,
      focusRing: mixHex(c.accent, c.bg, 0.35),
      skeleton: mixHex(c.surface2, c.surface, 0.35),
      divider: c.border,
      badgeBg: c.surface2,
      badgeText: c.text,
      toastBg: c.surface,
      toastText: c.text,
      dropdownBg: c.surface,
      dropdownText: c.text,
      toggleOn: c.accent,
      toggleOff: c.border
    };
    var components = {
      header: { bg: c.surface, text: c.text, border: c.border },
      sidebar: { bg: c.surface, text: c.text, border: c.border, activeBg: c.surface2, activeText: c.text },
      card: { bg: c.surface, border: c.border, hoverBg: palette.surfaceHover },
      button: { bg: c.accent, text: accentText, hoverBg: c.accentHover, border: c.accent },
      input: { bg: c.surface2, text: c.text, placeholder: c.muted, border: c.border, focusBorder: c.accent },
      menu: { bg: c.surface, text: c.text, hoverBg: c.surface2, border: c.border },
      chat: { bg: c.bg, headerBg: c.surface, composerBg: c.surface, bubbleMe: c.accent, bubbleMeText: accentText, bubbleFriend: c.surface, bubbleFriendText: c.text },
      link: { color: c.accent, hover: c.accentHover },
      badge: { bg: c.surface2, text: c.text, border: c.border },
      toast: { bg: c.surface, text: c.text, border: c.border },
      dropdown: { bg: c.surface, text: c.text, border: c.border, hoverBg: palette.surfaceHover },
      toggle: { onBg: c.accent, onText: '#ffffff', offBg: c.surface2, offText: c.muted, border: c.border },
      divider: { color: c.border },
      scrollbar: { track: c.bg, thumb: c.border, thumbHover: c.muted }
    };
    return {
      schema: SCHEMA_VERSION,
      colors: c,
      palette: palette,
      components: components,
      radius: { sm: '6px', md: '10px', lg: '14px', pill: '999px' },
      font: { family: '', size: '', mono: '' }
    };
  }

  /**
   * Fusionne un thème (v1 ou v2) avec les valeurs dérivées.
   * Retourne toujours un objet v2 complet et validé.
   */
  function resolve(theme) {
    var out = derive(theme);
    if (!theme || typeof theme !== 'object') return out;

    if (theme.palette && typeof theme.palette === 'object') {
      for (var i = 0; i < PALETTE_KEYS.length; i++) {
        var pk = PALETTE_KEYS[i];
        if (isColor(theme.palette[pk])) out.palette[pk] = String(theme.palette[pk]).trim();
      }
    }
    if (theme.components && typeof theme.components === 'object') {
      for (var comp in COMPONENTS) {
        if (!Object.prototype.hasOwnProperty.call(COMPONENTS, comp)) continue;
        var src = theme.components[comp];
        if (!src || typeof src !== 'object') continue;
        var props = COMPONENTS[comp];
        for (var j = 0; j < props.length; j++) {
          var prop = props[j];
          if (isColor(src[prop])) out.components[comp][prop] = String(src[prop]).trim();
        }
      }
    }
    if (theme.radius && typeof theme.radius === 'object') {
      for (var r = 0; r < RADIUS_KEYS.length; r++) {
        var rk = RADIUS_KEYS[r];
        var rv = safeValue(theme.radius[rk]);
        if (rv) out.radius[rk] = rv;
      }
    }
    if (theme.font && typeof theme.font === 'object') {
      for (var f = 0; f < FONT_KEYS.length; f++) {
        var fk = FONT_KEYS[f];
        var fv = safeValue(theme.font[fk]);
        if (fv) out.font[fk] = fv;
      }
    }
    return out;
  }

/**
 * Migre un thème v1 (seulement "colors") vers le format v2 complet.
 * Utile pour importer d'anciens thèmes sans rien casser.
 */
function migrateV1ToV2(theme) {
  if (!theme || typeof theme !== 'object') return null;
  var c = {};
  for (var i = 0; i < KEYS.length; i++) {
    var k = KEYS[i];
    if (theme.colors && isColor(theme.colors[k])) c[k] = String(theme.colors[k]).trim();
  }
  if (Object.keys(c).length === 0) return null;
  var derived = derive({ colors: c });
  return {
    schema: SCHEMA_VERSION,
    id: 'import-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: String(theme.name || 'Thème importé (v1)').trim().slice(0, 60),
    author: String(theme.author || '').trim().slice(0, 60),
    version: String(theme.version || '1.0.0').trim().slice(0, 20),
    mode: isLightColor(derived.colors.bg) ? 'light' : 'dark',
    colors: derived.colors,
    palette: derived.palette,
    components: derived.components,
    radius: derived.radius,
    font: derived.font,
    vars: {},
    css: typeof theme.css === 'string' ? theme.css.slice(0, 100000) : '',
    builtin: false,
    migratedFromV1: true
  };
}

/**
 * Détecte si les variables CSS du thème actuel sont encore présentes.
 * Si le SPA de band.us les a supprimées, on les réapplique (stabilité).
 */
function repair() {
  try {
    var intent = '';
    try { intent = String(window.BTTStore.get('themeIntent', '') || ''); } catch (e) {}
    if (!intent || intent === 'default') return false;
    var t = get(intent);
    if (!t || t.id === 'default') return false;
    var r = resolve(t);
    var root = document.documentElement;
    if (!root || !root.style) return false;
    var missing = 0;
    for (var i = 0; i < KEYS.length; i++) {
      var v = String(root.style.getPropertyValue('--btt-' + kebab(KEYS[i])) || '').trim();
      if (!v) missing++;
    }
    if (missing > 0) {
      applyVars(r, t);
      return true;
    }
    return false;
  } catch (e) { return false; }
}

/**
 * Expose les variables CSS calculées pour un thème (utilisé par l'UI/preview).
 */
function getVars(theme) {
  var t = theme || resolveFallback();
  var r = resolve(t);
  var out = {};
  for (var i = 0; i < KEYS.length; i++) out['--btt-' + kebab(KEYS[i])] = r.colors[KEYS[i]];
  for (var i = 0; i < PALETTE_KEYS.length; i++) out['--btt-' + kebab(PALETTE_KEYS[i])] = r.palette[PALETTE_KEYS[i]];
  for (var comp in COMPONENTS) {
    if (!Object.prototype.hasOwnProperty.call(COMPONENTS, comp)) continue;
    var props = COMPONENTS[comp];
    for (var j = 0; j < props.length; j++) {
      out['--btt-' + comp + '-' + kebab(props[j])] = r.components[comp][props[j]];
    }
  }
  for (var i = 0; i < RADIUS_KEYS.length; i++) out['--btt-radius-' + RADIUS_KEYS[i]] = r.radius[RADIUS_KEYS[i]];
  out['--btt-font-family'] = r.font.family;
  out['--btt-font-size'] = r.font.size;
  out['--btt-font-mono'] = r.font.mono;
  return out;
}

function setVar(name, val) {
    var root = document.documentElement;
    if (!root || !root.style) return;
    try {
      if (root.style.setProperty) root.style.setProperty(name, val);
      else root.style[name] = val;
    } catch (e) {}
  }

  function clearVars() {
    var root = document.documentElement;
    if (!root || !root.style) { _appliedVars = []; return; }
    for (var i = 0; i < _appliedVars.length; i++) {
      try { root.style.removeProperty(_appliedVars[i]); } catch (e) {}
    }
    _appliedVars = [];
  }

  /** Applique toutes les variables v2 sur <html> (et retire les obsolètes). */
  function applyVars(r, theme) {
    var i, k;
    var desired = {};
    function want(name, val) {
      if (val == null || val === '') return;
      desired[name] = String(val);
    }
    // 8 variables historiques (compat scripts v1)
    for (i = 0; i < KEYS.length; i++) {
      k = KEYS[i];
      want('--btt-' + kebab(k), r.colors[k]);
    }
    // Palette étendue
    for (i = 0; i < PALETTE_KEYS.length; i++) {
      k = PALETTE_KEYS[i];
      want('--btt-' + kebab(k), r.palette[k]);
    }
    // Composants
    for (var comp in COMPONENTS) {
      if (!Object.prototype.hasOwnProperty.call(COMPONENTS, comp)) continue;
      var props = COMPONENTS[comp];
      for (i = 0; i < props.length; i++) {
        k = props[i];
        want('--btt-' + comp + '-' + kebab(k), r.components[comp][k]);
      }
    }
    // Rayons / polices
    for (i = 0; i < RADIUS_KEYS.length; i++) want('--btt-radius-' + RADIUS_KEYS[i], r.radius[RADIUS_KEYS[i]]);
    want('--btt-font-family', r.font.family);
    want('--btt-font-size', r.font.size);
    want('--btt-font-mono', r.font.mono);
    // Variables libres du thème
    var vars = theme && theme.vars;
    if (vars && typeof vars === 'object') {
      for (var vn in vars) {
        if (!Object.prototype.hasOwnProperty.call(vars, vn)) continue;
        if (!VAR_NAME.test(vn)) continue;
        var vv = safeValue(vars[vn]);
        if (vv) want(vn, vv);
      }
    }
    // Retire les variables du thème précédent qui ne sont plus utilisées.
    var root = document.documentElement;
    for (i = 0; i < _appliedVars.length; i++) {
      var old = _appliedVars[i];
      if (!Object.prototype.hasOwnProperty.call(desired, old)) {
        try { if (root && root.style) root.style.removeProperty(old); } catch (eR) {}
      }
    }
    _appliedVars = Object.keys(desired);
    for (var name in desired) {
      if (Object.prototype.hasOwnProperty.call(desired, name)) setVar(name, desired[name]);
    }
    // Attributs utiles pour le CSS utilisateur
    try {
      if (root && root.setAttribute) {
        root.setAttribute('data-btt-theme', String((theme && theme.id) || ''));
        root.setAttribute('data-btt-mode', isLightColor(r.colors.bg) ? 'light' : 'dark');
      }
    } catch (eA) {}
  }

  function ensureStyle(id, css) {
    var head = document.head || (document.getElementsByTagName && document.getElementsByTagName('head')[0]) || document.documentElement;
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      el.setAttribute('data-bt-root', '1');
    }
    // Toujours en fin de <head> (prioritaire sur le CSS de band.us à
    // spécificité égale) ; le SPA peut déplacer les noeuds, on ré-ancre.
    try {
      if (!el.parentNode || el.parentNode !== head || head.lastChild !== el) {
        head.appendChild(el);
      }
    } catch (e) {
      try { head.appendChild(el); } catch (e2) {}
    }
    el.textContent = css || '';
  }

  // L'ancien panneau flottant (#bt-band-panel) a été supprimé :
  // plus aucun restyle nécessaire ici (la page Paramètres a son propre CSS).
  function coreCss() {
    return '';
  }

  function imported() {
    var out = [];
    try {
      var m = window.BTTStore.get('themes', {});
      for (var id in m) {
        if (!Object.prototype.hasOwnProperty.call(m, id)) continue;
        // Les miroirs de builtins (voir apply) ne sont pas des thèmes importés.
        if (m[id] && m[id].builtin) continue;
        out.push(m[id]);
      }
    } catch (e) {}
    return out;
  }

  function list() {
    // Les builtins sont miroirés dans btt:themes (voir apply) pour que les
    // anciennes instances du script puissent les résoudre : on déduplique.
    var out = BUILTIN.slice();
    var seen = {};
    for (var i = 0; i < out.length; i++) seen[out[i].id] = true;
    var imp = imported();
    for (var j = 0; j < imp.length; j++) {
      var it = imp[j];
      if (it && it.id && !seen[it.id]) { seen[it.id] = true; out.push(it); }
    }
    return out;
  }

  function get(id) {
    if (!id) return null;
    var uid = String(id);
    if (uid === 'catppuccin') uid = 'catppuccin-mocha'; // compat ancien ID
    for (var i = 0; i < BUILTIN.length; i++) if (BUILTIN[i].id === uid) return BUILTIN[i];
    try {
      var m = window.BTTStore.get('themes', {});
      if (m && Object.prototype.hasOwnProperty.call(m, uid)) return m[uid];
    } catch (e) {}
    return null;
  }


  /**
   * Miroir de TOUS les thèmes intégrés dans `btt:themes`.
   * Une ancienne instance du script (liste BUILTIN obsolète) peut ainsi
   * résoudre les nouveaux IDs au lieu de retomber sur "default" et d'écraser
   * le choix de l'utilisateur.
   */
  function syncBuiltins() {
    try {
      var mirror = window.BTTStore.get('themes', {}) || {};
      var changed = false;
      for (var i = 0; i < BUILTIN.length; i++) {
        var b = BUILTIN[i];
        if (!b || !b.id || b.id === 'default' || b.site || !b.colors) continue;
        var cur = mirror[b.id];
        if (!cur || cur.builtin !== true || !cur.colors) {
          mirror[b.id] = { id: b.id, name: b.name, author: b.author, mode: b.mode, colors: b.colors, builtin: true };
          changed = true;
        }
      }
      if (changed) window.BTTStore.set('themes', mirror);
    } catch (e) {}
  }

  function resolveFallback() {
    var id = 'default';
    try { id = String(window.BTTStore.get('activeTheme', 'default') || 'default'); } catch (e) {}
    if (id && id !== 'default' && get(id)) return get(id);
    // `themeIntent` est écrit uniquement lors d'un choix explicite : il est
    // prioritaire sur un `activeTheme` remis à "default" par un autre contexte.
    var intent = '';
    try { intent = String(window.BTTStore.get('themeIntent', '') || ''); } catch (eI) {}
    if (intent && intent !== 'default' && get(intent)) return get(intent);
    if (_lastNonDefault && _lastNonDefault !== 'default' && get(_lastNonDefault)) return get(_lastNonDefault);
    return get('default') || { id: 'default', name: 'Site default', colors: {}, builtin: true };
  }

  function apply(id, src) {
    var uid = String(id || 'default');
    var t = get(uid);
    if (!t) return resolveFallback();
    // Miroir des thèmes intégrés dans btt:themes : une ancienne instance du
    // script (liste BUILTIN obsolète) retrouve ainsi les nouveaux IDs au lieu
    // de retomber sur "default" et d'écraser le choix utilisateur.
    if (t.builtin && t.id !== 'default') {
      try {
        var mirror = window.BTTStore.get('themes', {}) || {};
        if (!Object.prototype.hasOwnProperty.call(mirror, t.id)) {
          mirror[t.id] = { id: t.id, name: t.name, author: t.author, mode: t.mode, colors: t.colors, builtin: true };
          window.BTTStore.set('themes', mirror);
        }
      } catch (eMirror) {}
    }
    // Mémorise l'intention utilisateur (clé ignorée par les anciennes versions)
    // pour pouvoir restaurer le thème si un autre contexte remet "default".
    if (src === 'settings' || src === 'import' || src === 'reset') {
      try { window.BTTStore.set('themeIntent', t.id); } catch (eIntent) {}
    }
    // Si l'ID demandé est invalide/inconnu dans ce contexte, ne pas écraser le thème actif.
    // Les ticks/états transitoires qui lisent "default" par erreur ne doivent pas casser un thème choisi.
    if (t.id === 'default') {
      var allowDefault = src === 'settings' || src === 'import' || src === 'reset' || src === 'boot';
      if (!allowDefault) {
        var cur = resolveFallback();
        if (cur && cur.id !== 'default') {
          _lastNonDefault = cur.id;
          try { window.BTTStore.set('activeTheme', cur.id); } catch (eC) {}
          return cur;
        }
      }
      try { window.BTTStore.set('activeTheme', 'default', { allowDefault: true }); } catch (eDef) {}
    } else {
      _lastNonDefault = t.id;
      try { window.BTTStore.set('activeTheme', t.id); } catch (e) {}
    }
    try {
      // Theme "site default" -> pas de variables CSS, pas de siteCss, laisse le site natif
      if (t.site) {
        clearVars();
        try {
          var rootD = document.documentElement;
          if (rootD && rootD.removeAttribute) {
            rootD.removeAttribute('data-btt-theme');
            rootD.removeAttribute('data-btt-mode');
          }
        } catch (eA) {}
        // Vide les styles de theme
        ensureStyle('bt-core-css', '');
        ensureStyle('bt-theme-css', '');
        ensureStyle('bt-theme-site', '');
        return t;
      }
      // v1 comme v2 : `resolve` complète les valeurs manquantes.
      var r = resolve(t);
      applyVars(r, t);
      ensureStyle('bt-core-css', coreCss());
      ensureStyle('bt-theme-css', t.css || '');
      ensureStyle('bt-theme-site', siteEnabled() ? siteCss(r) : '');
      // bt-theme-site doit rester juste avant bt-custom-css (dernier style utilisateur)
      // pour ne pas etre ecrase par d'autres styles injectes par le SPA.
      try {
        var siteEl = document.getElementById('bt-theme-site');
        var customEl = document.getElementById('bt-custom-css');
        if (siteEl && siteEl.parentNode) {
          if (customEl && customEl.parentNode) {
            customEl.parentNode.insertBefore(siteEl, customEl);
          } else {
            (document.head || document.documentElement).appendChild(siteEl);
          }
        }
      } catch (e2) {}
    } catch (err) {
      try { console.warn('[Unbanded] Theme apply error:', err, t && t.id); } catch (e3) {}
    }
    return t;
  }

  function siteEnabled() {
    try {
      if (window.BTTStore) return window.BTTStore.get('themeSite', true) !== false;
    } catch (e) {}
    return true;
  }

  function siteCss(r) {
    var c = r.colors;
    var p = r.palette;
    var cp = r.components;
    var rad = r.radius;
    // Recolore band.us avec les couleurs du theme, sur TOUT le site.
    // Le panel Unbanded ([data-bt-root]) est exclu pour garder sa propre DA.
    // ——— Jetons de design band.us (nouveau thème du site) ———
    // Depuis la refonte, band.us colore ses surfaces via des variables
    // --tier1/--tier2 : sans ces overrides, les cartes/feed restent blanches
    // et on a l'impression que le thème "revient au défaut".
    var isLight = isLightColor(c.bg);
    var tokens =
      ':root,html,body{' +
      'color-scheme:' + (isLight ? 'light' : 'dark') + ' !important;' +
      '--tier1PrimaryPrimary:' + c.accent + ' !important;' +
      '--tier1PrimaryPrimaryHover:' + c.accentHover + ' !important;' +
      '--tier1PrimaryPrimaryContainer:' + mixHex(c.accent, c.bg, isLight ? 0.85 : 0.72) + ' !important;' +
      '--tier1PrimaryOnPrimary:' + contrastOn(c.accent) + ' !important;' +
      '--tier1NeutralOnSurface:' + c.text + ' !important;' +
      '--tier1NeutralOnSurfaceSub:' + c.muted + ' !important;' +
      '--tier1NeutralBackground:' + c.bg + ' !important;' +
      '--tier1WarningOnWarningContainer:' + p.warning + ' !important;' +
      '--tier2SurfaceLayer01:' + cp.card.bg + ' !important;' +
      '--tier2SurfaceLayer02:' + cp.card.bg + ' !important;' +
      '--tier2SurfaceLayer03:' + c.surface2 + ' !important;' +
      '--tier2SurfaceBoxLv01:' + p.surface3 + ' !important;' +
      '--tier2SurfaceBoxLv03:' + p.surfaceHover + ' !important;' +
      '--tier2UiEmptySub:' + c.surface2 + ' !important;' +
      '--tier2TextMainLv01:' + c.text + ' !important;' +
      '--tier2TextMainLv02:' + c.text + ' !important;' +
      '--tier2TextMainLv03:' + c.text + ' !important;' +
      '--tier2TextMainLv04:' + p.textSoft + ' !important;' +
      '--tier2TextMainLv05:' + p.textSoft + ' !important;' +
      '--tier2TextSubLv01:' + c.muted + ' !important;' +
      '--tier2TextSubLv02:' + c.muted + ' !important;' +
      '--tier2TextSubLv03:' + c.muted + ' !important;' +
      '--tier2TextSubLv04:' + c.muted + ' !important;' +
      '--tier2TextSubLv05:' + c.muted + ' !important;' +
      '--tier2IconMainLv03:' + c.text + ' !important;' +
      '--tier2IconSubLv03:' + c.muted + ' !important;' +
      '--tier2UiLine:' + c.border + ' !important;' +
      '--tier2UiLineSub:' + c.border + ' !important;' +
      '--tier1DisableDisable:' + c.surface2 + ' !important;' +
      '--tier1DisableOnDisable:' + c.muted + ' !important;' +
      '--baseFontColor:' + c.text + ' !important;' +
      '--beigeBg:' + c.bg + ' !important;' +
      '--darkBg:' + cp.header.bg + ' !important;' +
      '}' +
      'html,body{background-color:' + c.bg + ' !important}';
    // ——— Chat (fenêtre .sChatPop : onglet message) : en-tête, bulles, composer ———
    // Scoppé sous .sChatPop pour ne toucher que la vue chat (pas le feed).
    var chat = '';
    // En-tâte
    chat +=
      '.sChatPop .sChatHeader{background:' + c.surface + ' !important;border-bottom:1px solid ' + c.border + ' !important}' +
      '.sChatPop .chatTitle{color:' + c.text + ' !important}' +
      '.sChatPop .chatSubTitle{color:' + c.muted + ' !important}' +
      '.sChatPop ._bandHomeBtn,.sChatPop ._memberListButton{color:' + c.muted + ' !important}' +
      '.sChatPop ._bandHomeBtn:hover,.sChatPop ._memberListButton:hover{color:' + c.text + ' !important}' +
      // Zone de messages
      '.sChatPop .chatRoom,.sChatPop .cChatList{background:' + c.bg + ' !important}' +
      '.sChatPop .cChatList::-webkit-scrollbar{width:8px}' +
      '.sChatPop .cChatList::-webkit-scrollbar-thumb{background:' + c.border + ';border-radius:8px}' +
      '.sChatPop .cChatList::-webkit-scrollbar-track{background:transparent}' +
      // Séparateur de date + bandeaux d'information
      '.sChatPop .logEvent time{color:' + c.muted + ' !important;background:' + c.bg + ' !important;padding:4px 12px;border-radius:999px;font-size:12px}' +
      '.sChatPop .messageInfo{background:' + c.surface + ' !important;border-bottom:1px solid ' + c.border + '}' +
      '.sChatPop .messageInfo .pushAlarmBox{color:' + c.text + ' !important}' +
      '.sChatPop .fileUpLoading{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px;color:' + c.text + ' !important}' +
      '.sChatPop .fileUpLoading .msg{color:' + c.text + ' !important}' +
      '.sChatPop .fileUpLoading .progressBar .success{background:' + c.accent + ' !important}' +
      '.sChatPop .fileUpLoading .btnLyClose{color:' + c.muted + ' !important}' +
      '.sChatPop .fileUpLoading .btnLyClose:hover{color:' + c.text + ' !important}' +
      '.sChatPop .chatCallNotice{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px;color:' + c.text + ' !important}' +
      '.sChatPop .chatCallNotice ._groupCallTextBox{color:' + c.text + ' !important}' +
      '.sChatPop .chatCallNotice .btnChatCallAttend{background:' + c.accent + ' !important;border-color:' + c.accent + ' !important;color:#fff !important}' +
      '.sChatPop .chatCallNotice .btnChatCallAttend:hover{background:' + c.accentHover + ' !important;border-color:' + c.accentHover + ' !important}' +
      '.sChatPop .chatCallNotice .btnChatCallFinish{background:' + c.surface2 + ' !important;color:' + c.text + ' !important;border-color:' + c.border + ' !important}' +
      '.sChatPop .chatCallNotice .btnChatCallFinish:hover{background:' + c.border + ' !important}' +
      '.sChatPop .notice{background:' + c.surface + ' !important;border-bottom:1px solid ' + c.border + ';color:' + c.text + ' !important}' +
      // Bulles par défaut : recolor uniquement les pseudo-éléments (évite calque extra sur .msgMain)
      '.sChatPop .logWrap.logFriend .msgMain::before,.sChatPop .logWrap.logFriend .msgMain::after{background-color:' + c.surface + ' !important;background-image:none !important;border-color:' + c.border + ' !important}' +
      '.sChatPop .logWrap.logMy .msgMain::before,.sChatPop .logWrap.logMy .msgMain::after{background-color:' + c.accent + ' !important;background-image:none !important;border-color:' + c.accent + ' !important}' +
      '.sChatPop .logWrap.logMy .txt,.sChatPop .logWrap.logMy ._messageContent{color:' + c.text + ' !important}' +
      '.sChatPop .logWrap.logFriend .txt,.sChatPop .logWrap.logFriend ._messageContent{color:' + c.text + ' !important}' +
      // Images dans les messages
      '.sChatPop .msgPhoto .messageBodyWrap a.imageClip img{background:' + c.surface2 + ' !important;border-radius:8px}' +
      // Nom de l'expéditeur
      '.sChatPop .author,.sChatPop .pfName .author{color:' + c.text + ' !important}' +
      // Heure / lus (aside)
      '.sChatPop .msgAside .time,.sChatPop .msgAside .read{color:' + c.muted + ' !important}' +
      // Bouton "more" (trois points)
      '.sChatPop .btnMore{color:' + c.muted + ' !important}' +
      '.sChatPop .btnMore:hover{color:' + c.text + ' !important}' +
      // Citations (message répondu)
      '.sChatPop .replyMsgBox{background:' + c.bg + ' !important;border:1px solid ' + c.border + ';border-left:3px solid ' + c.accent + ';border-radius:8px;color:' + c.muted + ' !important}' +
      '.sChatPop .replyMsgBox .profileName{color:' + c.text + ' !important}' +
      '.sChatPop .replyMsgBox .replyInfoText{color:' + c.text + ' !important}' +
      '.sChatPop .replyMsgBox .replyInfoOthers img{border-radius:6px}' +
      '.sChatPop .replyMsgBox .btnText._collapseToggleBtn{color:' + c.muted + ' !important}' +
      '.sChatPop .replyMsgBox .btnText._collapseToggleBtn:hover{color:' + c.text + ' !important}' +
      // Réactions sous les messages + option "Save" des photos
      '.sChatPop .emotionSection .inner{background:' + c.surface2 + ' !important;border:1px solid ' + c.border + ';border-radius:8px}' +
      '.sChatPop .emotionSection .btnEmotion:hover{background:' + c.accent + ' !important}' +
      '.sChatPop .fileOption{color:' + c.accent + ' !important}' +
      // Composer / bouton d'envoi : laisser le style natif band.us (pas de patch Unbanded),
      // sauf la forme du champ : on force le rectangle (coins carrés), y compris
      // si le CSS du site arrondit la textarea / le contenteditable interne.
      'html body .sChatPop .chatWriteArea,' +
      'html body .sChatPop .chatWriteArea::before,' +
      'html body .sChatPop .chatWriteArea::after,' +
      'html body .sChatPop .chatWriteAreaBox,' +
      'html body .sChatPop .chatWriteAreaBox::before,' +
      'html body .sChatPop .chatWriteAreaBox::after,' +
      'html body .sChatPop .mentions,' +
      'html body .sChatPop .mentions::before,' +
      'html body .sChatPop .mentions::after,' +
      'html body .sChatPop textarea,' +
      'html body .sChatPop [contenteditable="true"],' +
      'html body .sChatPop input[type="text"]' +
      '{border-radius:0 !important}' +
      // Boutons d'ajout (Sticker, Photo, Vidéo, GIF, Fichier, Appel)
      '.sChatPop .btnFuncWrap{color:' + c.muted + ' !important}' +
      '.sChatPop .btnFuncWrap:hover{color:' + c.text + ' !important;background:' + c.surface2 + ' !important;border-radius:6px}' +
      '.sChatPop .btnFuncWrap .uIconCommentSticker,.sChatPop .btnFuncWrap .uIconCommentImage,.sChatPop .btnFuncWrap .uIconWritePlay,.sChatPop .btnFuncWrap .uIconWriteGif,.sChatPop .btnFuncWrap .uIconCommentFile,.sChatPop .btnFuncWrap .uIconGroupCall{color:inherit}';
    // Menus et popovers (options, appels, mentions, stickers, aperçu, alerte)
    chat +=
      '.sChatPop .lyMenu{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.3)}' +
      '.sChatPop .lyMenu a{color:' + c.text + ' !important}' +
      '.sChatPop .lyMenu a:hover{background:' + c.surface2 + ' !important}' +
      '.sChatPop .chatInputItemCallBox{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px}' +
      '.sChatPop .btnChatCall{color:' + c.text + ' !important}' +
      '.sChatPop .btnChatCall:hover{background:' + c.surface2 + ' !important;color:' + c.accent + ' !important}' +
      '.sChatPop .btnChatCallAttend{background:' + c.accent + ' !important;border-color:' + c.accent + ' !important;color:#fff !important}' +
      '.sChatPop .cAutoCompleteList{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.3);color:' + c.text + ' !important}' +
      '.sChatPop .cAutoCompleteList .header{border-bottom:1px solid ' + c.border + ';color:' + c.text + ' !important}' +
      '.sChatPop .cAutoCompleteList .moreBand{color:' + c.accent + ' !important}' +
      '.sChatPop .cAutoCompleteList .roundThumbList li{color:' + c.text + ' !important}' +
      '.sChatPop .cAutoCompleteList .roundThumbList li:hover{background:' + c.surface2 + ' !important}' +
      '.sChatPop .stickerSelectRegion{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.3)}' +
      '.sChatPop .uploadPreviewWrap{background:' + c.surface + ' !important;border:1px solid ' + c.border + ';border-radius:8px}' +
      '.sChatPop .uploadPreviewWrap .closePreview{color:' + c.muted + ' !important}' +
      '.sChatPop .uploadPreviewWrap .closePreview:hover{color:' + c.text + ' !important}' +
      '.sChatPop .newMessageAlertWrap{background:' + c.accent + ' !important;color:#fff !important}' +
      '.sChatPop .newMessageAlertWrap ._messageAlertContent{color:inherit}';
    var EX = ':not([data-bt-root]):not([data-bt-root] *)';
    var extra =
      // Sélection de texte + scrollbars
      'body ::selection{background:' + p.selectionBg + ' !important;color:' + p.selectionText + ' !important}' +
      'html{scrollbar-color:' + cp.scrollbar.thumb + ' ' + cp.scrollbar.track + '}' +
      'body ::-webkit-scrollbar{width:10px;height:10px}' +
      'body ::-webkit-scrollbar-thumb{background:' + cp.scrollbar.thumb + ';border-radius:' + rad.pill + '}' +
      'body ::-webkit-scrollbar-thumb:hover{background:' + cp.scrollbar.thumbHover + '}' +
      'body ::-webkit-scrollbar-track{background:' + cp.scrollbar.track + '}' +
      // Éléments de contenu
      'body code' + EX + ',body pre' + EX + ',body kbd' + EX +
        '{background:' + c.surface2 + ' !important;color:' + c.text + ' !important;' +
        'border:1px solid ' + c.border + ';border-radius:' + rad.sm + '}' +
      'body hr' + EX + '{border-color:' + p.divider + ' !important}' +
      'body blockquote' + EX + '{border-left:3px solid ' + c.accent + ' !important;color:' + c.muted + ' !important}' +
      // Menus / popovers / dialogues génériques
      'body .lyMenu' + EX + ',body [role="menu"]' + EX +
        '{background:' + cp.menu.bg + ' !important;color:' + cp.menu.text + ' !important;' +
        'border-color:' + cp.menu.border + ' !important}' +
      'body .lyMenu' + EX + ' a:hover,body [role="menu"]' + EX + ' [role="menuitem"]:hover' +
        '{background:' + cp.menu.hoverBg + ' !important}' +
      'body [role="dialog"]' + EX + ',body .lyLayer' + EX +
        '{background:' + cp.card.bg + ' !important;color:' + cp.card.text + ' !important;' +
        'border-color:' + cp.card.border + ' !important;border-radius:' + rad.lg + '}' +
      // Cartes (classes contenant Card/card), hors panneau Unbanded
      'body [class*="Card"]' + EX + ',body [class*="card"]' + EX +
        '{background-color:' + cp.card.bg + ' !important;border-color:' + cp.card.border + ' !important}' +
      // Boutons primaires connus
      'body .btnPrimary' + EX + ',body ._primaryButton' + EX + ',body button[type="submit"]' + EX +
        '{background:' + cp.button.bg + ' !important;color:' + cp.button.text + ' !important;' +
        'border-color:' + cp.button.border + ' !important;border-radius:' + rad.sm + '}' +
      'body .btnPrimary:hover' + EX + ',body ._primaryButton:hover' + EX + ',body button[type="submit"]:hover' + EX +
        '{background:' + cp.button.hoverBg + ' !important}' +
      // Focus accessible (jeton v2 focusRing)
      'body a' + EX + ':focus-visible,body button' + EX + ':focus-visible,body input' + EX + ':focus-visible' +
        '{outline:2px solid ' + p.focusRing + ' !important;outline-offset:2px}' +
      // Police optionnelle (v2)
      (r.font.family ? 'body,body button,body input,body textarea,body select{font-family:' + r.font.family + ' !important}' : '') +
      (r.font.size ? 'html{font-size:' + r.font.size + ' !important}' : '') +
      // Badges / étiquettes (jetons v2)
      'body .badge' + EX + ',body [class*="badge"]' + EX +
        '{background:' + cp.badge.bg + ' !important;color:' + cp.badge.text + ' !important;' +
        'border:1px solid ' + cp.badge.border + ' !important;border-radius:' + rad.pill + '}' +
      // Toasts / notifications (jetons v2)
      'body .toast' + EX + ',body [class*="toast"]' + EX +
        '{background:' + cp.toast.bg + ' !important;color:' + cp.toast.text + ' !important;' +
        'border:1px solid ' + cp.toast.border + ' !important;border-radius:' + rad.sm + '}' +
      // Dropdowns (jetons v2)
      'body .dropdown' + EX + ',body [class*="dropdown"]' + EX +
        '{background:' + cp.dropdown.bg + ' !important;color:' + cp.dropdown.text + ' !important;' +
        'border:1px solid ' + cp.dropdown.border + ' !important;border-radius:' + rad.md + '}' +
      'body .dropdown' + EX + ' a:hover,body [class*="dropdown"]' + EX + ' [role="menuitem"]:hover' +
        '{background:' + cp.dropdown.hoverBg + ' !important}' +
      // Toggles / interrupteurs (jetons v2)
      'body .toggle' + EX + ',body [class*="toggle"]' + EX +
        '{background:' + cp.toggle.offBg + ' !important;border:1px solid ' + cp.toggle.border + ' !important;' +
        'border-radius:' + rad.pill + ' !important}' +
      'body .toggle-on' + EX + ',body [class*="toggle"][data-state="on"]' + EX +
        '{background:' + cp.toggle.onBg + ' !important;color:' + cp.toggle.onText + ' !important}' +
      'body .toggle-off' + EX + ',body [class*="toggle"][data-state="off"]' + EX +
        '{background:' + cp.toggle.offBg + ' !important;color:' + cp.toggle.offText + ' !important}' +
      // Skeleton / placeholders de chargement (jetons v2)
      'body .skeleton' + EX + ',body [class*="skeleton"]' + EX +
        '{background:' + p.skeleton + ' !important;border-radius:' + rad.sm + ' !important;color:transparent !important}';
    return tokens +
    'body,body #wrap,body #content,body main' +
    '{background-color:' + c.bg + ' !important;color:' + c.text + ' !important}' +
    'body #header,body .headerWrap,body header[role="banner"]' +
    '{background-color:' + c.surface + ' !important;color:' + c.text + ' !important;' +
    'border-bottom:1px solid ' + c.border + ' !important}' +
    'body #header a,body .headerWrap a' +
    '{color:' + c.text + ' !important}' +
    'body a:not([data-bt-root]){color:' + c.accent + '}' +
    'body a:not([data-bt-root]):hover{color:' + c.accentHover + '}' +
    'body input:not([data-bt-root]),' +
    'body textarea:not([data-bt-root]),' +
    'body select:not([data-bt-root]),' +
    'body [contenteditable="true"]:not([data-bt-root])' +
    '{background-color:' + c.surface2 + ' !important;color:' + c.text + ' !important;' +
    'border-color:' + c.border + ' !important}' +
    'body input:not([data-bt-root])::placeholder,' +
    'body textarea:not([data-bt-root])::placeholder' +
    '{color:' + c.muted + ' !important;opacity:1}' +
    'body time:not([data-bt-root])' +
    '{color:' + c.muted + '}' +
    // —— Page d'accueil / Feed (band.us) ——
    // Cartes de bande (My Bands, Create a Band, Join a Band…)
    'body [class*="BandCard"]' + EX + ',body [class*="band-card"]' + EX + ',body [class*="BandTile"]' + EX +
    '{background-color:' + cp.card.bg + ' !important;border-color:' + cp.card.border + ' !important;border-radius:' + rad.lg + ' !important}' +
    // Boutons d'action principaux (Create a Band, Join a Band, bouton ⚙)
    'body button[type="submit"]' + EX + ',body .btnPrimary' + EX + ',body ._primaryButton' + EX +
    '{background:' + cp.button.bg + ' !important;color:' + cp.button.text + ' !important;' +
    'border-color:' + cp.button.border + ' !important;border-radius:' + rad.sm + ' !important}' +
    'body button[type="submit"]:hover' + EX + ',body .btnPrimary:hover' + EX + ',body ._primaryButton:hover' + EX +
    '{background:' + cp.button.hoverBg + ' !important}' +
    // Bouton ⚙ Paramètres et actions de header
    'body [aria-label*="Settings"],body [aria-label*="Paramètres"],body button[class*="settings"],body button[class*="gear"]' + EX +
    '{color:' + c.text + ' !important;background:' + c.surface + ' !important;border-radius:' + rad.sm + ' !important}' +
    // Séparateurs de sections de la page principale
    'body hr' + EX + ',body [role="separator"]' + EX +
    '{border-color:' + p.divider + ' !important}' +
    // —— Bandeau de cookies band.us (.bcm_*) ——
    '.bcm_bandCookieModuleWrap' + EX +
    '{background-color:' + c.surface + ' !important;border-top:1px solid ' + c.border + ' !important;color:' + c.text + ' !important}' +
    '.bcm_textStyle' + EX + '{color:' + c.text + ' !important}' +
    '.bcm_linkTextStyle' + EX + '{color:' + c.accent + ' !important}' +
    '.bcm_cookieBtnBox button' + EX +
    '{background:' + c.surface2 + ' !important;color:' + c.text + ' !important;border:1px solid ' + c.border + ' !important;border-radius:' + rad.sm + ' !important}' +
    '.bcm_btnCookieOn' + EX +
    '{background:' + c.accent + ' !important;border-color:' + c.accent + ' !important;color:#ffffff !important}' +
    '.bcm_btnCookieOff' + EX +
    '{background:' + c.surface2 + ' !important;border-color:' + c.border + ' !important;color:' + c.text + ' !important}' +
    // —— Overlay .cke (consentement/cookie band.us) : masqué par le thème ——
    '.cke' + EX + '{visibility:hidden !important}' +
    // —— Pub / overlays tiers (Google Ads, Taboola, OneTap, AdThrive, amp…) : masqués ——
    ':is([id*=\'google_ads_iframe\'],[id*=\'taboola-\'],.taboolaHeight,.taboola-placeholder,#top-ad,#credential_picker_container,#credentials-picker-container,#credential_picker_iframe,#onetap_google_intermediate_iframe,[id*=\'google-one-tap-iframe\'],#google-one-tap-popup-container,.google-one-tap__module,.google-one-tap-modal-div,.adthrive-auto-injected-player-container,.adthrive[id^="cls-video-container"]:has(.adthrive-auto-injected-player-container),#amp_floatingAdDiv,#ez-content-blocker-container){display:none!important;min-height:0!important;height:0!important}' +
    // —— Bande en attente / invité (.waitingBandLeftInfo) ——
    '.waitingBandLeftInfo .cover' + EX +
    '{background-color:' + c.surface2 + ' !important;border:1px solid ' + c.border + ' !important;border-radius:' + rad.md + ' !important}' +
    '.waitingBandLeftInfo .bandName' + EX +
    '{color:' + c.text + ' !important}' +
    '.waitingBandLeftInfo .bandName .urlText' + EX +
    '{color:' + c.textStrong + ' !important}' +
    '.waitingBandLeftInfo .detailInfo,.waitingBandLeftInfo .detailInfo .attendCount' + EX +
    '{color:' + c.muted + ' !important}' +
    '.waitingBandLeftInfo .detailInfo .applyCount+.attendCount:before' + EX +
    '{background-color:' + p.divider + ' !important}' +
    '.waitingBandLeftInfo .buttons .btnBandStart' + EX +
    '{background:' + cp.button.bg + ' !important;color:' + cp.button.text + ' !important;border-color:' + cp.button.border + ' !important;border-radius:' + rad.sm + ' !important}' +
    '.waitingBandLeftInfo .buttons .btnBandStart:hover' + EX +
    '{background:' + cp.button.hoverBg + ' !important}' +
    // —— Zone de partage bande en attente (.shareWaitingBand) ——
    '.shareWaitingBand:before' + EX +
    '{background-color:' + p.divider + ' !important}' +
    '.shareWaitingBand .shareLink' + EX +
    '{color:' + c.accent + ' !important}' +
    '.shareWaitingBand .shareLink .uIconShare' + EX +
    '{background-color:' + c.accent + ' !important}' +
    // —— Lien paramètres générique ——
    '.gotoSettingLink' + EX +
    '{color:' + c.muted + ' !important}' +
    '.gotoSettingLink:before' + EX +
    '{background-color:' + c.muted + ' !important}' +
    // —— Zone couverture contenu (#contents .spotArea) ——
    '#contents .spotArea' + EX +
    '{background-color:' + c.surface2 + ' !important;border:1px solid ' + c.border + ' !important;border-radius:' + rad.md + ' !important}' +
    '#contents .spotArea .spotImg:before' + EX +
    '{border-color:' + c.border + ' !important}' +
    // —— Bouton pleine largeur (.moduleBox .fullSquareButton) ——
    '.moduleBox .fullSquareButton' + EX +
    '{background:' + cp.button.bg + ' !important;color:' + cp.button.text + ' !important;border-color:' + cp.button.border + ' !important;border-radius:' + rad.sm + ' !important}' +
    '.moduleBox .fullSquareButton:hover' + EX +
    '{background:' + cp.button.hoverBg + ' !important}' +
    // —— Page bande / profil (.pageLeftInfo) ——
    '.pageLeftInfo' + EX +
    '{background-color:' + c.surface + ' !important;color:' + c.text + ' !important}' +
    '.pageLeftInfo .pageProfile' + EX +
    '{border-color:' + c.border + ' !important;box-shadow:0 11px 22px 0 ' + p.shadow + ' !important}' +
    '.pageLeftInfo .pageTitle .pageTitleLink' + EX +
    '{color:' + c.textStrong + ' !important}' +
    '.pageLeftInfo .pageSubscribe' + EX +
    '{color:' + c.muted + ' !important}' +
    '.pageLeftInfo .pageSubscribe .urlCopy' + EX +
    '{color:' + c.accent + ' !important}' +
    '.pageLeftInfo .subscriptionStatus' + EX +
    '{color:' + c.textSoft + ' !important}' +
    '.pageLeftInfo .settingLink' + EX +
    '{color:' + c.muted + ' !important}' +
    '.pageLeftInfo .buttons .roundButton' + EX +
    '{border-color:' + c.accent + ' !important;color:' + c.accent + ' !important;background:transparent !important}' +
    '.pageLeftInfo .buttons .roundButton:hover' + EX +
    '{background:' + mixHex(c.accent, c.bg, isLight ? 0.92 : 0.85) + ' !important}' +
    '.pageLeftInfo .buttons .-full' + EX +
    '{background:' + c.accent + ' !important;border-color:' + c.accent + ' !important;color:' + contrastOn(c.accent) + ' !important}' +
    '.pageLeftInfo .buttons .-full:hover' + EX +
    '{background:' + c.accentHover + ' !important;border-color:' + c.accentHover + ' !important}' +
    '.pageLeftInfo .more .btnMore' + EX +
    '{background-color:' + c.muted + ' !important}' +
    // —— Page LNB / navigation (.pageLnb) ——
    '.pageLnb' + EX +
    '{border-top-color:' + c.border + ' !important;background-color:' + c.surface + ' !important}' +
    '.pageLnb .lnbItemLink' + EX +
    '{color:' + c.text + ' !important}' +
    '.pageLnb .lnbItemLink:hover' + EX +
    '{background-color:' + mixHex(c.accent, c.bg, isLight ? 0.88 : 0.78) + ' !important}' +
    '.pageLnb .lnbItemLink.active' + EX +
    '{color:' + c.textStrong + ' !important;background-color:' + mixHex(c.accent, c.bg, isLight ? 0.88 : 0.78) + ' !important}' +
    '.pageLnb .gNewCount' + EX +
    '{background:' + c.accent + ' !important;color:#ffffff !important}' +
    // —— Liste de tags (.pageTagList) ——
    '.pageTagList' + EX +
    '{background-color:' + c.surface + ' !important;border-top:1px solid ' + c.border + ' !important}' +
    '.pageTagList .title' + EX +
    '{color:' + c.muted + ' !important}' +
    '.pageTagList .tag' + EX +
    '{background:' + p.surface3 + ' !important;color:' + c.text + ' !important;border:1px solid ' + c.border + ' !important}' +
    '.pageTagList .tag:hover' + EX +
    '{background:' + p.surfaceHover + ' !important}' +
    // —— Avertissement de suppression (.deleteNoticeBox) ——
    '.deleteNoticeBox' + EX +
    '{background:' + cp.toast.bg + ' !important;border:1px solid ' + cp.toast.border + ' !important}' +
    '.deleteNoticeBox .deleteNoticeText' + EX +
    '{color:' + p.danger + ' !important}' +
    '.deleteNoticeBox .buttonText' + EX +
    '{color:' + c.text + ' !important}' +


    chat + extra;
  }

  function squareSkip(el) {
    if (!el || el.nodeType !== 1 || !el.style) return true;
    var tag = String(el.tagName || '').toUpperCase();
    if (tag === 'BUTTON' || tag === 'SELECT' || tag === 'OPTION') return true;
    if (tag === 'INPUT' && String(el.type || '').toLowerCase() !== 'text') return true;
    try {
      if (el.closest && el.closest(
        '.chatSubmit,.btnFuncWrap,.lyMenu,.cAutoCompleteList,' +
        '.stickerSelectRegion,.uploadPreviewWrap,.emotionSection,[data-bt-root]'
      )) return true;
    } catch (eC) {}
    return false;
  }

  /** Exécution groupée à la prochaine frame (évite les boucles MutationObserver). */
  function scheduleSquare() {
    if (_squareScheduled) return;
    _squareScheduled = true;
    var run = function () {
      _squareScheduled = false;
      try { squareChatField(); } catch (e) {}
    };
    try {
      if (window.requestAnimationFrame) window.requestAnimationFrame(run);
      else setTimeout(run, 0);
    } catch (eS) {
      _squareScheduled = false;
      try { squareChatField(); } catch (eF) {}
    }
  }

  /**
   * Observe le composer : band.us le reconstruit pendant la saisie, ce qui
   * supprime les styles inline. On réapplique dès que le DOM change, sans
   * attendre le tick 700 ms.
   */
  function watchChatSquare() {
    var root = (typeof document !== 'undefined') ? (document.documentElement || document.body) : null;
    if (!root || !window.MutationObserver) return;

    function scanChatPops() {
      var pops, i, k, rec, pop, found, obs;
      try { pops = document.querySelectorAll('.sChatPop'); } catch (eQ) { return; }
      // Retire les observers des popups fermées.
      for (i = _chatObservers.length - 1; i >= 0; i--) {
        rec = _chatObservers[i];
        if (!rec || !rec.node || (document.contains && !document.contains(rec.node))) {
          try { if (rec && rec.obs) rec.obs.disconnect(); } catch (eD) {}
          _chatObservers.splice(i, 1);
        }
      }
      for (i = 0; i < pops.length; i++) {
        pop = pops[i];
        found = false;
        for (k = 0; k < _chatObservers.length; k++) {
          if (_chatObservers[k].node === pop) { found = true; break; }
        }
        if (found) continue;
        try {
          obs = new MutationObserver(function () { scheduleSquare(); });
          obs.observe(pop, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'style']
          });
          _chatObservers.push({ node: pop, obs: obs });
        } catch (eO) {}
      }
    }

    if (!_squareObserver) {
      try {
        _squareObserver = new MutationObserver(function () {
          scanChatPops();
          scheduleSquare();
        });
        _squareObserver.observe(root, { childList: true, subtree: true });
      } catch (eRoot) {
        _squareObserver = null;
        return;
      }
      // File d'attente immédiate pendant la frappe / la composition IME.
      try {
        document.addEventListener('input', function (e) {
          if (e.target && e.target.closest && e.target.closest('.sChatPop')) scheduleSquare();
        }, true);
        document.addEventListener('keydown', function (e) {
          if (e.target && e.target.closest && e.target.closest('.sChatPop')) scheduleSquare();
        }, true);
        document.addEventListener('compositionstart', function (e) {
          if (e.target && e.target.closest && e.target.closest('.sChatPop')) scheduleSquare();
        }, true);
      } catch (eEv) {}
    }
    scanChatPops();
  }

  /**
   * Remet le champ de saisie du chat au carré natif.
   *
   * On cible toute la zone du composer (wrapper inconnu inclus), en inline
   * !important, sans toucher au bouton Envoyer ni aux boutons d'ajout.
   */
  function squareChatField() {
    if (_squareApplying) return 0;
    var pops, i, j, k, pop, area, targets, fields, all, el, p, changed = 0;
    try { pops = document.querySelectorAll('.sChatPop'); } catch (eQ) { return 0; }
    if (!pops || !pops.length) return 0;
    _squareApplying = true;
    try {
      for (i = 0; i < pops.length; i++) {
        pop = pops[i];
        try { area = pop.querySelector('.chatWriteArea') || pop.querySelector('.chatWriteAreaBox') || null; }
        catch (eA) { area = null; }
        targets = [];

        if (area && !squareSkip(area)) {
          targets.push(area);
          // Le wrapper arrondi peut être un enfant sans classe connue : on
          // prend tout le composer, sauf les éléments exclus par squareSkip.
          try {
            all = area.querySelectorAll('*');
            for (j = 0; j < all.length; j++) {
              if (!squareSkip(all[j])) targets.push(all[j]);
            }
          } catch (eAll) {}
        }

        try {
          fields = pop.querySelectorAll('textarea,[contenteditable="true"],input[type="text"],.mentions,.chatWriteAreaBox');
          for (j = 0; j < fields.length; j++) {
            el = fields[j];
            if (!el || (area && !area.contains(el))) continue;
            if (!squareSkip(el)) targets.push(el);
            p = el.parentNode;
            for (k = 0; p && p !== pop && k < 5; k++, p = p.parentNode) {
              if (!p || p.nodeType !== 1 || squareSkip(p)) break;
              targets.push(p);
              if (area && p === area) break;
            }
          }
        } catch (eF) {}

        for (j = 0; j < targets.length; j++) {
          el = targets[j];
          if (squareSkip(el)) continue;
          try {
            if (String(el.style.getPropertyValue('border-radius') || '').trim() !== '0px') {
              el.style.setProperty('border-radius', '0', 'important');
              changed++;
            }
          } catch (eS) {}
        }
      }
    } finally {
      _squareApplying = false;
    }
    return changed;
  }

  /**
   * Garde anti-revert : si un autre contexte (ancienne instance du script,
   * autre onglet) remet "default" dans le storage ou efface les variables CSS,
   * on ré-applique le thème choisi. Appelée plus souvent que les ticks (800 ms)
   * pour passer après l'écrivain parasite.
   */
  function guard() {
    try {
      syncBuiltins();
      var intent = '';
      try { intent = String(window.BTTStore.get('themeIntent', '') || ''); } catch (e0) {}
      if (!intent || intent === 'default') return;
      var t = get(intent);
      if (!t || t.id === 'default') return;
      var stored = 'default';
      try { stored = String(window.BTTStore.get('activeTheme', 'default') || 'default'); } catch (e1) {}
      var c = merge(t.colors);
      var root = document.documentElement;
      var cur = root && root.style ? String(root.style.getPropertyValue('--btt-accent') || '').trim() : '';
      var want = String(c.accent || '').trim();
      var cssLost = !!want && cur.toLowerCase() !== want.toLowerCase();
      // Détection si le SPA a supprimé les variables CSS : on les réapplique
      // sans recharger tout le thème (plus stable, moins de flash).
      var repaired = false;
      if (!cssLost) { try { repaired = repair(); } catch (eR) {} }
      if (stored !== intent || cssLost || repaired) {
        if (stored !== intent) { try { window.BTTStore.set('activeTheme', intent); } catch (e2) {} }
        if (!repaired) apply(intent, 'guard');
      }
    } catch (e) {}
  }

  function applyActive(src) {
    var id = 'default';
    try { id = window.BTTStore.get('activeTheme', 'default'); } catch (e) {}
    // Auto-réparation : si le storage a été remis à "default" par un autre
    // contexte alors que l'utilisateur avait choisi un thème, on le restaure.
    if ((!id || id === 'default') && src !== 'settings' && src !== 'reset') {
      var intent = '';
      try { intent = String(window.BTTStore.get('themeIntent', '') || ''); } catch (eI) {}
      if (intent && intent !== 'default' && get(intent)) id = intent;
    }
    return apply(id, src || 'applyActive');
  }

  function normalize(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('Thème invalide (JSON attendu)');
    var name = String(obj.name || '').trim().slice(0, 60);
    if (!name) throw new Error('Thème invalide : champ "name" manquant');

    // Détection d'un thème v1 pur (aucun champ v2) : on le migre vers v2 via
    // derive() pour garantir la rétrocompatibilité. Dès qu'un champ v2 est
    // présent (palette/components/radius/font/vars), on garde le format v2.
    var hasV2 = obj.schema === 2 || !!(obj.palette || obj.components || obj.radius || obj.font || obj.vars);
    var isV1 = !hasV2;
    if (isV1 && obj.colors && typeof obj.colors === 'object') {
      var migrated = migrateV1ToV2(obj);
      if (migrated) {
        migrated.name = name;
        migrated.author = String(obj.author || migrated.author || '').trim().slice(0, 60);
        migrated.version = String(obj.version || migrated.version || '').trim().slice(0, 20);
        if (typeof obj.css === 'string') migrated.css = obj.css.slice(0, 100000);
        if (obj.mode === 'light' || obj.mode === 'dark') migrated.mode = obj.mode;
        return migrated;
      }
    }

    var colors = {};
    var srcColors = (obj.colors && typeof obj.colors === 'object') ? obj.colors : {};
    var found = 0;
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      if (isColor(srcColors[k])) { colors[k] = String(srcColors[k]).trim(); found++; }
    }

    var palette = {};
    if (obj.palette && typeof obj.palette === 'object') {
      for (var pi = 0; pi < PALETTE_KEYS.length; pi++) {
        var pk = PALETTE_KEYS[pi];
        if (isColor(obj.palette[pk])) { palette[pk] = String(obj.palette[pk]).trim(); found++; }
      }
    }

    var components = {};
    if (obj.components && typeof obj.components === 'object') {
      for (var comp in COMPONENTS) {
        if (!Object.prototype.hasOwnProperty.call(COMPONENTS, comp)) continue;
        var srcComp = obj.components[comp];
        if (!srcComp || typeof srcComp !== 'object') continue;
        var dstComp = {};
        var props = COMPONENTS[comp];
        for (var ci = 0; ci < props.length; ci++) {
          var prop = props[ci];
          if (isColor(srcComp[prop])) { dstComp[prop] = String(srcComp[prop]).trim(); found++; }
        }
        if (Object.keys(dstComp).length) components[comp] = dstComp;
      }
    }

    if (!found) throw new Error('Thème invalide : aucune couleur valide (colors/palette/components)');

    var radius = {};
    if (obj.radius && typeof obj.radius === 'object') {
      for (var ri = 0; ri < RADIUS_KEYS.length; ri++) {
        var rk = RADIUS_KEYS[ri];
        var rv = safeValue(obj.radius[rk]);
        if (rv) radius[rk] = rv;
      }
    }
    var font = {};
    if (obj.font && typeof obj.font === 'object') {
      for (var fi = 0; fi < FONT_KEYS.length; fi++) {
        var fk = FONT_KEYS[fi];
        var fv = safeValue(obj.font[fk]);
        if (fv) font[fk] = fv;
      }
    }
    var vars = {};
    if (obj.vars && typeof obj.vars === 'object') {
      for (var vn in obj.vars) {
        if (!Object.prototype.hasOwnProperty.call(obj.vars, vn)) continue;
        if (!VAR_NAME.test(vn)) continue;
        var vv = safeValue(obj.vars[vn]);
        if (vv) vars[vn] = vv;
      }
    }

    var mode = (obj.mode === 'light' || obj.mode === 'dark') ? obj.mode : (isLightColor(merge(colors).bg) ? 'light' : 'dark');

    return {
      schema: SCHEMA_VERSION,
      id: 'import-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name,
      author: String(obj.author || '').trim().slice(0, 60),
      version: String(obj.version || '').trim().slice(0, 20),
      mode: mode,
      colors: colors,
      palette: palette,
      components: components,
      radius: radius,
      font: font,
      vars: vars,
      css: typeof obj.css === 'string' ? obj.css.slice(0, 100000) : '',
      builtin: false
    };
  }

  /** Modèle v2 prêt à éditer (utilisé par l'UI « Modèle V2 »). */
  function template() {
    var r = resolve({ colors: DEFAULT_COLORS });
    return {
      schema: SCHEMA_VERSION,
      name: 'Mon thème v2',
      author: 'moi',
      version: '2.0.0',
      mode: isLightColor(r.colors.bg) ? 'light' : 'dark',
      colors: r.colors,
      palette: r.palette,
      components: r.components,
      radius: r.radius,
      font: { family: '', size: '', mono: '' },
      vars: { '--exemple-rayon': '12px' },
      css: '/* CSS final, appliqué après le thème. Ex :\n' +
        'body [data-btt-theme] .maClasse { color: var(--btt-accent); }\n' +
        '*/'
    };
  }

  function importJson(obj) {
    var t = normalize(obj);
    var m = window.BTTStore.get('themes', {});
    m[t.id] = t;
    window.BTTStore.set('themes', m);
    return t;
  }

  async function importFromUrl(url) {
    var resp = await fetch(url, { cache: 'no-cache' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    return importJson(await resp.json());
  }

  function remove(id) {
    var t = get(id);
    if (!t || t.builtin) return false;
    var m = window.BTTStore.get('themes', {});
    if (!Object.prototype.hasOwnProperty.call(m, id)) return false;
    delete m[id];
    window.BTTStore.set('themes', m);
    if (window.BTTStore.get('activeTheme') === id) apply('default', 'settings');
    return true;
  }

  function exportTheme(id) {
    var t = get(id);
    if (!t) throw new Error('Thème introuvable : ' + id);
    var r = resolve(t);
    var data = {
      schema: SCHEMA_VERSION,
      name: t.name,
      author: t.author || '',
      version: t.version || '2.0.0',
      mode: isLightColor(r.colors.bg) ? 'light' : 'dark',
      colors: r.colors,
      palette: r.palette,
      components: r.components,
      radius: r.radius,
      font: r.font,
      vars: (t.vars && typeof t.vars === 'object') ? t.vars : {},
      css: t.css || ''
    };
    var text = JSON.stringify(data, null, 2);
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'btt-theme-' + String(t.id).replace(/[^\w-]+/g, '_') + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 1000);
    } catch (e) {
      console.log('[Unbanded] Export thème :', text);
      throw new Error('Export impossible dans ce contexte (contenu dans la console)');
    }
    return data;
  }

  window.BTTThemes = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    PALETTE_KEYS: PALETTE_KEYS,
    COMPONENTS: COMPONENTS,
    RADIUS_KEYS: RADIUS_KEYS,
    FONT_KEYS: FONT_KEYS,
    BUILTIN: BUILTIN,
    DEFAULT_COLORS: DEFAULT_COLORS,
    list: list,
    imported: imported,
    get: get,
    resolve: resolve,
    normalize: normalize,
    template: template,
    apply: apply,
    applyActive: applyActive,
    guard: guard,
    syncBuiltins: syncBuiltins,
    importJson: importJson,
    importFromUrl: importFromUrl,
    exportTheme: exportTheme,
    remove: remove,
    migrateV1ToV2: migrateV1ToV2,
    repair: repair,
    squareChatField: squareChatField,
    watchChatSquare: watchChatSquare,
    getVars: getVars
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = window.BTTThemes;
})();
