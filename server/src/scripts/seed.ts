/**
 * CampusSphere Demo Seed Script
 * Run from server directory: npx tsx src/scripts/seed.ts
 * Idempotent — safe to run multiple times. Never overwrites existing non-demo data.
 */
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../.env') });

import mongoose from 'mongoose';
import { User } from '../models/User';
import { Announcement } from '../models/Announcement';
import { Complaint } from '../models/Complaint';
import { CampusLocation } from '../models/CampusLocation';

// Stable demo ObjectIds — collision-safe 24-hex strings
const ID = {
  admin:   new mongoose.Types.ObjectId('65f100000000000000000001'),
  hostelAdmin1: new mongoose.Types.ObjectId('65f100000000000000000002'),
  hostelAdmin2: new mongoose.Types.ObjectId('65f100000000000000000003'),
  s1:  new mongoose.Types.ObjectId('65f100000000000000000011'),
  s2:  new mongoose.Types.ObjectId('65f100000000000000000012'),
  s3:  new mongoose.Types.ObjectId('65f100000000000000000013'),
  s4:  new mongoose.Types.ObjectId('65f100000000000000000014'),
  s5:  new mongoose.Types.ObjectId('65f100000000000000000015'),
  s6:  new mongoose.Types.ObjectId('65f100000000000000000016'),
  s7:  new mongoose.Types.ObjectId('65f100000000000000000017'),
  s8:  new mongoose.Types.ObjectId('65f100000000000000000018'),
  s9:  new mongoose.Types.ObjectId('65f100000000000000000019'),
  s10: new mongoose.Types.ObjectId('65f10000000000000000001a'),
  loc1: new mongoose.Types.ObjectId('65f100000000000000000021'),
  loc2: new mongoose.Types.ObjectId('65f100000000000000000022'),
  loc3: new mongoose.Types.ObjectId('65f100000000000000000023'),
  loc4: new mongoose.Types.ObjectId('65f100000000000000000024'),
  loc5: new mongoose.Types.ObjectId('65f100000000000000000025'),
  loc6: new mongoose.Types.ObjectId('65f100000000000000000026'),
  a1: new mongoose.Types.ObjectId('65f100000000000000000031'),
  a2: new mongoose.Types.ObjectId('65f100000000000000000032'),
  a3: new mongoose.Types.ObjectId('65f100000000000000000033'),
  a4: new mongoose.Types.ObjectId('65f100000000000000000034'),
  a5: new mongoose.Types.ObjectId('65f100000000000000000035'),
  a6: new mongoose.Types.ObjectId('65f100000000000000000036'),
  a7: new mongoose.Types.ObjectId('65f100000000000000000037'),
  a8: new mongoose.Types.ObjectId('65f100000000000000000038'),
  c1:  new mongoose.Types.ObjectId('65f100000000000000000041'),
  c2:  new mongoose.Types.ObjectId('65f100000000000000000042'),
  c3:  new mongoose.Types.ObjectId('65f100000000000000000043'),
  c4:  new mongoose.Types.ObjectId('65f100000000000000000044'),
  c5:  new mongoose.Types.ObjectId('65f100000000000000000045'),
  c6:  new mongoose.Types.ObjectId('65f100000000000000000046'),
  c7:  new mongoose.Types.ObjectId('65f100000000000000000047'),
  c8:  new mongoose.Types.ObjectId('65f100000000000000000048'),
  c9:  new mongoose.Types.ObjectId('65f100000000000000000049'),
  c10: new mongoose.Types.ObjectId('65f10000000000000000004a'),
  c11: new mongoose.Types.ObjectId('65f10000000000000000004b'),
  c12: new mongoose.Types.ObjectId('65f10000000000000000004c'),
  c13: new mongoose.Types.ObjectId('65f10000000000000000004d'),
  c14: new mongoose.Types.ObjectId('65f10000000000000000004e'),
  c15: new mongoose.Types.ObjectId('65f10000000000000000004f'),
};

const DEMO_PASSWORD = 'Demo@2024';

async function upsertUser(id: mongoose.Types.ObjectId, data: Record<string, unknown>) {
  const existing = await User.findById(id);
  if (existing) return existing;
  // Pass plaintext password — the User model's pre-save hook handles bcrypt hashing
  return User.create({ _id: id, ...data });
}

async function upsertDoc<T>(
  Model: mongoose.Model<T>,
  id: mongoose.Types.ObjectId,
  data: Record<string, unknown>,
) {
  const existing = await Model.findById(id);
  if (existing) return existing;
  return Model.create({ _id: id, ...data });
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI not set in .env');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to MongoDB');

  // ── Admins ────────────────────────────────────────────────────────────────
  await upsertUser(ID.admin, {
    email: 'demo_college_admin@campussphere.demo',
    password: DEMO_PASSWORD,
    fullName: 'Dr. Ramesh Sharma',
    role: 'college_admin',
    department: 'Administration',
  });
  await upsertUser(ID.hostelAdmin1, {
    email: 'demo_hostel_admin_nilgiri@campussphere.demo',
    password: DEMO_PASSWORD,
    fullName: 'Mr. Suresh Patil',
    role: 'hostel_admin',
    assignedHostel: 'Nilgiri',
  });
  await upsertUser(ID.hostelAdmin2, {
    email: 'demo_hostel_admin_vindhya@campussphere.demo',
    password: DEMO_PASSWORD,
    fullName: 'Ms. Priya Nair',
    role: 'hostel_admin',
    assignedHostel: 'Vindhya',
  });
  console.log('Admins done');

  // ── Students ──────────────────────────────────────────────────────────────
  const students = [
    { id: ID.s1,  email: 'demo_alice@campussphere.demo',   fullName: 'Alice Mehta',         department: 'Computer Science',          hostel: 'Nilgiri',  roomNumber: '204' },
    { id: ID.s2,  email: 'demo_bob@campussphere.demo',     fullName: 'Bob Krishnamurthy',   department: 'Mechanical Engineering',    hostel: 'Vindhya',  roomNumber: '108' },
    { id: ID.s3,  email: 'demo_carol@campussphere.demo',   fullName: 'Carol D\'Souza',       department: 'Electronics Engineering',   hostel: 'Aravalli', roomNumber: '301' },
    { id: ID.s4,  email: 'demo_david@campussphere.demo',   fullName: 'David Kapoor',         department: 'Civil Engineering',         hostel: 'Nilgiri',  roomNumber: '112' },
    { id: ID.s5,  email: 'demo_eva@campussphere.demo',     fullName: 'Eva Thomas',           department: 'Information Technology',    hostel: 'Sahyadri', roomNumber: '215' },
    { id: ID.s6,  email: 'demo_farhan@campussphere.demo',  fullName: 'Farhan Sheikh',        department: 'Computer Science',          hostel: 'Vindhya',  roomNumber: '320' },
    { id: ID.s7,  email: 'demo_gita@campussphere.demo',    fullName: 'Gita Rao',             department: 'Applied Mathematics',      hostel: 'Aravalli', roomNumber: '209' },
    { id: ID.s8,  email: 'demo_harsh@campussphere.demo',   fullName: 'Harsh Verma',          department: 'Physics',                   hostel: 'Nilgiri',  roomNumber: '405' },
    { id: ID.s9,  email: 'demo_isha@campussphere.demo',    fullName: 'Isha Patel',           department: 'Chemical Engineering',      hostel: 'Sahyadri', roomNumber: '118' },
    { id: ID.s10, email: 'demo_jay@campussphere.demo',     fullName: 'Jay Desai',            department: 'Computer Science',          hostel: 'Vindhya',  roomNumber: '211' },
  ];

  for (const s of students) {
    await upsertUser(s.id, { email: s.email, password: DEMO_PASSWORD, fullName: s.fullName, role: 'student', department: s.department, hostel: s.hostel, roomNumber: s.roomNumber });
  }
  console.log('Students done');

  // ── Campus Locations ──────────────────────────────────────────────────────
  const locations = [
    { id: ID.loc1, locationCode: 'DEMO-LIB-001', name: 'Main Library',              building: 'Academic Block A', floor: '1', facilityType: 'Library',     hostel: 'Main Campus' },
    { id: ID.loc2, locationCode: 'DEMO-WR-NIL',  name: 'Nilgiri Block A Washroom',  building: 'Nilgiri',          floor: '2', facilityType: 'Washroom',    hostel: 'Nilgiri' },
    { id: ID.loc3, locationCode: 'DEMO-CAF-001', name: 'Central Cafeteria',          building: 'Central Block',    floor: '1', facilityType: 'Cafeteria',   hostel: 'Main Campus' },
    { id: ID.loc4, locationCode: 'DEMO-LAB-003', name: 'Computer Lab 3',             building: 'Academic Block B', floor: '3', facilityType: 'Lab',         hostel: 'Main Campus' },
    { id: ID.loc5, locationCode: 'DEMO-GYM-001', name: 'Sports Complex Gymnasium',  building: 'Sports Complex',   floor: '1', facilityType: 'Gym',         hostel: 'Main Campus' },
    { id: ID.loc6, locationCode: 'DEMO-CR-VIN',  name: 'Vindhya Common Room',        building: 'Vindhya',          floor: '1', facilityType: 'Common Room', hostel: 'Vindhya' },
  ];

  for (const loc of locations) {
    await upsertDoc(CampusLocation as any, loc.id, {
      locationCode: loc.locationCode,
      name: loc.name,
      building: loc.building,
      floor: loc.floor,
      facilityType: loc.facilityType,
      hostel: loc.hostel,
      isActive: true,
      createdBy: ID.admin,
      description: `Demo location: ${loc.name}`,
    });
  }
  console.log('Locations done');

  // ── Announcements ─────────────────────────────────────────────────────────
  const now = new Date();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000);

  const announcements = [
    {
      id: ID.a1,
      title: 'Mid-Semester Examination Schedule Released',
      content: 'The mid-semester examination schedule for November 2024 has been released. All students are required to check their exam timetable on the student portal and report any discrepancies to the examination office by 25th November. Hall tickets can be downloaded from 28th November onwards.',
      category: 'Exam',
      isImportant: true,
      publishedAt: daysAgo(1),
      tags: ['exam', 'schedule', 'mid-semester'],
    },
    {
      id: ID.a2,
      title: 'Scheduled Water Supply Interruption — Nilgiri & Sahyadri Hostels',
      content: 'Due to essential maintenance work on the campus water pipeline, there will be a water supply interruption in Nilgiri and Sahyadri hostels on 30th November 2024 from 9 AM to 2 PM. Students are advised to store adequate water beforehand. Tanker service will be available at the main gate during this period.',
      category: 'Hostel',
      isImportant: true,
      publishedAt: daysAgo(2),
      tags: ['maintenance', 'water', 'nilgiri', 'sahyadri'],
    },
    {
      id: ID.a3,
      title: 'TechNova 2024 — Annual Technical Fest Registration Open',
      content: 'Registrations are now open for TechNova 2024, our annual technical festival scheduled for 15–17 December 2024. Events include hackathons, robotics competitions, paper presentations, project exhibitions, and cultural nights. Register your team through the student portal before 10th December to avail early-bird discounts.',
      category: 'Events',
      isImportant: false,
      publishedAt: daysAgo(3),
      tags: ['techfest', 'hackathon', 'events', 'registration'],
    },
    {
      id: ID.a4,
      title: 'Extended Library Hours for Examination Period',
      content: 'The Main Library will remain open 24 hours a day from 1st December to 20th December 2024 to support students during the examination period. Additional study carrels have been arranged on the second floor. Students must carry their ID cards. Silent study zones are strictly enforced.',
      category: 'Academic',
      isImportant: false,
      publishedAt: daysAgo(4),
      tags: ['library', 'exam', 'hours'],
    },
    {
      id: ID.a5,
      title: 'Hall Ticket Download — Step-by-Step Instructions',
      content: 'Hall tickets for the November end-semester examinations are now available for download. Log in to the student portal using your enrollment number and date of birth. Navigate to Examination > Hall Ticket. If your hall ticket is not generated, contact the examination office at exam@campussphere.edu with your enrollment number and department.',
      category: 'Exam',
      isImportant: true,
      publishedAt: daysAgo(5),
      tags: ['hall-ticket', 'exam', 'portal'],
    },
    {
      id: ID.a6,
      title: 'Revised Mess Menu — Effective December 1st',
      content: 'Based on student feedback collected in the recent hostel satisfaction survey, the mess committee has revised the monthly menu effective December 1st 2024. Key changes include the addition of regional cuisine nights (Wednesday and Friday), improved breakfast variety, and a dedicated health/diet counter. The revised menu will be displayed on all hostel notice boards.',
      category: 'Hostel',
      isImportant: false,
      publishedAt: daysAgo(7),
      tags: ['mess', 'menu', 'hostel', 'food'],
    },
    {
      id: ID.a7,
      title: 'Placement Drive — Infosys & Wipro Campus Visits',
      content: 'The Training & Placement Cell is pleased to announce that Infosys and Wipro will be conducting campus recruitment drives in December 2024. Eligible students (B.Tech/M.Tech final year with CGPA ≥ 7.0) must register on the placement portal and upload updated resumes by 5th December. Pre-placement talks will be held on 8th December at the main auditorium.',
      category: 'Academic',
      isImportant: false,
      publishedAt: daysAgo(10),
      tags: ['placement', 'campus-drive', 'infosys', 'wipro'],
    },
    {
      id: ID.a8,
      title: 'Campus Wi-Fi Upgrade — Scheduled Maintenance',
      content: 'The IT department will be performing a campus-wide Wi-Fi network upgrade on 2nd December 2024 from 11 PM to 4 AM. Internet services will be intermittently available during this window. The upgrade will improve connectivity speed in hostel blocks by up to 3x. Students are advised to plan their downloads accordingly.',
      category: 'General',
      isImportant: false,
      publishedAt: daysAgo(14),
      tags: ['wifi', 'maintenance', 'internet'],
    },
  ];

  for (const ann of announcements) {
    await upsertDoc(Announcement as any, ann.id, {
      title: ann.title,
      content: ann.content,
      category: ann.category,
      isImportant: ann.isImportant,
      publishedAt: ann.publishedAt,
      tags: ann.tags,
      author: ID.admin,
      views: Math.floor(Math.random() * 300 + 50),
    });
  }
  console.log('Announcements done');

  // ── Complaints ─────────────────────────────────────────────────────────────
  const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

  const complaints = [
    // Plumbing
    { id: ID.c1,  studentId: ID.s1,  studentName: 'Alice Mehta',       category: 'Plumbing',     hostel: 'Nilgiri',  roomNumber: '204', description: 'The tap in the washroom is leaking continuously since three days. Water is getting wasted and the floor stays wet causing safety hazard.',                             status: 'Resolved',      priority: 'High',   submittedAt: daysAgo(20) },
    { id: ID.c2,  studentId: ID.s4,  studentName: 'David Kapoor',       category: 'Plumbing',     hostel: 'Nilgiri',  roomNumber: '112', description: 'Drain in the common washroom on ground floor is blocked. Water is not draining properly and there is a foul smell spreading to the corridor.',              status: 'Under Review',  priority: 'High',   submittedAt: daysAgo(5)  },
    { id: ID.c3,  studentId: ID.s5,  studentName: 'Eva Thomas',         category: 'Plumbing',     hostel: 'Sahyadri', roomNumber: '215', description: 'Flush in my room washroom is not working properly since a week. Need immediate repair.',                                                                      status: 'In Progress',   priority: 'Medium', submittedAt: daysAgo(8)  },
    // Electricity
    { id: ID.c4,  studentId: ID.s2,  studentName: 'Bob Krishnamurthy',  category: 'Electricity',  hostel: 'Vindhya',  roomNumber: '108', description: 'One of the two tube lights in my room is not working. The room is too dim for studying at night. I have requested repairs verbally twice already.',         status: 'Submitted',     priority: 'Low',    submittedAt: daysAgo(3)  },
    { id: ID.c5,  studentId: ID.s6,  studentName: 'Farhan Sheikh',      category: 'Electricity',  hostel: 'Vindhya',  roomNumber: '320', description: 'The main switchboard in Room 320 is sparking intermittently. This is a serious safety hazard. Needs immediate inspection by an electrician.',              status: 'In Progress',   priority: 'High',   submittedAt: daysAgo(6)  },
    { id: ID.c6,  studentId: ID.s8,  studentName: 'Harsh Verma',        category: 'Electricity',  hostel: 'Nilgiri',  roomNumber: '405', description: 'Socket near the study table does not provide power. I cannot charge my laptop for assignments. Have been managing with the other socket across the room.',   status: 'Resolved',      priority: 'Medium', submittedAt: daysAgo(15) },
    // Furniture
    { id: ID.c7,  studentId: ID.s3,  studentName: 'Carol D\'Souza',     category: 'Furniture',    hostel: 'Aravalli', roomNumber: '301', description: 'The study chair provided in my room has a broken leg. Sitting on it is uncomfortable and risky. Please replace it at the earliest.',                        status: 'Under Review',  priority: 'Medium', submittedAt: daysAgo(4)  },
    { id: ID.c8,  studentId: ID.s7,  studentName: 'Gita Rao',           category: 'Furniture',    hostel: 'Aravalli', roomNumber: '209', description: 'The cupboard in my room has a broken hinge and the door does not close properly. I cannot secure my belongings properly.',                                  status: 'Submitted',     priority: 'Low',    submittedAt: daysAgo(2)  },
    { id: ID.c9,  studentId: ID.s10, studentName: 'Jay Desai',          category: 'Furniture',    hostel: 'Vindhya',  roomNumber: '211', description: 'Bed frame is bent from one side. The mattress keeps sliding off at night. It is very uncomfortable and affecting my sleep.',                               status: 'Resolved',      priority: 'Medium', submittedAt: daysAgo(25) },
    // Cleanliness
    { id: ID.c10, studentId: ID.s5,  studentName: 'Eva Thomas',         category: 'Cleanliness',  hostel: 'Sahyadri', roomNumber: '215', description: 'The corridor on the second floor has not been swept or mopped for the past four days. Garbage has accumulated near the staircase.',                       status: 'Resolved',      priority: 'Low',    submittedAt: daysAgo(18) },
    { id: ID.c11, studentId: ID.s9,  studentName: 'Isha Patel',         category: 'Cleanliness',  hostel: 'Sahyadri', roomNumber: '118', description: 'The dustbins near the mess entrance have been overflowing since yesterday evening. The smell is unbearable especially during meal times.',               status: 'Submitted',     priority: 'Medium', submittedAt: daysAgo(1)  },
    { id: ID.c12, studentId: ID.s1,  studentName: 'Alice Mehta',        category: 'Cleanliness',  hostel: 'Nilgiri',  roomNumber: '204', description: 'Common washroom at the end of corridor has not been cleaned today. It is visibly dirty and unhygienic.',                                                   status: 'Under Review',  priority: 'High',   submittedAt: daysAgo(3)  },
    // Other
    { id: ID.c13, studentId: ID.s2,  studentName: 'Bob Krishnamurthy',  category: 'Other',        hostel: 'Vindhya',  roomNumber: '108', description: 'The Wi-Fi signal in Vindhya Block B rooms (100–115) is extremely weak. Speed drops to under 1 Mbps between 8 PM and 11 PM affecting online studies.',    status: 'Submitted',     priority: 'Medium', submittedAt: daysAgo(7)  },
    { id: ID.c14, studentId: ID.s4,  studentName: 'David Kapoor',       category: 'Other',        hostel: 'Nilgiri',  roomNumber: '112', description: 'Security guard at the Nilgiri main gate was absent from midnight to 3 AM last night. This is a safety concern and needs attention.',                     status: 'Resolved',      priority: 'High',   submittedAt: daysAgo(22) },
    { id: ID.c15, studentId: ID.s3,  studentName: 'Carol D\'Souza',     category: 'Other',        hostel: 'Aravalli', roomNumber: '301', description: 'The notice board in Aravalli common room has been empty for two weeks. No new notices or schedules are being posted. Need a designated person for updates.', status: 'In Progress',   priority: 'Low',    submittedAt: daysAgo(11) },
  ];

  for (const c of complaints) {
    const slaDeadline = addDays(c.submittedAt, c.priority === 'High' ? 2 : c.priority === 'Medium' ? 5 : 7);
    const resolvedAt = c.status === 'Resolved' ? addDays(c.submittedAt, 3) : undefined;
    await upsertDoc(Complaint as any, c.id, {
      studentId: c.studentId,
      studentName: c.studentName,
      category: c.category,
      hostel: c.hostel,
      roomNumber: c.roomNumber,
      description: c.description,
      status: c.status,
      priority: c.priority,
      submittedAt: c.submittedAt,
      slaDeadline,
      resolvedAt,
      resolutionNotes: c.status === 'Resolved' ? 'Issue was inspected and resolved by the maintenance team.' : undefined,
    });
  }
  console.log('Complaints done');

  console.log('\n✓ Demo seed completed successfully');
  console.log('\nDemo credentials (password for all: Demo@2024)');
  console.log('  College Admin : demo_college_admin@campussphere.demo');
  console.log('  Hostel Admin  : demo_hostel_admin_nilgiri@campussphere.demo  (Nilgiri hostel)');
  console.log('  Hostel Admin  : demo_hostel_admin_vindhya@campussphere.demo  (Vindhya hostel)');
  console.log('  Student       : demo_alice@campussphere.demo  (and 9 other demo_* students)');

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
