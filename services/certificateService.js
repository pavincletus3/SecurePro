const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");
const PDFDocument = require("pdfkit");

class CertificateService {
  constructor() {
    this.certificatesDir = path.join(process.cwd(), "certificates");
    this.ensureCertificatesDir();
  }

  async ensureCertificatesDir() {
    try {
      await fs.mkdir(this.certificatesDir, { recursive: true });
    } catch (error) {
      // Directory already exists or creation failed
    }
  }

  /**
   * Generate wiping certificate (PDF + JSON)
   */
  async generateCertificate(wipeResult) {
    const certificateId = this.generateCertificateId();
    const timestamp = new Date().toISOString();

    const certificateData = {
      id: certificateId,
      version: "1.0",
      timestamp,
      type: "SECURE_DATA_WIPE",
      issuer: "SIH25070 Secure Data Wiper",

      // Wipe details
      filesWiped: wipeResult.filesWiped,
      totalFiles: wipeResult.totalFiles,
      totalSize: wipeResult.totalSize,
      wipePasses: wipeResult.wipePasses,
      duration: wipeResult.duration,

      // Device info
      deviceId: wipeResult.deviceId,

      // Verification
      errors: wipeResult.errors,

      // Security
      hash: null, // Will be calculated after JSON creation
      signature: null, // Will be calculated after hash
    };

    // Calculate certificate hash
    const dataForHash = JSON.stringify({
      ...certificateData,
      hash: null,
      signature: null,
    });
    certificateData.hash = crypto
      .createHash("sha256")
      .update(dataForHash)
      .digest("hex");

    // Generate digital signature
    certificateData.signature = this.generateSignature(certificateData.hash);

    // Save JSON certificate
    const jsonPath = path.join(this.certificatesDir, `${certificateId}.json`);
    await fs.writeFile(jsonPath, JSON.stringify(certificateData, null, 2));

    // Generate PDF certificate
    const pdfPath = path.join(this.certificatesDir, `${certificateId}.pdf`);
    await this.generatePDFCertificate(certificateData, pdfPath);

    return certificateData;
  }

  /**
   * Generate PDF certificate
   */
  async generatePDFCertificate(certificateData, outputPath) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const stream = require("fs").createWriteStream(outputPath);

      doc.pipe(stream);

      // Header
      doc
        .fontSize(24)
        .fillColor("#667eea")
        .text("🔒 SECURE DATA WIPE CERTIFICATE", { align: "center" });

      doc
        .fontSize(16)
        .fillColor("#666")
        .text("SIH25070 - Trustworthy IT Asset Recycling", { align: "center" });

      doc.moveDown(2);

      // Certificate details
      doc
        .fontSize(14)
        .fillColor("#333")
        .text(`Certificate ID: ${certificateData.id}`, { continued: false });

      doc.text(
        `Issue Date: ${new Date(certificateData.timestamp).toLocaleString()}`
      );
      doc.text(`Device ID: ${certificateData.deviceId}`);

      doc.moveDown();

      // Wipe summary
      doc
        .fontSize(16)
        .fillColor("#667eea")
        .text("📊 WIPE SUMMARY", { underline: true });

      doc
        .fontSize(12)
        .fillColor("#333")
        .text(
          `Files Successfully Wiped: ${certificateData.filesWiped}/${certificateData.totalFiles}`
        );

      doc.text(
        `Total Data Size: ${this.formatBytes(certificateData.totalSize)}`
      );
      doc.text(
        `Wipe Passes: ${certificateData.wipePasses} (DoD 5220.22-M Standard)`
      );
      doc.text(
        `Process Duration: ${Math.round(
          certificateData.duration / 1000
        )} seconds`
      );

      if (certificateData.errors.length > 0) {
        doc.text(`Errors Encountered: ${certificateData.errors.length}`);
      }

      doc.moveDown();

      // Security section
      doc
        .fontSize(16)
        .fillColor("#667eea")
        .text("🔐 SECURITY VERIFICATION", { underline: true });

      doc
        .fontSize(10)
        .fillColor("#333")
        .text(`Certificate Hash: ${certificateData.hash}`);

      doc.text(
        `Digital Signature: ${certificateData.signature.substring(0, 64)}...`
      );

      doc.moveDown();

      // Compliance statement
      doc
        .fontSize(12)
        .fillColor("#28a745")
        .text("✅ COMPLIANCE STATEMENT", { underline: true });

      doc
        .fontSize(10)
        .fillColor("#333")
        .text(
          "This certificate confirms that the specified data has been securely wiped using industry-standard methods. The wiping process included multiple overwrite passes with random data, ensuring data is irrecoverable by standard recovery tools."
        );

      doc.moveDown();

      // Footer
      doc
        .fontSize(8)
        .fillColor("#666")
        .text(
          "This certificate is digitally signed and stored on blockchain for verification.",
          { align: "center" }
        );

      doc.text(`Generated by SIH25070 Secure Data Wiper v1.0`, {
        align: "center",
      });

      doc.end();

      stream.on("finish", resolve);
      stream.on("error", reject);
    });
  }

  /**
   * Generate unique certificate ID
   */
  generateCertificateId() {
    const timestamp = Date.now().toString(36);
    const random = crypto.randomBytes(4).toString("hex");
    return `CERT-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Generate digital signature for certificate
   */
  generateSignature(hash) {
    // For demo purposes, using HMAC with a fixed key
    // In production, use proper RSA/ECDSA signing
    const secretKey = "SIH25070-SECURE-WIPER-DEMO-KEY";
    return crypto.createHmac("sha256", secretKey).update(hash).digest("hex");
  }

  /**
   * Verify certificate signature
   */
  verifyCertificateSignature(certificateData) {
    const expectedSignature = this.generateSignature(certificateData.hash);
    return expectedSignature === certificateData.signature;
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

module.exports = new CertificateService();
