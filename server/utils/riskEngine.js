// server/utils/riskEngine.js

/**
 * Haversine formula to calculate distance between two points in km
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Detect Impossible Travel
 * Returns { risk: number, reason: string|null }
 */
const checkImpossibleTravel = (lastLogin, currentLogin) => {
  if (!lastLogin || !currentLogin.lat || !currentLogin.lon) return { risk: 0, reason: null };

  const distance = calculateDistance(
    lastLogin.lat, lastLogin.lon, 
    currentLogin.lat, currentLogin.lon
  );

  const timeDiffHours = (new Date(currentLogin.timestamp) - new Date(lastLogin.timestamp)) / (1000 * 60 * 60);
  
  if (timeDiffHours <= 0) return { risk: 0, reason: null };

  const speed = distance / timeDiffHours;
  
  // Speed threshold: 800 km/h (Commercial flight speed)
  if (speed > 800 && distance > 50) {
    return { 
      risk: 80, 
      reason: `Impossible Travel: ${Math.round(distance)}km in ${Math.round(timeDiffHours * 60)}mins (${Math.round(speed)} km/h)` 
    };
  }

  return { risk: 0, reason: null };
};

/**
 * Formal Weighted Risk Scoring
 */
const calculateRiskScore = (factors) => {
  let score = 0;
  const reasons = [];

  if (factors.impossibleTravel) {
    score += factors.impossibleTravel.risk;
    reasons.push(factors.impossibleTravel.reason);
  }

  if (factors.isNewDevice) {
    score += 40;
    reasons.push('New Device Detection');
  }

  if (factors.isNewIP) {
    score += 20;
    reasons.push('Untrusted IP Address');
  }

  if (factors.isUnusualTime) {
    score += 15;
    reasons.push('After-Hours Access');
  }

  if (factors.recentFailures > 0) {
    score += 10;
    reasons.push('Multiple Recent Failures');
  }

  return { score: Math.min(100, score), reasons };
};

module.exports = { calculateRiskScore, checkImpossibleTravel };
