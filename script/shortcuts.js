// shortcuts.js - Placeholder
//
// Esempio di come aggiungere scorciatoie da tastiera in Electron.
// Da integrare in main.js con: app.whenReady().then(createShortcuts);

const { globalShortcut } = require('electron');

function createShortcuts() {
  // Esempio: Ctrl+Shift+S -> Apri finestra di backup (placeholder)
  globalShortcut.register('CommandOrControl+Shift+S', () => {
    console.log('Shortcut - Backup Chat triggered');
    // Qui potresti aprire una finestra di backup o richiamare la funzione backupChat
  });

  // Esempio: Ctrl+Shift+T -> Toggle tema
  globalShortcut.register('CommandOrControl+Shift+T', () => {
    console.log('Shortcut - Toggle Theme triggered');
    // Qui potresti inviare un evento alla finestra renderer per cambiare tema
  });
}

module.exports = {
  createShortcuts
};
