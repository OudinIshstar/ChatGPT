// openFolder.js - Placeholder
//
// Esempio di funzione per aprire una cartella "progetti" con il file explorer
// Richiama shell.openPath in Electron.

const { shell } = require('electron');
const path = require('path');

function openProjectsFolder() {
  // Imposta qui il percorso desiderato
  const projectsPath = path.resolve(process.env.HOME || process.env.USERPROFILE, 'ChatProjects');
  shell.openPath(projectsPath);
}

module.exports = {
  openProjectsFolder
};
