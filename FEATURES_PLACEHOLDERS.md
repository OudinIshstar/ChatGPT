# Features Placeholders

Abbiamo aggiunto alcuni file di esempio nella cartella `script/`:
1. **backupChat.js** - Per salvare la chat su disco
2. **shortcuts.js** - Per registrare scorciatoie da tastiera
3. **theme-light.css** / **theme-dark.css** - Per gestire temi
4. **openFolder.js** - Per aprire cartella progetti
5. **notify.js** - Per pannello info/notifiche
6. **note.js** - Per blocco note
7. **fileSharing.js** - Scambio di file semplice
8. **summarize.js** - Funzione base per "riassumere" la chat

## Integrazione
- Nel tuo `main.js` (Electron), o ovunque gestisci la logica principale, importare i file e collegarli (ad es. `require('./script/shortcuts.js').createShortcuts()`).
- Nella finestra renderer, collegare i pulsanti dell'interfaccia per salvare note, fare backup chat, e così via.

Questi sono esempi "scheletro". Vanno adattati alla struttura reale del tuo progetto.
