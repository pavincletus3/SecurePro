const fs = require("fs").promises;
const path = require("path");

/**
 * Demo Setup Script
 * Creates sample files with "sensitive data" for wiping demonstration
 */

async function setupDemo() {
  console.log("🎯 Setting up SIH25070 Secure Data Wiper Demo...");

  const demoDir = path.join(__dirname, "test-files");

  try {
    // Create demo directory
    await fs.mkdir(demoDir, { recursive: true });
    console.log("✅ Created demo directory");

    // Create various types of "sensitive" files
    const demoFiles = [
      {
        name: "personal_data.txt",
        content: generatePersonalData(),
      },
      {
        name: "financial_records.csv",
        content: generateFinancialData(),
      },
      {
        name: "confidential_document.doc",
        content: generateConfidentialDoc(),
      },
      {
        name: "passwords.txt",
        content: generatePasswordFile(),
      },
      {
        name: "medical_records.json",
        content: generateMedicalData(),
      },
      {
        name: "company_secrets.txt",
        content: generateCompanySecrets(),
      },
    ];

    // Create subdirectory with more files
    const subDir = path.join(demoDir, "private_photos");
    await fs.mkdir(subDir, { recursive: true });

    // Create files
    for (const file of demoFiles) {
      const filePath = path.join(demoDir, file.name);
      await fs.writeFile(filePath, file.content);
      console.log(`✅ Created: ${file.name} (${file.content.length} bytes)`);
    }

    // Create some "photo" files in subdirectory
    for (let i = 1; i <= 5; i++) {
      const photoPath = path.join(subDir, `private_photo_${i}.jpg`);
      const photoData = generateBinaryData(50000 + Math.random() * 100000); // 50-150KB
      await fs.writeFile(photoPath, photoData);
      console.log(
        `✅ Created: private_photo_${i}.jpg (${photoData.length} bytes)`
      );
    }

    // Create a large file for performance demo
    const largeFilePath = path.join(demoDir, "large_database.db");
    const largeFileData = generateBinaryData(5 * 1024 * 1024); // 5MB
    await fs.writeFile(largeFilePath, largeFileData);
    console.log(
      `✅ Created: large_database.db (${largeFileData.length} bytes)`
    );

    console.log("\n🎉 Demo setup completed!");
    console.log(`📁 Demo files location: ${demoDir}`);
    console.log("\n📋 Demo Script:");
    console.log("1. Launch the application: npm start");
    console.log("2. Select the demo/test-files folder");
    console.log('3. Click "START SECURE WIPE"');
    console.log("4. Watch the progress and certificate generation");
    console.log("5. Verify certificate on blockchain");
    console.log("6. Attempt recovery to prove deletion");
  } catch (error) {
    console.error("❌ Demo setup failed:", error.message);
    process.exit(1);
  }
}

function generatePersonalData() {
  return `PERSONAL INFORMATION - CONFIDENTIAL
========================================

Name: [DEMO_NAME]
Address: [DEMO_ADDRESS]
Phone: [DEMO_PHONE]
Email: [DEMO_EMAIL]
SSN: [DEMO_SSN]
Date of Birth: [DEMO_DOB]

Credit Card Numbers:
- Visa: [DEMO_CC_1]
- MasterCard: [DEMO_CC_2]
- AmEx: [DEMO_CC_3]

Bank Account: [DEMO_BANK_ACCOUNT]
Routing Number: [DEMO_ROUTING]

This file contains sensitive personal information that must be securely wiped before device disposal.
`;
}

function generateFinancialData() {
  return `Date,Description,Amount,Account,Category
2024-01-15,"Salary Deposit",5000.00,"[DEMO_ACCOUNT_1]","Income"
2024-01-16,"Rent Payment",-1200.00,"[DEMO_ACCOUNT_1]","Housing"
2024-01-17,"Grocery Store",-85.50,"[DEMO_ACCOUNT_2]","Food"
2024-01-18,"Investment Purchase",-2000.00,"[DEMO_ACCOUNT_3]","Investment"
2024-01-19,"Medical Bill",-350.00,"[DEMO_ACCOUNT_1]","Healthcare"
2024-01-20,"Bonus Payment",1500.00,"[DEMO_ACCOUNT_1]","Income"
2024-01-21,"Utility Bill",-120.00,"[DEMO_ACCOUNT_1]","Utilities"
2024-01-22,"Restaurant",-45.00,"[DEMO_ACCOUNT_2]","Food"
2024-01-23,"Gas Station",-60.00,"[DEMO_ACCOUNT_2]","Transportation"
2024-01-24,"Online Purchase",-199.99,"[DEMO_ACCOUNT_2]","Shopping"

CONFIDENTIAL FINANCIAL RECORDS - SECURE DISPOSAL REQUIRED
Account Numbers: [DEMO_ACCOUNTS]
Tax ID: [DEMO_TAX_ID]
Investment Portfolio Value: $[DEMO_PORTFOLIO_VALUE]
`;
}

function generateConfidentialDoc() {
  return `CONFIDENTIAL BUSINESS DOCUMENT
==============================

TO: [DEMO_RECIPIENT]
FROM: [DEMO_SENDER]
DATE: ${new Date().toLocaleDateString()}
RE: Merger and Acquisition Plans

This document contains highly confidential information regarding our upcoming merger with [DEMO_COMPANY]. 

Key Details:
- Purchase Price: $[DEMO_AMOUNT]
- Closing Date: [DEMO_DATE]
- Due Diligence Period: [DEMO_PERIOD]
- Key Personnel Changes: [DEMO_CHANGES]

CONFIDENTIAL AND PROPRIETARY
This document must be securely destroyed after use.
Unauthorized disclosure is prohibited.

Legal Contact: [DEMO_LEGAL_CONTACT]
Deal Number: [DEMO_DEAL_NUMBER]

This information is protected by attorney-client privilege and trade secret laws.
`;
}

function generatePasswordFile() {
  return `PASSWORD MANAGER EXPORT - HIGHLY CONFIDENTIAL
===========================================

Website: banking.example.com
Username: [DEMO_USER_1]
Password: [DEMO_PASS_1]
Notes: Primary bank account

Website: email.example.com
Username: [DEMO_USER_2]
Password: [DEMO_PASS_2]
Notes: Work email account

Website: social.example.com
Username: [DEMO_USER_3]
Password: [DEMO_PASS_3]
Notes: Personal social media

Website: work.example.com
Username: [DEMO_USER_4]
Password: [DEMO_PASS_4]
Notes: Company VPN access

Website: crypto.example.com
Username: [DEMO_USER_5]
Password: [DEMO_PASS_5]
Notes: Cryptocurrency exchange

MASTER PASSWORD: [DEMO_MASTER_PASS]
RECOVERY CODES: [DEMO_RECOVERY_CODES]

WARNING: This file contains all login credentials.
Secure deletion is critical for security.
`;
}

function generateMedicalData() {
  return JSON.stringify(
    {
      patient_id: "[DEMO_PATIENT_ID]",
      name: "[DEMO_PATIENT_NAME]",
      dob: "[DEMO_DOB]",
      ssn: "[DEMO_SSN]",
      insurance: {
        provider: "[DEMO_INSURANCE]",
        policy_number: "[DEMO_POLICY]",
        group_number: "[DEMO_GROUP]",
      },
      medical_history: [
        {
          date: "2024-01-15",
          diagnosis: "[DEMO_DIAGNOSIS_1]",
          treatment: "[DEMO_TREATMENT_1]",
          doctor: "[DEMO_DOCTOR_1]",
        },
        {
          date: "2024-02-20",
          diagnosis: "[DEMO_DIAGNOSIS_2]",
          treatment: "[DEMO_TREATMENT_2]",
          doctor: "[DEMO_DOCTOR_2]",
        },
      ],
      prescriptions: [
        {
          medication: "[DEMO_MED_1]",
          dosage: "[DEMO_DOSAGE_1]",
          prescriber: "[DEMO_PRESCRIBER_1]",
        },
        {
          medication: "[DEMO_MED_2]",
          dosage: "[DEMO_DOSAGE_2]",
          prescriber: "[DEMO_PRESCRIBER_2]",
        },
      ],
      emergency_contact: {
        name: "[DEMO_EMERGENCY_NAME]",
        phone: "[DEMO_EMERGENCY_PHONE]",
        relationship: "[DEMO_RELATIONSHIP]",
      },
      confidentiality_notice:
        "This medical record contains protected health information (PHI) under HIPAA. Secure disposal is required by law.",
    },
    null,
    2
  );
}

function generateCompanySecrets() {
  return `COMPANY CONFIDENTIAL - TRADE SECRETS
===================================

Product Development Roadmap:
- Q1 2025: [DEMO_PRODUCT_1] Launch
- Q2 2025: [DEMO_PRODUCT_2] Beta
- Q3 2025: [DEMO_PRODUCT_3] Research
- Q4 2025: [DEMO_PRODUCT_4] Planning

Customer Database:
- Enterprise Clients: [DEMO_CLIENT_COUNT]
- Revenue per Client: $[DEMO_REVENUE]
- Churn Rate: [DEMO_CHURN]%
- Growth Rate: [DEMO_GROWTH]%

Competitive Intelligence:
- Competitor A: [DEMO_INTEL_1]
- Competitor B: [DEMO_INTEL_2]
- Market Share: [DEMO_MARKET_SHARE]%

Financial Projections:
- 2025 Revenue Target: $[DEMO_TARGET]
- Profit Margin: [DEMO_MARGIN]%
- R&D Budget: $[DEMO_RD_BUDGET]

Key Personnel:
- CEO: [DEMO_CEO]
- CTO: [DEMO_CTO]
- CFO: [DEMO_CFO]

Source Code Repository: [DEMO_REPO]
API Keys: [DEMO_API_KEYS]
Database Credentials: [DEMO_DB_CREDS]

PROPRIETARY AND CONFIDENTIAL
Unauthorized disclosure prohibited.
This document must be securely destroyed.
`;
}

function generateBinaryData(size) {
  const buffer = Buffer.alloc(size);
  for (let i = 0; i < size; i++) {
    buffer[i] = Math.floor(Math.random() * 256);
  }
  return buffer;
}

// Run setup if called directly
if (require.main === module) {
  setupDemo().catch(console.error);
}

module.exports = { setupDemo };
