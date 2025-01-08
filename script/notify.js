// notify.js - Placeholder
//
// Esempio di pannello/info o notifiche di sistema in Electron.
// Da integrare in main.js o nella finestra renderer.

const { Notification } = require('electron');

function showNotification(title, body) {
  const notif = new Notification({
    title: title,
    body: body
  });
  notif.show();
}

module.exports = {
  showNotification
};
