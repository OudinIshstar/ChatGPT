// fileSharing.js - Placeholder
//
// Esempio molto basico: un pulsante per "Carica File" e spostarlo in una cartella condivisa.
// In Electron renderer potresti usare <input type="file">, o dialog.showOpenDialog.

const fs = require('fs');
const path = require('path');

function moveFileToShared(originalPath, sharedDir) {
  try {
    const baseName = path.basename(originalPath);
    const destPath = path.join(sharedDir, baseName);
    fs.copyFileSync(originalPath, destPath);
    return destPath;
  } catch (err) {
    console.error('Errore durante lo spostamento del file:', err);
    return null;
  }
}

module.exports = {
  moveFileToShared
};
