// note.js - Placeholder
//
// Semplice gestione di un blocco note interno (textarea salvato su disco).
// Da integrare nell'interfaccia renderer con un pulsante "Salva nota".

const fs = require('fs');
const path = require('path');

function saveNote(content, notePath) {
  try {
    fs.writeFileSync(notePath, content, 'utf8');
    return true;
  } catch (err) {
    console.error('Errore salvataggio note:', err);
    return false;
  }
}

module.exports = {
  saveNote
};
