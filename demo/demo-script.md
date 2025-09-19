# SIH25070 Secure Data Wiper - Demo Script

## 🎯 Demo Overview

**Problem**: People don't recycle IT devices due to fear of data recovery  
**Solution**: Secure data wiping with blockchain-verified certificates  
**Innovation**: Trustworthy recycling through cryptographic proof

## 📋 Demo Preparation (5 minutes before presentation)

### 1. Setup Demo Environment

```bash
# Install dependencies
npm install

# Setup demo files
npm run demo
```

### 2. Verify Demo Files

- Check `demo/test-files/` contains sample sensitive data
- Verify application launches: `npm start`
- Test file selection works

## 🎬 Live Demo Script (5 minutes)

### Opening (30 seconds)

> "Hi everyone! I'm demonstrating our SIH25070 solution for secure data wiping. The problem we're solving is simple: people don't recycle their old devices because they're afraid their personal data might be recovered. Our solution provides cryptographic proof that data is permanently destroyed."

### Demo Step 1: Show the Problem (45 seconds)

1. Open file explorer to `demo/test-files/`
2. Show sample files: "Here we have typical sensitive data - personal info, financial records, passwords, medical data"
3. Open 1-2 files briefly: "This is exactly the kind of data people worry about"

### Demo Step 2: Secure Wiping Process (2 minutes)

1. Launch application: `npm start`
2. Click "Select Folder" → Choose `demo/test-files/`
3. Show selected path: "We've selected our sensitive data folder"
4. Click "START SECURE WIPE"
5. **While wiping runs, explain**:
   - "We're using DoD 5220.22-M standard - 3 passes"
   - "Pass 1: Overwrite with zeros"
   - "Pass 2: Overwrite with ones"
   - "Pass 3: Overwrite with random data"
   - "This makes data forensically unrecoverable"

### Demo Step 3: Certificate Generation (1 minute)

1. When wipe completes, show certificate:
   - "Certificate automatically generated with device fingerprint"
   - "Cryptographic hash ensures integrity"
   - "Stored on Polygon blockchain for verification"
2. Click "Download PDF" - show certificate saved
3. Click "Verify on Blockchain" - show verification success

### Demo Step 4: Proof of Deletion (45 seconds)

1. Click "Test Recovery (Demo)"
2. Show recovery attempt fails
3. Navigate back to `demo/test-files/` - show folder is empty
4. **Key message**: "Data is completely gone - no recovery possible"

### Closing (30 seconds)

> "This solves the recycling problem by giving people cryptographic proof their data is destroyed. The blockchain certificate can be verified by recycling centers, insurance companies, or auditors. This enables safe IT asset recycling and reduces e-waste."

## 🔧 Technical Highlights to Mention

### Security Features

- **DoD 5220.22-M Standard**: Military-grade wiping
- **Multiple Overwrite Passes**: Prevents forensic recovery
- **Cryptographic Certificates**: Tamper-proof verification
- **Blockchain Storage**: Immutable proof of deletion

### Innovation Points

- **Trustless Verification**: No need to trust the wiping service
- **Automated Process**: One-click secure wiping
- **Compliance Ready**: Meets regulatory requirements
- **Scalable Solution**: Works for individuals and enterprises

## 🚨 Demo Troubleshooting

### If Application Won't Start

```bash
# Check Node.js version
node --version  # Should be 16+

# Reinstall dependencies
rm -rf node_modules
npm install
npm start
```

### If Demo Files Missing

```bash
# Recreate demo files
node demo/setup-demo.js
```

### If Wiping Seems Slow

- This is normal for the demo - real wiping takes time
- Mention: "In production, we optimize for different file types"
- Show progress bar and status updates

### If Blockchain Verification Fails

- Demo uses simulated blockchain for reliability
- Mention: "In production, this connects to Polygon mainnet"
- Show the certificate hash and explain verification process

## 📊 Key Demo Metrics to Highlight

- **Files Processed**: Show count of wiped files
- **Data Size**: Display total MB/GB wiped
- **Time Taken**: Demonstrate efficiency
- **Success Rate**: 100% completion
- **Certificate Hash**: Unique cryptographic proof

## 🎯 Audience Q&A Preparation

### Expected Questions & Answers

**Q: How do you ensure data is really gone?**
A: We use DoD 5220.22-M standard with 3 overwrite passes plus cryptographic verification. Even professional recovery tools can't restore the data.

**Q: What about SSDs and flash storage?**
A: Our production version includes TRIM commands and secure erase for SSDs. This demo focuses on the core concept.

**Q: How does blockchain verification work?**
A: We store the certificate hash on Polygon blockchain. Anyone can verify the certificate authenticity without trusting our service.

**Q: What's the business model?**
A: B2B sales to recycling centers, enterprises, and government agencies. Also B2C app for individual users.

**Q: How is this different from existing tools?**
A: Existing tools don't provide verifiable proof. Our blockchain certificates create trust between device owners and recyclers.

## 🏆 Success Criteria

### Demo is Successful If:

- ✅ Application launches smoothly
- ✅ Files are selected and wiped completely
- ✅ Certificate is generated and displayed
- ✅ Blockchain verification works
- ✅ Recovery test shows no data remains
- ✅ Audience understands the value proposition

### Backup Plan

If technical issues occur:

1. Have screenshots/video of working demo ready
2. Focus on explaining the concept and showing certificate
3. Emphasize the problem-solution fit and market opportunity

## 📈 Next Steps After Demo

1. **Technical Development**:

   - Add SSD-specific wiping algorithms
   - Implement enterprise management dashboard
   - Add AI-powered file classification

2. **Business Development**:

   - Partner with recycling centers
   - Pilot with government agencies
   - Develop mobile app version

3. **Compliance & Certification**:
   - Get NIST certification
   - GDPR compliance validation
   - Industry standard certifications

---

**Remember**: This demo proves the concept works. The goal is to show we can solve the IT recycling trust problem with technology!
