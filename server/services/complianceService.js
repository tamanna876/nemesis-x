// server/services/complianceService.js
// Compliance module for auto-generating reports, DPDP checklist, and audit docs

const fs = require('fs');
const path = require('path');

function generateComplianceReport(auditLogs, dpdpChecklist) {
  const report = {
    generatedAt: new Date().toISOString(),
    dpdpChecklist,
    auditSummary: {
      totalEvents: auditLogs.length,
      failedLogins: auditLogs.filter(l => l.status === 'FAIL').length,
      blocked: auditLogs.filter(l => l.status === 'BLOCKED').length,
      uniqueAdmins: [...new Set(auditLogs.map(l => l.adminUsername))].length
    },
    logs: auditLogs
  };
  return report;
}

function getDPDPChecklist() {
  // Example checklist, expand as needed
  return [
    { item: 'Data Minimization', status: 'Compliant' },
    { item: 'Purpose Limitation', status: 'Compliant' },
    { item: 'User Consent', status: 'Compliant' },
    { item: 'Data Security', status: 'Compliant' },
    { item: 'Breach Notification', status: 'Compliant' }
  ];
}

function exportAuditDocumentation(auditLogs) {
  const filePath = path.join(__dirname, '../../exports', `audit_export_${Date.now()}.json`);
  fs.writeFileSync(filePath, JSON.stringify(auditLogs, null, 2));
  return filePath;
}

module.exports = { generateComplianceReport, getDPDPChecklist, exportAuditDocumentation };
