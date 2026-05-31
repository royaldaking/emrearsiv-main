const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
    }
  });

  // Buraya Vercel'deki canlı linkini yaz
  win.loadURL('https://poron.vercel.app/'); 
}

app.whenReady().then(createWindow);