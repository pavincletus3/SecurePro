const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const wipingService = require("../services/wipingService");
const certificateService = require("../services/certificateService");
const blockchainService = require("../services/blockchainService");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    icon: path.join(__dirname, "assets", "icon.png"),
  });

  mainWindow.loadFile("src/renderer.html");

  // Open DevTools in development
  if (process.argv.includes("--dev")) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers for UI communication
ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
  });
  return result.filePaths[0];
});

ipcMain.handle("select-files", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile", "multiSelections"],
  });
  return result.filePaths;
});

ipcMain.handle("start-wipe", async (event, targetPath) => {
  try {
    // Start wiping process
    const result = await wipingService.secureWipe(targetPath, (progress) => {
      mainWindow.webContents.send("wipe-progress", progress);
    });

    // Generate certificate
    const certificate = await certificateService.generateCertificate(result);

    // Store on blockchain
    const blockchainHash = await blockchainService.storeCertificate(
      certificate.hash
    );

    return {
      success: true,
      certificate,
      blockchainHash,
      result,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
});

ipcMain.handle("verify-certificate", async (event, certificateHash) => {
  try {
    const isValid = await blockchainService.verifyCertificate(certificateHash);
    return { success: true, isValid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
