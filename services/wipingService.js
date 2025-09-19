const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");
const os = require("os");

class WipingService {
  constructor() {
    this.wipePasses = 3; // Number of overwrite passes
    this.blockSize = 64 * 1024; // 64KB blocks for efficient wiping
  }

  /**
   * Main secure wipe function
   * @param {string|Array} targetPath - File path or array of file paths
   * @param {Function} progressCallback - Progress reporting callback
   */
  async secureWipe(targetPath, progressCallback = () => {}) {
    const startTime = Date.now();
    let totalFiles = 0;
    let wipedFiles = 0;
    let totalSize = 0;
    let errors = [];

    try {
      // Get list of files to wipe
      const filesToWipe = await this.getFilesToWipe(targetPath);
      totalFiles = filesToWipe.length;

      progressCallback({
        percentage: 5,
        message: `Found ${totalFiles} files to wipe`,
      });

      // Calculate total size
      for (const filePath of filesToWipe) {
        try {
          const stats = await fs.stat(filePath);
          totalSize += stats.size;
        } catch (error) {
          errors.push(`Error reading ${filePath}: ${error.message}`);
        }
      }

      progressCallback({
        percentage: 10,
        message: `Total size: ${this.formatBytes(totalSize)}`,
      });

      // Wipe each file
      for (let i = 0; i < filesToWipe.length; i++) {
        const filePath = filesToWipe[i];
        const baseProgress = 10 + (i / totalFiles) * 80;

        try {
          await this.wipeFile(filePath, (fileProgress) => {
            const totalProgress = Math.round(
              baseProgress + (fileProgress / totalFiles) * 80
            );
            progressCallback({
              percentage: totalProgress,
              message: `Wiping: ${path.basename(filePath)} (${fileProgress}%)`,
            });
          });

          wipedFiles++;
          progressCallback({
            percentage: Math.round(baseProgress + 80 / totalFiles),
            message: `Completed: ${path.basename(filePath)}`,
          });
        } catch (error) {
          errors.push(`Failed to wipe ${filePath}: ${error.message}`);
        }
      }

      // Generate device fingerprint
      const deviceId = this.generateDeviceFingerprint();

      progressCallback({
        percentage: 95,
        message: "Generating verification data...",
      });

      const result = {
        filesWiped: wipedFiles,
        totalFiles,
        totalSize,
        errors,
        deviceId,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        wipePasses: this.wipePasses,
      };

      progressCallback({
        percentage: 100,
        message: `Secure wipe completed! ${wipedFiles}/${totalFiles} files wiped`,
      });

      return result;
    } catch (error) {
      throw new Error(`Wipe process failed: ${error.message}`);
    }
  }

  /**
   * Get list of files to wipe from target path
   */
  async getFilesToWipe(targetPath) {
    const files = [];

    if (Array.isArray(targetPath)) {
      // Multiple files selected
      for (const filePath of targetPath) {
        const stats = await fs.stat(filePath);
        if (stats.isFile()) {
          files.push(filePath);
        }
      }
    } else {
      // Single path (file or directory)
      const stats = await fs.stat(targetPath);

      if (stats.isFile()) {
        files.push(targetPath);
      } else if (stats.isDirectory()) {
        // Recursively get all files in directory
        await this.getFilesRecursive(targetPath, files);
      }
    }

    return files;
  }

  /**
   * Recursively get all files in directory
   */
  async getFilesRecursive(dirPath, fileList) {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isFile()) {
        fileList.push(fullPath);
      } else if (entry.isDirectory()) {
        await this.getFilesRecursive(fullPath, fileList);
      }
    }
  }

  /**
   * Securely wipe a single file
   */
  async wipeFile(filePath, progressCallback = () => {}) {
    try {
      const stats = await fs.stat(filePath);
      const fileSize = stats.size;

      progressCallback(0);

      // Perform multiple overwrite passes
      for (let pass = 1; pass <= this.wipePasses; pass++) {
        await this.overwriteFile(filePath, fileSize, pass, (passProgress) => {
          const totalProgress = Math.round(
            ((pass - 1) / this.wipePasses) * 100 +
              passProgress / this.wipePasses
          );
          progressCallback(totalProgress);
        });
      }

      // Delete the file
      await fs.unlink(filePath);
      progressCallback(100);

      return true;
    } catch (error) {
      throw new Error(`Failed to wipe file ${filePath}: ${error.message}`);
    }
  }

  /**
   * Overwrite file with random data
   */
  async overwriteFile(
    filePath,
    fileSize,
    passNumber,
    progressCallback = () => {}
  ) {
    const fileHandle = await fs.open(filePath, "r+");
    let bytesWritten = 0;

    try {
      while (bytesWritten < fileSize) {
        const remainingBytes = fileSize - bytesWritten;
        const chunkSize = Math.min(this.blockSize, remainingBytes);

        // Generate random data for this pass
        const randomData = this.generateWipeData(chunkSize, passNumber);

        // Write random data to file
        await fileHandle.write(randomData, 0, chunkSize, bytesWritten);
        bytesWritten += chunkSize;

        // Report progress
        const progress = Math.round((bytesWritten / fileSize) * 100);
        progressCallback(progress);
      }

      // Ensure data is written to disk
      await fileHandle.sync();
    } finally {
      await fileHandle.close();
    }
  }

  /**
   * Generate wipe data based on pass number
   */
  generateWipeData(size, passNumber) {
    switch (passNumber) {
      case 1:
        // First pass: all zeros
        return Buffer.alloc(size, 0x00);
      case 2:
        // Second pass: all ones
        return Buffer.alloc(size, 0xff);
      case 3:
      default:
        // Final pass: random data
        return crypto.randomBytes(size);
    }
  }

  /**
   * Generate unique device fingerprint
   */
  generateDeviceFingerprint() {
    const deviceInfo = {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      cpus: os.cpus().length,
      totalMemory: os.totalmem(),
      timestamp: Date.now(),
    };

    const fingerprint = crypto
      .createHash("sha256")
      .update(JSON.stringify(deviceInfo))
      .digest("hex");

    return fingerprint.substring(0, 16); // Short device ID
  }

  /**
   * Format bytes to human readable format
   */
  formatBytes(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }
}

module.exports = new WipingService();
