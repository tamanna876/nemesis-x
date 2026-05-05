// src/utils/complianceApi.js
export async function getDPDPChecklist(token) {
  const res = await fetch('/api/admin/compliance/dpdp', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return res.json();
}

export async function generateComplianceReport(auditLogs, token) {
  const res = await fetch('/api/admin/compliance/report', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ auditLogs })
  });
  return res.json();
}

export async function exportAuditLogs(auditLogs, token) {
  const res = await fetch('/api/admin/compliance/export', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ auditLogs })
  });
  return res.json();
}
