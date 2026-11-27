import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { User } from '../models/User';

const DEMO_EMAILS = [
  'demo_college_admin@campussphere.demo',
  'demo_hostel_admin_nilgiri@campussphere.demo',
  'demo_hostel_admin_vindhya@campussphere.demo',
  'demo_alice@campussphere.demo',
  'demo_bob@campussphere.demo',
  'demo_carol@campussphere.demo',
  'demo_david@campussphere.demo',
  'demo_eva@campussphere.demo',
  'demo_farhan@campussphere.demo',
  'demo_gita@campussphere.demo',
  'demo_harsh@campussphere.demo',
  'demo_isha@campussphere.demo',
  'demo_jay@campussphere.demo',
];

async function fixPasswords() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI not set');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  let fixed = 0;
  for (const email of DEMO_EMAILS) {
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`  SKIP (not found): ${email}`);
      continue;
    }
    user.password = 'Demo@2024';
    await user.save();
    console.log(`  FIXED: ${email}`);
    fixed++;
  }

  console.log(`\nDone — fixed ${fixed} accounts.`);
  await mongoose.disconnect();
}

fixPasswords().catch((err) => { console.error(err); process.exit(1); });
