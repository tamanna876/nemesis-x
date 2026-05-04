const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const DATABASE_URL = 'postgres://nemesis_admin:nemesis_secure_password@localhost:5432/nemesis_soc';

async function createUser() {
  const pool = new Pool({ connectionString: DATABASE_URL });
  
  try {
    const username = 'tamanna@2006';
    const password = 'password123';
    const passwordHash = bcrypt.hashSync(password, 12);

    console.log('Connecting to PostgreSQL...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        mfa_enabled BOOLEAN DEFAULT FALSE,
        mfa_secret TEXT,
        force_password_change BOOLEAN DEFAULT FALSE,
        failed_attempts INTEGER DEFAULT 0,
        locked_until TIMESTAMP,
        panic_version INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) ON CONFLICT (username) DO UPDATE SET password_hash = $2',
      [username, passwordHash, 'super_admin']
    );

    console.log(`SUCCESS: User ${username} is ready with password: ${password}`);
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    await pool.end();
  }
}

createUser();
