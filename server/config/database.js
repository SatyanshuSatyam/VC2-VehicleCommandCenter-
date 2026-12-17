require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect:  'postgres',
  host:      process.env.DB_HOST     || 'localhost',
  port:      parseInt(process.env.DB_PORT) || 5432,
  database:  process.env.DB_NAME     || 'vc2_fleet',
  username:  process.env.DB_USER     || 'vc2_user',
  password:  process.env.DB_PASSWORD || '',
  logging:   process.env.NODE_ENV === 'development' ? console.log : false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅  VC2 PostgreSQL connected');
    // `sync()` creates missing tables without rewriting existing ones.
    // Run `npm run seed` to recreate the schema, or add migrations for production.
    if (process.env.NODE_ENV === 'development') {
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
