// Completely Mocking Redis to avoid any connection issues in dev/simulation
const memoryStore = new Map();

const createMockClient = (name) => ({
  status: 'ready',
  on: () => {},
  get: async (key) => memoryStore.get(key) || null,
  set: async (key, value) => {
    memoryStore.set(key, value);
    return 'OK';
  },
  del: async (key) => {
    memoryStore.delete(key);
    return 1;
  },
  keys: async (pattern) => {
    const regex = new RegExp(pattern.replace('*', '.*'));
    return Array.from(memoryStore.keys()).filter(k => regex.test(k));
  },
  multi: () => ({
    del: () => {},
    exec: async () => []
  }),
  ping: async () => 'PONG',
  quit: async () => 'OK'
});

console.log('NEMESIS-X: Intelligent Redis Simulation Active (Memory Persistence)');

const sessionRedis = createMockClient('session');
const limitRedis = createMockClient('limit');
const blacklistRedis = createMockClient('blacklist');

// Exporting Helper Functions with actual logic
const redisSet = async (client, key, value, ttl) => {
  memoryStore.set(key, value);
  return 'OK';
};

const redisGet = async (client, key) => {
  return memoryStore.get(key) || null;
};

const redisDel = async (client, key) => {
  memoryStore.delete(key);
  return 1;
};

const redisExists = async (client, key) => {
  return memoryStore.has(key) ? 1 : 0;
};

module.exports = { 
  sessionRedis, 
  limitRedis, 
  blacklistRedis,
  redisSet,
  redisGet,
  redisDel,
  redisExists
};
