require('dotenv').config();
const { Sequelize } = require('sequelize');

const useSsl = ['true', '1', 'require'].includes(
  String(process.env.DB_SSL || '').trim().toLowerCase()
);

const sequelize = new Sequelize({
  dialect:  'postgres',
  host:      process.env.DB_HOST     || 'localhost',
  port:      parseInt(process.env.DB_PORT) || 5432,
  database:  process.env.DB_NAME     || 'vc2_fleet',
  username:  process.env.DB_USER     || 'vc2_user',
  password:  process.env.DB_PASSWORD || '',
  logging:   process.env.NODE_ENV === 'development' ? console.log : false,
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : undefined,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅  VC2 PostgreSQL connected');
    // `sync()` creates missing tables without rewriting existing ones.
    // Run `npm run seed` to recreate the schema, or add migrations for production.
    // In production, schema sync only runs when DB_SYNC_ON_START=true (useful
    // for a fresh showcase database; idempotent and never drops data).
    const syncOnStart = ['true', '1'].includes(
      String(process.env.DB_SYNC_ON_START || '').trim().toLowerCase()
    );
    if (process.env.NODE_ENV === 'development' || syncOnStart) {
      await sequelize.sync();
      const { applySchemaPatches } = require('../utils/schemaPatches');
      await applySchemaPatches();
      console.log('✅  Database schema synced');
    }
  } catch (err) {
    console.error('❌  PostgreSQL connection failed:', err.original?.message || err.message || err.name);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
