/**
 * One-time migration script to normalize Pakistani mobile numbers across
 * User, Staff, Customer, and MobileRegistry collections to +92XXXXXXXXXX.
 *
 * Usage:
 *   node scripts/migrate-phones.js --dry-run
 *   node scripts/migrate-phones.js
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const User = require('../Models/User');
const Staff = require('../Models/Staff');
const Customer = require('../Models/Customer');
const MobileRegistry = require('../Models/MobileRegistry');
const normalizePakistanMobile = require('../Utils/Phone');

const isDryRun = process.argv.includes('--dry-run');

async function migrateCollection(Model, fieldName, label) {
  const docs = await Model.find({});
  let scanned = 0;
  let changed = 0;
  let invalid = 0;
  let conflicts = 0;

  for (const doc of docs) {
    scanned += 1;
    const rawValue = doc[fieldName];
    const normalized = normalizePakistanMobile(rawValue);

    if (!normalized) {
      invalid += 1;
      console.warn(`[${label}] Invalid phone on _id=${doc._id}: "${rawValue}"`);
      continue;
    }

    if (normalized === rawValue) {
      continue;
    }

    if (!isDryRun) {
      try {
        doc[fieldName] = normalized;
        await doc.save();
        changed += 1;
      } catch (err) {
        if (err.code === 11000) {
          conflicts += 1;
          console.warn(
            `[${label}] Duplicate conflict normalizing _id=${doc._id} (${rawValue} -> ${normalized})`
          );
        } else {
          throw err;
        }
      }
    } else {
      changed += 1;
    }
  }

  return { label, scanned, changed, invalid, conflicts };
}

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI / MONGO_URI is missing in environment variables.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log(`Connected to MongoDB (dryRun=${isDryRun})`);

  const results = [
    await migrateCollection(User, 'mobile', 'User'),
    await migrateCollection(Staff, 'phone', 'Staff'),
    await migrateCollection(Customer, 'phone', 'Customer'),
    await migrateCollection(MobileRegistry, 'mobile', 'MobileRegistry'),
  ];

  let totalChanged = 0;
  for (const r of results) {
    totalChanged += r.changed;
    console.log(
      `${r.label}: scanned=${r.scanned}, ${isDryRun ? 'wouldChange' : 'changed'}=${r.changed}, invalid=${r.invalid}, conflicts=${r.conflicts}`
    );
  }

  console.log(`Total ${isDryRun ? 'records that would change' : 'changed records'}: ${totalChanged}`);
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Migration failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
