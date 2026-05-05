import React, { useState } from 'react';
import { getDPDPChecklist, generateComplianceReport, exportAuditLogs } from '../utils/complianceApi';

export default function ComplianceDashboard({ token, auditLogs }) {
  const [checklist, setChecklist] = useState([]);
  const [report, setReport] = useState(null);
  const [exportPath, setExportPath] = useState('');

  const handleGetChecklist = async () => {
    const data = await getDPDPChecklist(token);
    setChecklist(data);
  };

  const handleGenerateReport = async () => {
    const data = await generateComplianceReport(auditLogs, token);
    setReport(data);
  };

  const handleExport = async () => {
    const data = await exportAuditLogs(auditLogs, token);
    setExportPath(data.filePath);
  };

  return (
    <div style={{padding: 24}}>
      <h2>Compliance Dashboard</h2>
      <button onClick={handleGetChecklist}>Get DPDP Checklist</button>
      <button onClick={handleGenerateReport} style={{marginLeft: 8}}>Generate Compliance Report</button>
      <button onClick={handleExport} style={{marginLeft: 8}}>Export Audit Logs</button>
      <div style={{marginTop: 16}}>
        {checklist.length > 0 && (
          <div>
            <h4>DPDP Checklist</h4>
            <ul>
              {checklist.map((item, i) => <li key={i}>{item.item}: {item.status}</li>)}
            </ul>
          </div>
        )}
        {report && (
          <div>
            <h4>Compliance Report</h4>
            <pre style={{background:'#222',color:'#0f0',padding:12}}>{JSON.stringify(report, null, 2)}</pre>
          </div>
        )}
        {exportPath && (
          <div>
            <h4>Exported Audit Logs</h4>
            <p>File saved at: {exportPath}</p>
          </div>
        )}
      </div>
    </div>
  );
}
