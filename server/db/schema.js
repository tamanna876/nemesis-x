const { sqliteTable, text, integer, real, unique } = require('drizzle-orm/sqlite-core');
const { sql } = require('drizzle-orm');

const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').unique().notNull(),
  password_hash: text('password_hash').notNull(),
  role: text('role').default('user').notNull(),
  last_login_at: integer('last_login_at', { mode: 'timestamp' }),
  failed_attempts: integer('failed_attempts').default(0),
  locked_until: integer('locked_until', { mode: 'timestamp' }),
  mfa_enabled: integer('mfa_enabled', { mode: 'boolean' }).default(false),
  mfa_secret: text('mfa_secret'),
  force_password_change: integer('force_password_change', { mode: 'boolean' }).default(false),
  created_at: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const activeSessions = sqliteTable('active_sessions', {
  id: text('id').primaryKey(), // UUID string
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  refreshToken: text('refresh_token'),
  ipAddress: text('ip_address'),
  deviceInfo: text('device_info'),
  riskScore: integer('risk_score'),
  loginTime: integer('login_time', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  lastActivity: integer('last_activity', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  expiresAt: integer('expires_at', { mode: 'timestamp' }),
});

const loginLogs = sqliteTable('login_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  status: text('status'),
  country: text('country'),
  city: text('city'),
  isp: text('isp'),
  org: text('org'),
  asInfo: text('as_info'),
  lat: real('lat'),
  lon: real('lon'),
  riskScore: integer('risk_score'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const intrusionLogs = sqliteTable('intrusion_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ipAddress: text('ip_address'),
  usernameAttempted: text('username_attempted'),
  success: integer('success', { mode: 'boolean' }),
  timestamp: integer('timestamp', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const firewallRules = sqliteTable('firewall_rules', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  type: text('type'),
  value: text('value'),
  reason: text('reason'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const securityEvents = sqliteTable('security_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  level: text('level'),
  eventType: text('event_type'),
  details: text('details'),
  ipAddress: text('ip_address'),
  userId: integer('user_id'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const auditTrail = sqliteTable('audit_trail', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminId: integer('admin_id'),
  adminUsername: text('admin_username'),
  action: text('action'),
  target: text('target'),
  details: text('details'),
  ipAddress: text('ip_address'),
  hash: text('hash'),
  previousHash: text('previous_hash'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const webhooks = sqliteTable('webhooks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name'),
  url: text('url'),
  secret: text('secret'),
  active: integer('active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

const rolePermissions = sqliteTable('role_permissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  role: text('role').notNull(),
  resource: text('resource').notNull(),
  action: text('action').notNull(),
  attributes: text('attributes'),
}, (t) => ({
  unq: unique().on(t.role, t.resource, t.action)
}));

module.exports = {
  users,
  activeSessions,
  loginLogs,
  intrusionLogs,
  firewallRules,
  securityEvents,
  auditTrail,
  webhooks,
  rolePermissions
};
