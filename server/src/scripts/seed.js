import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { Application } from '../models/application.model.js';
import { User } from '../models/user.model.js';
import { addDaysUTC, startOfDayUTC } from '../utils/date.js';

export const DEMO_USER = {
  name: 'Priya Sharma',
  email: 'demo@jobtrail.dev',
  password: 'demo12345',
};

const STAGE_NOTES = {
  wishlist: 'Application created',
  applied: 'Application submitted',
  interview: 'Interview scheduled',
  offer: 'Offer received',
  rejected: 'Role closed or application rejected',
};

export const DEMO_APPLICATIONS = [
  {
    company: 'Razorpay',
    role: 'Frontend Engineer Intern',
    location: 'Bengaluru (Hybrid)',
    jobLink: 'https://razorpay.com/jobs/',
    salaryMin: 40000,
    salaryMax: 60000,
    notes:
      'Referred by a senior engineer.\nTake-home: accessible React component.\nRecruiter: Aditi (aditi@example.com).',
    createdDaysAgo: 52,
    stages: [
      ['wishlist', 0],
      ['applied', 2],
      ['interview', 9],
    ],
    followUpInDays: -3,
  },
  {
    company: 'Zoho',
    role: 'Software Engineer Trainee',
    location: 'Chennai',
    jobLink: 'https://www.zoho.com/careers/',
    salaryMin: 30000,
    salaryMax: 45000,
    notes: 'Applied through the campus portal. Online assessment due soon.',
    createdDaysAgo: 45,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
    ],
    followUpInDays: -1,
  },
  {
    company: 'Freshworks',
    role: 'Product Engineer Intern',
    location: 'Chennai (Hybrid)',
    jobLink: 'https://www.freshworks.com/company/careers/',
    salaryMin: 35000,
    salaryMax: 50000,
    notes: 'First round went well. Waiting for the panel interview slot.',
    createdDaysAgo: 40,
    stages: [
      ['wishlist', 0],
      ['applied', 2],
      ['interview', 10],
    ],
    followUpInDays: 0,
  },
  {
    company: 'Postman',
    role: 'Frontend Developer Intern',
    location: 'Bengaluru (Remote)',
    jobLink: 'https://www.postman.com/company/careers/',
    salaryMin: 45000,
    salaryMax: 65000,
    notes: 'Portfolio link shared. Recruiter asked for availability next week.',
    createdDaysAgo: 33,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
    ],
    followUpInDays: 2,
  },
  {
    company: 'Groww',
    role: 'SDE Intern',
    location: 'Bengaluru',
    jobLink: 'https://groww.in/careers',
    salaryMin: 50000,
    salaryMax: 70000,
    notes: 'Offer received. Comparing the team and learning opportunities.',
    createdDaysAgo: 27,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
      ['interview', 7],
      ['offer', 15],
    ],
    followUpInDays: 5,
  },
  {
    company: 'CRED',
    role: 'Backend Intern',
    location: 'Bengaluru',
    jobLink: 'https://careers.cred.club/',
    salaryMin: 45000,
    salaryMax: 60000,
    notes: 'Rejected after the system design round. Feedback: strengthen caching.',
    createdDaysAgo: 21,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
      ['interview', 5],
      ['rejected', 12],
    ],
    followUpInDays: -2,
  },
  {
    company: 'Meesho',
    role: 'Full Stack Intern',
    location: 'Bengaluru (Hybrid)',
    jobLink: 'https://www.meesho.io/jobs',
    salaryMin: 35000,
    salaryMax: 50000,
    notes: 'Take-home submitted. Follow up with the hiring manager.',
    createdDaysAgo: 16,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
    ],
    followUpInDays: -5,
  },
  {
    company: 'Swiggy',
    role: 'Frontend Intern',
    location: 'Bengaluru',
    jobLink: 'https://careers.swiggy.com/',
    salaryMin: 40000,
    salaryMax: 55000,
    notes: 'Interview panel includes a live React debugging exercise.',
    createdDaysAgo: 12,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
      ['interview', 5],
    ],
    followUpInDays: 3,
  },
  {
    company: 'PhonePe',
    role: 'Software Engineer Intern',
    location: 'Pune',
    jobLink: 'https://www.phonepe.com/careers/',
    salaryMin: 45000,
    salaryMax: 60000,
    notes: 'Recruiter call completed. Awaiting the coding round invite.',
    createdDaysAgo: 9,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
    ],
    followUpInDays: 6,
  },
  {
    company: 'Atlassian',
    role: 'Frontend Engineer',
    location: 'Remote (India)',
    jobLink: 'https://www.atlassian.com/company/careers',
    notes: 'Dream role. Need to tailor the resume around design systems.',
    createdDaysAgo: 8,
    stages: [['wishlist', 0]],
    followUpInDays: null,
  },
  {
    company: 'Zerodha',
    role: 'React Developer Intern',
    location: 'Bengaluru',
    jobLink: 'https://zerodha.com/careers/',
    notes: 'Careers page checked. Waiting for a relevant opening to go live.',
    createdDaysAgo: 6,
    stages: [['wishlist', 0]],
    followUpInDays: null,
  },
  {
    company: 'Paytm',
    role: 'SDE Intern',
    location: 'Noida',
    jobLink: 'https://paytm.com/careers/',
    salaryMin: 30000,
    salaryMax: 45000,
    notes: 'Rejected after the HR round. Keep the assessment notes for next time.',
    createdDaysAgo: 5,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
      ['rejected', 4],
    ],
    followUpInDays: 12,
  },
  {
    company: 'Cleartax',
    role: 'Frontend Intern',
    location: 'Bengaluru (Hybrid)',
    jobLink: 'https://cleartax.in/careers',
    salaryMin: 35000,
    salaryMax: 50000,
    notes: 'Follow up with the recruiter about the take-home deadline.',
    createdDaysAgo: 3,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
    ],
    followUpInDays: -4,
  },
  {
    company: 'Dream11',
    role: 'UI Engineer Intern',
    location: 'Mumbai (Remote)',
    jobLink: 'https://www.dream11.com/careers',
    salaryMin: 40000,
    salaryMax: 60000,
    notes: 'Portfolio review scheduled today. Prepare the animation case study.',
    createdDaysAgo: 2,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
      ['interview', 2],
    ],
    followUpInDays: 6,
  },
  {
    company: 'Google',
    role: 'STEP Intern',
    location: 'Bengaluru',
    jobLink: 'https://www.google.com/students/',
    notes: 'Applications typically open later in the year. Revisit in August.',
    createdDaysAgo: 1,
    stages: [['wishlist', 0]],
    followUpInDays: null,
  },
  {
    company: 'Flipkart',
    role: 'SDE Intern',
    location: 'Bengaluru',
    jobLink: 'https://www.flipkartcareers.com/',
    salaryMin: 40000,
    salaryMax: 55000,
    notes: 'Rejected at the screening stage. Apply again for the full-time role.',
    createdDaysAgo: 0,
    stages: [
      ['wishlist', 0],
      ['applied', 0],
      ['rejected', 0],
    ],
    followUpInDays: -6,
  },
  {
    company: 'Unacademy',
    role: 'Frontend Intern',
    location: 'Bengaluru (Remote)',
    jobLink: 'https://unacademy.com/careers',
    salaryMin: 30000,
    salaryMax: 45000,
    notes: 'Assessment completed. Recruiter has not responded yet.',
    createdDaysAgo: 22,
    stages: [
      ['wishlist', 0],
      ['applied', 1],
    ],
    followUpInDays: -2,
  },
];

function atUtc(date, hour) {
  const result = new Date(date);
  result.setUTCHours(hour, 0, 0, 0);
  return result;
}

function buildApplication(spec, userId) {
  const today = startOfDayUTC();
  const createdAt = atUtc(addDaysUTC(today, -spec.createdDaysAgo), 8);
  const statusHistory = spec.stages.map(([status, offsetDays], index) => ({
    status,
    changedAt: atUtc(addDaysUTC(createdAt, offsetDays), 9 + index * 2),
    note: STAGE_NOTES[status],
  }));
  const appliedStage = statusHistory.find((entry) => entry.status === 'applied');
  const updatedAt = statusHistory.at(-1)?.changedAt ?? createdAt;

  return {
    userId,
    company: spec.company,
    role: spec.role,
    location: spec.location,
    jobLink: spec.jobLink,
    salaryMin: spec.salaryMin,
    salaryMax: spec.salaryMax,
    notes: spec.notes,
    status: statusHistory.at(-1)?.status ?? 'wishlist',
    appliedDate: appliedStage ? startOfDayUTC(appliedStage.changedAt) : undefined,
    followUpDate:
      spec.followUpInDays == null
        ? undefined
        : startOfDayUTC(addDaysUTC(today, spec.followUpInDays)),
    statusHistory,
    createdAt,
    updatedAt,
  };
}

export async function seedDemoData() {
  const existing = await User.findOne({ email: DEMO_USER.email }).select('_id');

  if (existing) {
    await Application.deleteMany({ userId: existing._id });
    await User.deleteOne({ _id: existing._id });
  }

  const passwordHash = await bcrypt.hash(DEMO_USER.password, 12);
  const user = await User.create({
    name: DEMO_USER.name,
    email: DEMO_USER.email,
    passwordHash,
  });
  const applications = await Application.insertMany(
    DEMO_APPLICATIONS.map((spec) => buildApplication(spec, user._id)),
    { timestamps: false },
  );

  return { user, applications };
}

async function run() {
  await connectDB();
  try {
    const { user, applications } = await seedDemoData();
    console.log(
      `[seed] Seeded ${applications.length} applications for ${user.email} (password: ${DEMO_USER.password})`,
    );
  } finally {
    await disconnectDB();
  }
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : '';
if (entry && import.meta.url === entry) {
  run().catch((error) => {
    console.error(`[seed] ${error.message}`);
    process.exitCode = 1;
  });
}
