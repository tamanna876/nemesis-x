// server/services/riskService.js

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
};

const checkImpossibleTravel = (lastLogin, currentLogin) => {
  if (!lastLogin || !lastLogin.lat || !lastLogin.lon) return { risk: 0 };
  
  const distance = calculateDistance(lastLogin.lat, lastLogin.lon, currentLogin.lat, currentLogin.lon);
  const timeDiffHours = (new Date(currentLogin.timestamp) - new Date(lastLogin.timestamp)) / 3600000;
  
  if (timeDiffHours <= 0) return { risk: 0 };
  
  const speed = distance / timeDiffHours;
  if (speed > 800) {
    return { risk: 80, reason: `Impossible Travel: ${Math.round(speed)} km/h detected.` };
  }
  
  return { risk: 0 };
};

const calculateRiskScore = (params) => {
  let score = 0;
  const reasons = [];

  if (params.impossibleTravel) {
    score += params.impossibleTravel.risk;
    reasons.push(params.impossibleTravel.reason);
  }
  if (params.isNewDevice) {
    score += 40;
    reasons.push("New Device Signature");
  }
  if (params.isNewLocation) {
    score += 30;
    reasons.push("New Login Location");
  }
  if (params.behavioralAnomaly && params.behavioralAnomaly.isAnomaly) {
    score += 50;
    reasons.push(`Behavioral Anomaly: ${params.behavioralAnomaly.flags.join(', ')}`);
  }
  if (params.isUnusualTime) {
    score += 15;
    reasons.push("Login during unusual hours");
  }

  return { score: Math.min(score, 100), reasons };
};

module.exports = { calculateRiskScore, checkImpossibleTravel };
