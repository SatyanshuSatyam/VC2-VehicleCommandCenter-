/**
 * Idempotent schema patches for columns added to existing tables.
 *
 * `sequelize.sync()` creates missing tables but does not add new columns to a
 * table that already exists in a developer database. These statements keep
 * local/development databases in step with the models without destroying data.
 */

const { sequelize } = require('../config/database');

const PATCH_STATEMENTS = [
  'ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "insuranceExpiry" DATE',
  'ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "pucExpiry" DATE',
  'ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "fitnessExpiry" DATE',
  'ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "permitExpiry" DATE',
  // Role model: normal users use role "user"; admin stays "admin".
  'ALTER TYPE "enum_users_role" ADD VALUE IF NOT EXISTS \'user\'',
  'ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT \'user\'',
  'UPDATE "users" SET "role" = \'user\' WHERE "role" = \'operator\'',
];

async function applySchemaPatches() {
  for (const sql of PATCH_STATEMENTS) {
    await sequelize.query(sql);
  }
}

module.exports = { applySchemaPatches, PATCH_STATEMENTS };
