import React from 'react';

export default function AnomalyStatus({ riskScore, anomaly }) {
  let status = 'Normal';
  let color = '#52c41a';
  if (anomaly) {
    status = 'Anomaly Detected!';
    color = '#ff4d4f';
  } else if (riskScore > 70) {
    status = 'High Risk';
    color = '#faad14';
  } else if (riskScore > 40) {
    status = 'Elevated Risk';
    color = '#faad14';
  }
  return (
    <div style={{margin:'16px 0',padding:'10px 18px',background:color,color:'#fff',borderRadius:6,fontWeight:600}}>
      Anomaly Status: {status} (Risk Score: {riskScore})
    </div>
  );
}
