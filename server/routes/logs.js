const express = require('express');
const db = require('../database');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  const { status } = req.query;
  
  let query = 'SELECT * FROM login_logs';
  const params = [];

  if (status) {
    // Assuming status in DB might be uppercase like 'FAIL', 'SUCCESS', 'BLOCKED'
    query += ' WHERE UPPER(status) = ?';
    params.push(status.toUpperCase());
  }

  query += ' ORDER BY timestamp DESC LIMIT 50';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch logs' });
    console.log('Fetched logs', rows ? rows.length : 0);
    
    // Quick stats aggregation
    db.get(`
      SELECT 
        COUNT(*) as totalAttempts,
        SUM(CASE WHEN UPPER(status) = 'BLOCKED' THEN 1 ELSE 0 END) as totalBlocks,
        SUM(CASE WHEN UPPER(status) = 'FAIL' THEN 1 ELSE 0 END) as totalFails
      FROM login_logs
    `, [], (err, stats) => {
      console.log('Fetched stats', stats, err);
      
      // High Risk IPs
      db.all(`
        SELECT ip_address 
        FROM login_logs 
        WHERE status = 'FAIL' OR status = 'BLOCKED'
        GROUP BY ip_address 
        HAVING SUM(CASE WHEN status = 'FAIL' THEN 1 ELSE 0 END) > 3 
        OR SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END) > 0
      `, [], (err, riskRows) => {
        console.log('Fetched high risk IPs', riskRows, err);
        const highRiskIps = riskRows ? riskRows.map(r => r.ip_address) : [];

        // Hourly Data (last 24 hours)
        db.all(`
          SELECT strftime('%H', timestamp) as hour, COUNT(*) as count 
          FROM login_logs 
          WHERE timestamp >= datetime('now', '-24 hours') 
          GROUP BY hour 
          ORDER BY hour
        `, [], (err, hourlyRows) => {
          console.log('Fetched hourly rows', hourlyRows, err);
          
          res.json({ 
            logs: rows, 
            stats: stats || { totalAttempts: 0, totalBlocks: 0, totalFails: 0 },
            highRiskIps,
            hourlyData: hourlyRows || []
          });
          
        });
      });
    });
  });
});

module.exports = router;
