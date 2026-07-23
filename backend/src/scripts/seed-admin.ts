/**
 * Creates the first admin account from SEED_ADMIN_USERNAME /
 * SEED_ADMIN_PASSWORD in your .env file. Run with:
 *
 *   npm run seed:admin
 *
 * Safe to re-run -- it skips creation if that username already exists.
 */
import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AdminSchema } from '../auth/schemas/admin.schema';

async function run() {
  const uri =
    process.env.MONGODB_URI || 'mongodb://localhost:27017/cabana-billing';
  const username = process.env.SEED_ADMIN_USERNAME || 'admin';
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password) {
    console.error(
      'Set SEED_ADMIN_PASSWORD in your .env file before running this script.'
    );
    process.exit(1);
  }

  await mongoose.connect(uri);
  const AdminModel = mongoose.model('Admin', AdminSchema);

  const existing = await AdminModel.findOne({ username });
  if (existing) {
    console.log(`Admin "${username}" already exists, skipping.`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await AdminModel.create({ username, passwordHash, displayName: username });
  console.log(`Created admin "${username}". You can now log in with it.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
