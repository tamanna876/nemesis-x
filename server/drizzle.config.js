/** @type { import("drizzle-kit").Config } */
module.exports = {
  schema: "./db/schema.js",
  out: "./drizzle",
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgres://nemesis_admin:nemesis_secure_password@localhost:5432/nemesis_soc",
  }
};
