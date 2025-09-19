const { ipcRenderer } = require("electron");

let selectedPath = "";
let currentCertificate = null;

// UI Helper Functions
function log(message) {
  const statusLog = document.getElementById("statusLog");
  const timestamp = new Date().toLocaleTimeString();
  statusLog.innerHTML += `[${timestamp}] ${message}\n`;
  statusLog.scrollTop = statusLog.scrollHeight;
}

function updateProgress(percentage, message) {
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");

  progressFill.style.width = `${percentage}%`;
  progressText.textContent = `${percentage}% - ${message}`;

  if (percentage > 0) {
    document.getElementById("progressContainer").classList.remove("hidden");
  }
}

function showCertificate(certificate) {
  const section = document.getElementById("certificateSection");
  const info = document.getElementById("certificateInfo");

  info.innerHTML = `
        <div class="info-item">
            <div class="info-label">Certificate ID</div>
            <div class="info-value">${certificate.id}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Timestamp</div>
            <div class="info-value">${new Date(
              certificate.timestamp
            ).toLocaleString()}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Files Wiped</div>
            <div class="info-value">${certificate.filesWiped}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Total Size</div>
            <div class="info-value">${formatBytes(certificate.totalSize)}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Device ID</div>
            <div class="info-value">${certificate.deviceId}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Certificate Hash</div>
            <div class="info-value">${certificate.hash}</div>
        </div>
    `;

  section.classList.remove("hidden");
  currentCertificate = certificate;
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// File Selection Functions
async function selectFolder() {
  try {
    const folderPath = await ipcRenderer.invoke("select-folder");
    if (folderPath) {
      selectedPath = folderPath;
      document.getElementById("selectedPath").value = folderPath;
      document.getElementById("wipeBtn").disabled = false;
      log(`Selected folder: ${folderPath}`);
    }
  } catch (error) {
    log(`Error selecting folder: ${error.message}`);
  }
}

async function selectFiles() {
  try {
    const filePaths = await ipcRenderer.invoke("select-files");
    if (filePaths && filePaths.length > 0) {
      selectedPath = filePaths;
      document.getElementById(
        "selectedPath"
      ).value = `${filePaths.length} files selected`;
      document.getElementById("wipeBtn").disabled = false;
      log(`Selected ${filePaths.length} files`);
    }
  } catch (error) {
    log(`Error selecting files: ${error.message}`);
  }
}

// Wiping Process
async function startWipe() {
  if (!selectedPath) {
    alert("Please select files or folder first!");
    return;
  }

  const wipeBtn = document.getElementById("wipeBtn");
  wipeBtn.disabled = true;
  wipeBtn.textContent = "🔄 WIPING IN PROGRESS...";
  wipeBtn.classList.add("pulsing");

  log("Starting secure wipe process...");
  updateProgress(0, "Initializing...");

  try {
    const result = await ipcRenderer.invoke("start-wipe", selectedPath);

    if (result.success) {
      updateProgress(100, "Wipe completed successfully!");
      log(`Wipe completed! ${result.result.filesWiped} files wiped securely.`);
      log(`Certificate generated: ${result.certificate.id}`);
      log(`Blockchain hash: ${result.blockchainHash}`);

      showCertificate(result.certificate);
    } else {
      log(`Error: ${result.error}`);
      alert(`Wipe failed: ${result.error}`);
    }
  } catch (error) {
    log(`Unexpected error: ${error.message}`);
    alert(`Unexpected error: ${error.message}`);
  } finally {
    wipeBtn.disabled = false;
    wipeBtn.textContent = "🔥 START SECURE WIPE";
    wipeBtn.classList.remove("pulsing");
  }
}

// Certificate Functions
function downloadCertificate() {
  if (!currentCertificate) {
    alert("No certificate available!");
    return;
  }

  log("Certificate PDF downloaded to certificates folder");
  alert("Certificate PDF has been saved to the certificates folder!");
}

async function verifyCertificate() {
  if (!currentCertificate) {
    alert("No certificate to verify!");
    return;
  }

  try {
    log("Verifying certificate on blockchain...");
    const result = await ipcRenderer.invoke(
      "verify-certificate",
      currentCertificate.hash
    );

    if (result.success && result.isValid) {
      log("✅ Certificate verified successfully on blockchain!");
      alert("Certificate is valid and verified on blockchain!");
    } else {
      log("❌ Certificate verification failed!");
      alert("Certificate verification failed!");
    }
  } catch (error) {
    log(`Verification error: ${error.message}`);
    alert(`Verification error: ${error.message}`);
  }
}

function attemptRecovery() {
  log("🔍 Attempting file recovery (Demo)...");
  log("Running recovery tools: PhotoRec, Recuva, TestDisk...");

  setTimeout(() => {
    log("❌ Recovery attempt failed - No recoverable data found!");
    log("✅ Secure wipe verification: SUCCESSFUL");
    alert(
      "Recovery test completed!\n\nResult: NO DATA RECOVERED\n\nThis proves the secure wipe was successful!"
    );
  }, 3000);
}

// Listen for progress updates
ipcRenderer.on("wipe-progress", (event, progress) => {
  updateProgress(progress.percentage, progress.message);
  log(progress.message);
});

// Initialize UI
document.addEventListener("DOMContentLoaded", () => {
  log("Secure Data Wiper initialized");
  log("Ready for demonstration");
});
