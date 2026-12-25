/* Gira dentro WebKit. Per ogni tasto premuto chiede alla libreria quali
   scorciatoie riconosce, e tiene ciò che il browser ha riferito. */
import { formatForDisplay, matchesKeyboardEvent, getHotkeyManager } from '@tanstack/hotkeys';

/* Metti qui le scorciatoie della tua app. */
window.scorciatoie = [
  'Mod+K', 'Mod+Shift+K', 'Mod+1', 'Mod+Shift+1', 'Mod+7',
  '/', '?', '[', ']', '`', '\\',
  'Mod+/', 'Mod+?', 'Mod+[', 'Mod+]', 'Mod+`', 'Mod+\\', 'Mod+.', 'Mod+,', "Mod+'", 'Mod+;', 'Mod+-', 'Mod+=',
];
window.etichette = Object.fromEntries(scorciatoie.map((s) => [s, formatForDisplay(s, { platform: 'mac' })]));

let ultimo = null;
document.addEventListener('keydown', (e) => {
  ultimo = {
    key: e.key, code: e.code, vero: e.isTrusted,
    fa: scorciatoie.filter((s) => matchesKeyboardEvent(e, s, 'mac')),
  };
}, true);
window.leggi = () => { const r = ultimo; ultimo = null; return JSON.stringify(r); };

/* Controprova con la strada normale: una scorciatoia registrata, una funzione. */
window.registrate = [];
window.getHotkeyManager = getHotkeyManager;
window.registra = (s) => { getHotkeyManager().register(s, () => registrate.push(s), { ignoreInputs: false }); };
window.registraConAlternativa = () => {
  getHotkeyManager().register({ default: 'Mod+/', alternates: ['Mod+Shift+7'] }, () => registrate.push('commento'), { conflictBehavior: 'allow' });
};
