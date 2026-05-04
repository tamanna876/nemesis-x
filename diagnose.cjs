const { db, pool } = require('./server/db');
const { users } = require('./server/db/schema');
const bcrypt = require('bcrypt');
const { eq } = require('drizzle-orm');

async function diagnose() {
  console.log('--- NEMESIS-X DIAGNOSTICS ---');
  
  try {
    console.log('Checking Database Connection...');
    const result = await pool.query('SELECT NOW()');
    console.log('DB Connection: SUCCESS', result.rows[0]);

    const username = 'tamanna@2006';
    const password = 'password123'; // Temporary password

    console.log(`Checking if user ${username} exists...`);
    const existing = await db.select().from(users).where(eq(users.username, username)).limit(1);

    if (existing.length > 0) {
      console.log('User already exists.');
    } else {
      console.log('Creating user...');
      const passwordHash = bcrypt.hashSync(password, 12);
      await db.insert(users).values({
        username,
        password_hash: passwordHash,
        role: 'super_admin',
        mfa_enabled: false
      });
      console.log(`User ${username} created with password: ${password}`);
    }

  } catch (err) {
    console.error('DIAGNOSTICS FAILED:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.log('FATAL: Database is not running. Please ensure PostgreSQL is started on port 5432.');
    }
  } finally {
    process.exit();
  }
}

diagnose();
