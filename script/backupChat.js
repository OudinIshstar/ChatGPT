// backupChat.js - Placeholder
//
// Funzione di esempio per salvare periodicamente
// (o su richiesta) il contenuto di una chat in locale.
//
// Da integrare nell'app Electron, ad esempio:
// - Importare questa funzione in main/preload
// - Collegare a un pulsante "Esporta Chat"
// - Usare fs (File System) di Node.js per scrivere su disco.

const fs = require('fs');
const path = require('path');

// Esempio di funzione di backup (placeholder)
function backupChatToFile(chatContent, exportPath) {
  try {
    const now = new Date().toISOString().replace(/[:.]/g,'-');
    const filename = `chat_backup_${now}.txt`;
    const fullPath = path.join(exportPath, filename);
    fs.writeFileSync(fullPath, chatContent, 'utf8');
    return fullPath;
  } catch (err) {
    console.error('Errore durante il salvataggio della chat:', err);
    return null;
  }
}

module.exports = {
  backupChatToFile
};
