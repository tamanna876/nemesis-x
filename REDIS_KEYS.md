# Redis Key Patterns

This document tracks all Redis key patterns used in NEMISIS-X.

| Pattern | Database | Description | TTL |
|---------|----------|-------------|-----|
| `session:{userId}:{sessionId}` | DB 0 | Session metadata & activity tracking | 15m (Sliding) |
| `ratelimit:{ip}:{endpoint}` | DB 1 | Sliding window rate limit counters | 1m - 15m |
| `blacklist:{jti}` | DB 2 | Blacklisted access tokens (revoked) | Remaining JTI lifetime |
| `refresh:{userId}:{tokenHash}` | DB 0/2 | Refresh token tracking & reuse detection | 7 days |
| `panic_version` | DB 0 | Global version to invalidate all older tokens | Persistent |

## Configuration
- **DB 0**: Sessions & Refresh Tokens
- **DB 1**: Rate Limiting
- **DB 2**: Token Blacklist
