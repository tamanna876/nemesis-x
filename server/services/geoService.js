const geoip = require('geoip-lite');

const getGeoData = async (ip) => {
  // Handle local IPs
  if (ip === '::1' || ip === '127.0.0.1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
    return {
      country: 'Localhost',
      city: 'Local',
      lat: 0,
      lon: 0,
      isp: 'Internal',
      org: 'NEMESIS-X Network',
      status: 'success'
    };
  }

  // 6D — Local Geo-IP resolution using geoip-lite
  const geo = geoip.lookup(ip);
  
  if (geo) {
    return {
      country: geo.country,
      city: geo.city,
      lat: geo.ll[0],
      lon: geo.ll[1],
      isp: 'Unknown (Lite)',
      org: 'Unknown (Lite)',
      status: 'success'
    };
  }

  return {
    country: 'Unknown',
    city: 'Unknown',
    lat: 0,
    lon: 0,
    isp: 'Unknown',
    org: 'Unknown',
    status: 'fail'
  };
};

module.exports = { getGeoData };
