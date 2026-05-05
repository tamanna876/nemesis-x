// server/services/anomalyDetectionService.js
// Service to interact with Python AI microservice for anomaly detection

const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

async function trainAnomalyModel(data) {
  // data: array of user activity samples (arrays of numbers)
  try {
    const res = await axios.post(`${AI_SERVICE_URL}/train`, { data });
    return res.data;
  } catch (err) {
    return { error: err.message };
  }
}

async function predictAnomaly(sample) {
  // sample: array of numbers (single user activity)
  try {
    const res = await axios.post(`${AI_SERVICE_URL}/predict`, { sample });
    return res.data;
  } catch (err) {
    return { error: err.message };
  }
}

module.exports = { trainAnomalyModel, predictAnomaly };
