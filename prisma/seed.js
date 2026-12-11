import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { STATES_DATA, PERMISSIONS, ALL_ROLES, DEFAULT_SETTINGS, SCORING_CRITERIA } from './reference-data.js';

const prisma = new PrismaClient();

// Clean minimal student dataset directly matching PPT slides
const SAMPLE_STUDENTS = [
  // Chhattisgarh
  {
    participantId: 'NCSC-CG-0142',
    fullName: 'Aarav Sharma',
    stateCode: 'CG',
    school: 'Govt. Hr. Sec. School, Raipur',
    studentClass: 'Class IX',
    gender: 'Male',
    guardianPhone: '+91 98271 43221',
    foodPreference: 'Vegetarian',
    tshirtSize: 'M',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 214',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Rice-husk water filter',
    category: 'Physical Sciences',
    guideTeacher: 'R. Verma',
    slotTime: 'Day 2 · 14:00',
    room: 'Room B-3',
    evalStatus: 'SUBMITTED'
  },
  {
    participantId: 'NCSC-CG-0143',
    fullName: 'Diya Patel',
    stateCode: 'CG',
    school: 'Delhi Public School, Bhilai',
    studentClass: 'Class X',
    gender: 'Female',
    guardianPhone: '+91 98271 55421',
    foodPreference: 'Vegetarian',
    tshirtSize: 'S',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 108',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Kitchen waste biogas digester',
    category: 'Sustainable Living',
    guideTeacher: 'Mrs. S. Deshmukh',
    slotTime: 'Day 2 · 11:40',
    room: 'Room B-3',
    evalStatus: 'DRAFT'
  },
  {
    participantId: 'NCSC-CG-0144',
    fullName: 'Rohan Verma',
    stateCode: 'CG',
    school: 'Kendriya Vidyalaya, Bilaspur',
    studentClass: 'Class XI',
    gender: 'Male',
    guardianPhone: '+91 94252 77812',
    foodPreference: 'Non-Veg',
    tshirtSize: 'L',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 215',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Solar paddy moisture controller',
    category: 'Sustainable Agriculture',
    guideTeacher: 'Mr. A. Tiwari',
    slotTime: 'Day 2 · 15:20',
    room: 'Biome Lab A',
    evalStatus: null
  },

  // Odisha (Mentor Odisha sees this crisp 7-student contingent)
  {
    participantId: 'NCSC-OD-0301',
    fullName: 'Ananya Mishra',
    stateCode: 'OD',
    school: 'DAV Public School, Cuttack',
    studentClass: 'Class VIII',
    gender: 'Female',
    guardianPhone: '+91 94370 11244',
    foodPreference: 'Vegetarian',
    tshirtSize: 'S',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 112',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Rice-husk bio-char water filter',
    category: 'Physical Sciences',
    guideTeacher: 'S. Mohanty',
    slotTime: 'Day 2 · 11:00',
    room: 'Room B-3',
    evalStatus: 'SUBMITTED'
  },
  {
    participantId: 'NCSC-OD-0302',
    fullName: 'Rohit Sahu',
    stateCode: 'OD',
    school: 'KV Bhubaneswar',
    studentClass: 'Class IX',
    gender: 'Male',
    guardianPhone: '+91 94370 22344',
    foodPreference: 'Veg',
    tshirtSize: 'M',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 118',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Soil moisture alert for small farms',
    category: 'Sustainable Agriculture',
    guideTeacher: 'Mrs. L. Patra',
    slotTime: 'Day 2 · 15:00',
    room: 'Room B-3',
    evalStatus: 'SUBMITTED'
  },
  {
    participantId: 'NCSC-OD-0303',
    fullName: 'Priya Nayak',
    stateCode: 'OD',
    school: 'Govt. HS Puri',
    studentClass: 'Class VII',
    gender: 'Female',
    guardianPhone: '+91 94370 33455',
    foodPreference: 'Vegetarian',
    tshirtSize: 'S',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 115',
    regStatus: 'REGISTERED',
    checkedIn: false,
    idIssued: true,
    projectTitle: 'Solar crop dryer for coastal farmers',
    category: 'Sustainable Agriculture',
    guideTeacher: 'Mr. B. Swain',
    slotTime: 'Day 2 · 16:00',
    room: 'Biome Lab A',
    evalStatus: null
  },
  {
    participantId: 'NCSC-OD-0304',
    fullName: 'Sourav Das',
    stateCode: 'OD',
    school: 'Kendriya Vidyalaya, Cuttack',
    studentClass: 'Class VIII',
    gender: 'Male',
    guardianPhone: '+91 98610 44510',
    foodPreference: 'Veg',
    tshirtSize: 'M',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 120',
    regStatus: 'PRE_REGISTERED',
    checkedIn: false,
    idIssued: false,
    projectTitle: 'Plastic-free packaging from sal leaves',
    category: 'Sustainable Living',
    guideTeacher: 'Mrs. L. Patra',
    slotTime: 'Day 3 · 10:00',
    room: 'Eco Center Hall',
    evalStatus: null
  },
  {
    participantId: 'NCSC-OD-0305',
    fullName: 'Ishita Panda',
    stateCode: 'OD',
    school: 'SAI International, Bhubaneswar',
    studentClass: 'Class X',
    gender: 'Female',
    guardianPhone: '+91 94371 55600',
    foodPreference: 'Vegetarian',
    tshirtSize: 'M',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 119',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Mangrove soil salinity study',
    category: 'Sustainable Living',
    guideTeacher: 'Dr. P. Jena',
    slotTime: 'Day 2 · 10:30',
    room: 'Seminar Hall 1',
    evalStatus: 'SUBMITTED'
  },
  {
    participantId: 'NCSC-OD-0306',
    fullName: 'Arjun Behera',
    stateCode: 'OD',
    school: 'DAV Rourkela',
    studentClass: 'Class IX',
    gender: 'Male',
    guardianPhone: '+91 94372 66700',
    foodPreference: 'Non-Veg',
    tshirtSize: 'L',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 122',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Low-cost air quality monitor',
    category: 'Technology & Innovation',
    guideTeacher: 'Mr. S. Pradhan',
    slotTime: 'Day 3 · 10:00',
    room: 'Computer Lab 3',
    evalStatus: null
  },
  {
    participantId: 'NCSC-OD-0308',
    fullName: 'Kiran Jena',
    stateCode: 'OD',
    school: 'KV Sambalpur',
    studentClass: 'Class VII',
    gender: 'Female',
    guardianPhone: '+91 94373 77800',
    foodPreference: 'Veg',
    tshirtSize: 'S',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 125',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Rainwater quality testing kit',
    category: 'Health & Nutrition',
    guideTeacher: 'Mrs. R. Tripathy',
    slotTime: 'Day 2 · 11:00',
    room: 'Lecture Hall 201',
    evalStatus: null
  },

  // Maharashtra
  {
    participantId: 'NCSC-MH-0150',
    fullName: 'Aarya Patil',
    stateCode: 'MH',
    school: 'Fergusson Junior College, Pune',
    studentClass: 'Class X',
    gender: 'Female',
    guardianPhone: '+91 98220 33110',
    foodPreference: 'Vegetarian',
    tshirtSize: 'M',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 201',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Solar dryer for farm produce',
    category: 'Physical Sciences',
    guideTeacher: 'V. Patil',
    slotTime: 'Day 2 · 10:00',
    room: 'Room B-3',
    evalStatus: 'SUBMITTED'
  },
  {
    participantId: 'NCSC-MH-0151',
    fullName: 'Vedant Deshmukh',
    stateCode: 'MH',
    school: 'Modern High School, Nagpur',
    studentClass: 'Class IX',
    gender: 'Male',
    guardianPhone: '+91 98221 44220',
    foodPreference: 'Veg',
    tshirtSize: 'L',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 202',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Bamboo charcoal water filter',
    category: 'Health & Nutrition',
    guideTeacher: 'Prof. S. Kulkarni',
    slotTime: 'Day 2 · 14:30',
    room: 'Lecture Hall 201',
    evalStatus: null
  },

  // Karnataka
  {
    participantId: 'NCSC-KA-0215',
    fullName: 'M. Rao',
    stateCode: 'KA',
    school: 'National Public School, Bengaluru',
    studentClass: 'Class IX',
    gender: 'Male',
    guardianPhone: '+91 98450 77889',
    foodPreference: 'Vegetarian',
    tshirtSize: 'M',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 204',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Biodegradable packaging from banana fibre',
    category: 'Physical Sciences',
    guideTeacher: 'K. Rao',
    slotTime: 'Day 2 · 10:40',
    room: 'Room B-3',
    evalStatus: 'DRAFT'
  },

  // Uttar Pradesh
  {
    participantId: 'NCSC-UP-0188',
    fullName: 'A. Khan',
    stateCode: 'UP',
    school: 'St. Marys Convent School, Lucknow',
    studentClass: 'Class X',
    gender: 'Male',
    guardianPhone: '+91 94150 88990',
    foodPreference: 'Non-Veg',
    tshirtSize: 'M',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 205',
    regStatus: 'PENDING',
    checkedIn: false,
    idIssued: false,
    projectTitle: 'Low-cost air quality monitor',
    category: 'Physical Sciences',
    guideTeacher: 'A. Khan Sr.',
    slotTime: 'Day 2 · 11:20',
    room: 'Room B-3',
    evalStatus: null
  },

  // Tamil Nadu
  {
    participantId: 'NCSC-TN-0091',
    fullName: 'Kavya Iyer',
    stateCode: 'TN',
    school: 'PSBB Senior Secondary, Chennai',
    studentClass: 'Class X',
    gender: 'Female',
    guardianPhone: '+91 98400 99001',
    foodPreference: 'Vegetarian',
    tshirtSize: 'S',
    hostelBlock: 'Shivnath Girls Hostel',
    hostelRoom: 'Room 208',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Seed germination study in saline soil',
    category: 'Physical Sciences',
    guideTeacher: 'P. Iyer',
    slotTime: 'Day 2 · 12:00',
    room: 'Room B-3',
    evalStatus: null
  },

  // Bihar (Unassigned Mentor Demo)
  {
    participantId: 'NCSC-BR-0221',
    fullName: 'Sourav Kumar',
    stateCode: 'BR',
    school: 'Delhi Public School, Patna',
    studentClass: 'Class IX',
    gender: 'Male',
    guardianPhone: '+91 94310 11223',
    foodPreference: 'Vegetarian',
    tshirtSize: 'M',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 210',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Solar paddy husk briquettes',
    category: 'Sustainable Living',
    guideTeacher: 'A. Singh',
    slotTime: 'Day 2 · 13:00',
    room: 'Eco Center Hall',
    evalStatus: null
  },

  // West Bengal
  {
    participantId: 'NCSC-WB-0118',
    fullName: 'Sourav Mondal',
    stateCode: 'WB',
    school: 'Kendriya Vidyalaya, Kolkata',
    studentClass: 'Class X',
    gender: 'Male',
    guardianPhone: '+91 98300 44556',
    foodPreference: 'Non-Veg',
    tshirtSize: 'L',
    hostelBlock: 'Block C',
    hostelRoom: 'Room 212',
    regStatus: 'REGISTERED',
    checkedIn: true,
    idIssued: true,
    projectTitle: 'Arsenic bio-filtration from river silt',
    category: 'Health & Nutrition',
    guideTeacher: 'P. Ghosh',
    slotTime: 'Day 2 · 14:00',
    room: 'Lecture Hall 201',
    evalStatus: null
  }
];

async function main() {
  // This seed WIPES every table and loads demo data. Never let it touch a live database by accident.
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'yes') {
    throw new Error(
      'Refusing to run the demo seed with NODE_ENV=production (it deletes all data). Use `npm run db:bootstrap` instead.'
    );
  }
  console.log('🌱 Starting Clean Minimal NCSC Seeding (PPT Aligned)...');

  await prisma.auditLog.deleteMany();
  await prisma.ticketEvent.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.announcementRead.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.scheduleSession.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.event.deleteMany();
  await prisma.evaluationCorrection.deleteMany();
  await prisma.evaluation.deleteMany();
  await prisma.result.deleteMany();
  await prisma.projectAttachment.deleteMany();
  await prisma.project.deleteMany();
  await prisma.correction.deleteMany();
  await prisma.student.deleteMany();
  await prisma.panelJudge.deleteMany();
  await prisma.panel.deleteMany();
  await prisma.scoringCriterion.deleteMany();
  await prisma.state.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.systemSetting.deleteMany();

  const commonPasswordHash = await bcrypt.hash('ncsc@2026', 10);

  // 1. Seed Roles & Permissions Matrix (Slide 5 + Volunteer)
  const permissions = PERMISSIONS;

  for (const perm of permissions) {
    for (const role of ALL_ROLES) {
      await prisma.rolePermission.create({
        data: { role, permissionKey: perm.key, allowed: perm.roles.includes(role) }
      });
    }
  }

  // 2. Seed System Settings
  const defaultSettings = DEFAULT_SETTINGS;
  for (const setting of defaultSettings) {
    await prisma.systemSetting.create({ data: setting });
  }

  // 3. Seed Staff Accounts
  const superAdmin = await prisma.user.create({
    data: {
      username: 'superadmin',
      fullName: 'Super Admin',
      role: 'SUPER_ADMIN',
      email: 'superadmin@iiitnr.edu.in',
      phone: '+91 98765 43210',
      passwordHash: commonPasswordHash,
      totpEnabled: true,
      mustChangePassword: false
    }
  });

  await prisma.user.create({
    data: {
      username: 'admin.01',
      fullName: 'Admin-01',
      role: 'ADMIN',
      email: 'admin.01@iiitnr.edu.in',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  await prisma.user.create({
    data: {
      username: 'admin.02',
      fullName: 'Admin-02',
      role: 'ADMIN',
      email: 'admin.02@iiitnr.edu.in',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  for (let d = 1; d <= 3; d++) {
    await prisma.user.create({
      data: {
        username: `regdesk.0${d}`,
        fullName: `Desk ${d}`,
        role: 'REG_DESK',
        email: `regdesk.0${d}@iiitnr.edu.in`,
        passwordHash: commonPasswordHash,
        mustChangePassword: false
      }
    });
  }

  // Volunteer Accounts (Event QR Entry & Participant Verification)
  await prisma.user.create({
    data: {
      username: 'volunteer.01',
      fullName: 'Riya Deshmukh (Volunteer)',
      role: 'VOLUNTEER',
      email: 'volunteer.01@iiitnr.edu.in',
      phone: '+91 98270 11223',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  await prisma.user.create({
    data: {
      username: 'volunteer.02',
      fullName: 'Kabir Verma (Volunteer)',
      role: 'VOLUNTEER',
      email: 'volunteer.02@iiitnr.edu.in',
      phone: '+91 98270 33445',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  const helpdeskStaff = await prisma.user.create({
    data: {
      username: 'helpdesk.nsahu',
      fullName: 'N. Sahu',
      role: 'HELPDESK',
      email: 'nsahu@helpdesk.iiitnr.ac.in',
      phone: '+91 98271 99887',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  await prisma.user.create({
    data: {
      username: 'helpdesk.priya',
      fullName: 'P. Rathore',
      role: 'HELPDESK',
      email: 'prathore@helpdesk.iiitnr.ac.in',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  // 4. Seed 5 Evaluation Panels & Judges (Slide 40 & 66)
  const panelsData = [
    { id: 'panel-a', name: 'Panel A · Health & nutrition', category: 'Health & Nutrition', room: 'A-2' },
    { id: 'panel-b', name: 'Panel B · Physical sciences', category: 'Physical Sciences', room: 'Room B-3' },
    { id: 'panel-c', name: 'Panel C · Sustainable agriculture', category: 'Sustainable Agriculture', room: 'C-1' },
    { id: 'panel-d', name: 'Panel D · Sustainable living', category: 'Sustainable Living', room: 'C-4' },
    { id: 'panel-e', name: 'Panel E · Technology & innovation', category: 'Technology & Innovation', room: 'D-2' }
  ];

  const panelRecords = {};
  let panelBJudgeId = '';

  for (const p of panelsData) {
    const panel = await prisma.panel.create({ data: p });
    panelRecords[p.category] = panel;

    const letter = p.id.split('-')[1];
    for (let j = 1; j <= 3; j++) {
      const judgeUsername = `judge.panel${letter}.0${j}`;
      const judgeUser = await prisma.user.create({
        data: {
          username: judgeUsername,
          fullName: letter === 'b' && j === 1 ? 'Dr. I. Kumar' : `Judge ${letter.toUpperCase()}-${j}`,
          role: 'JUDGE',
          email: `${judgeUsername}@ncsc-eval.org`,
          passwordHash: commonPasswordHash,
          mustChangePassword: false
        }
      });

      if (letter === 'b' && j === 1) panelBJudgeId = judgeUser.id;

      await prisma.panelJudge.create({
        data: { panelId: panel.id, judgeId: judgeUser.id }
      });
    }
  }

  // 5. Seed 5 Standard Scoring Criteria (Slide 42 & 66)
  const criteriaData = SCORING_CRITERIA;
  for (const c of criteriaData) {
    await prisma.scoringCriterion.create({ data: c });
  }

  // 6. Seed 35 States & Mentors (Slide 62: Bihar unassigned)
  const stateRecords = {};
  const customMentorNames = {
    CG: 'R. Verma',
    OD: 'S. Mohanty',
    MH: 'V. Patil',
    KA: 'K. Rao',
    TN: 'P. Iyer',
    UP: 'A. Khan',
    WB: 'P. Ghosh'
  };

  for (const s of STATES_DATA) {
    let mentorUserId = null;
    if (s.code !== 'BR') {
      const mentorUsername = `mentor.${s.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
      const mentorUser = await prisma.user.create({
        data: {
          username: mentorUsername,
          fullName: customMentorNames[s.code] || `Mentor · ${s.name}`,
          role: 'MENTOR',
          email: `${mentorUsername}@ncsc-states.gov.in`,
          phone: '+91 97550 44332',
          passwordHash: commonPasswordHash,
          mustChangePassword: false
        }
      });
      mentorUserId = mentorUser.id;
    }

    const state = await prisma.state.create({
      data: {
        code: s.code,
        name: s.name,
        mentorUserId
      }
    });
    stateRecords[s.code] = state;
  }

  // Create spare mentor account for Bihar assignment demo (A. Singh / mentor.bihar)
  await prisma.user.create({
    data: {
      username: 'mentor.bihar',
      fullName: 'A. Singh',
      role: 'MENTOR',
      email: 'mentor.bihar@ncsc-states.gov.in',
      phone: '+91 94310 55443',
      passwordHash: commonPasswordHash,
      mustChangePassword: false
    }
  });

  // 7. Seed Minimal Clean Student Dataset
  for (const st of SAMPLE_STUDENTS) {
    const state = stateRecords[st.stateCode];
    const studentUser = await prisma.user.create({
      data: {
        username: st.participantId,
        fullName: st.fullName,
        role: 'STUDENT',
        stateId: state.id,
        phone: st.guardianPhone,
        passwordHash: commonPasswordHash,
        mustChangePassword: false
      }
    });

    const student = await prisma.student.create({
      data: {
        participantId: st.participantId,
        userId: studentUser.id,
        fullName: st.fullName,
        dateOfBirth: new Date(2011, 6, 2),
        gender: st.gender,
        school: st.school,
        studentClass: st.studentClass,
        stateId: state.id,
        guardianName: `Parent of ${st.fullName.split(' ')[0]}`,
        guardianPhone: st.guardianPhone,
        foodPreference: st.foodPreference,
        tshirtSize: st.tshirtSize,
        hostelBlock: st.hostelBlock,
        hostelRoom: st.hostelRoom,
        registrationStatus: st.regStatus,
        checkedInAt: st.checkedIn ? new Date(Date.now() - 2 * 3600000) : null,
        checkedInBy: st.checkedIn ? 'Desk 2' : null,
        idIssued: st.idIssued
      }
    });

    const panel = panelRecords[st.category];
    const project = await prisma.project.create({
      data: {
        studentId: student.id,
        title: st.projectTitle,
        category: st.category,
        guideTeacher: st.guideTeacher,
        summary: `Scientific model investigating ${st.projectTitle.toLowerCase()} with field testing and prototype validation.`,
        problem: 'High rural resource constraint and sustainability challenge addressed through indigenous materials.',
        approach: 'Low-cost prototype constructed using natural fibres and locally accessible sensors.',
        method: '30-day controlled comparative performance testing against baseline benchmarks.',
        findings: 'Achieved 85% efficiency improvement at under ₹500 unit fabrication cost.',
        teamSize: 1,
        panelId: panel?.id || null,
        slotTime: st.slotTime,
        room: st.room,
        status: st.checkedIn ? 'Evaluated' : 'Scheduled'
      }
    });

    await prisma.projectAttachment.createMany({
      data: [
        { projectId: project.id, fileName: 'Project report.pdf', fileUrl: '/uploads/report.pdf', fileType: 'Report' },
        { projectId: project.id, fileName: 'Data sheet.xlsx', fileUrl: '/uploads/data.xlsx', fileType: 'Datasheet' },
        { projectId: project.id, fileName: 'Model photo.jpg', fileUrl: '/uploads/model.jpg', fileType: 'Model Photo' }
      ]
    });

    if (st.evalStatus && panel?.id === 'panel-b' && panelBJudgeId) {
      const scores = { crit1: 8, crit2: 9, crit3: 7, crit4: 8, crit5: 8 };
      const total = 40;
      await prisma.evaluation.create({
        data: {
          projectId: project.id,
          judgeId: panelBJudgeId,
          scoresJson: JSON.stringify(scores),
          totalScore: total,
          remarks: 'Clear hypothesis and good field data.',
          status: st.evalStatus,
          submittedAt: st.evalStatus === 'SUBMITTED' ? new Date() : null
        }
      });
    }
  }

  // 8. Seed 5 Events Matching PPT (Slides 16 & 64)
  // Dates are relative to today (India time) so demo registrations are always open:
  // day A = 3 days from now, day B = 4 days from now. Registration closes 1 hour before start.
  const istDay = (offset) => {
    const d = new Date(Date.now() + 5.5 * 3600e3 + offset * 864e5);
    return d.toISOString().slice(0, 10);
  };
  const dayA = istDay(3);
  const dayB = istDay(4);
  const closesAt = (date, time) => new Date(new Date(`${date}T${time}:00+05:30`).getTime() - 3600e3);
  const eventsData = [
    {
      title: 'Hands-on robotics workshop',
      type: 'WORKSHOP',
      description: 'Build autonomous obstacle-avoiding robots using microcontrollers and ultrasonic sensors.',
      resourcePerson: 'Dr. R. Singh, IIIT Naya Raipur',
      date: dayA,
      startTime: '10:00',
      endTime: '12:00',
      venue: 'Lab Block, Room 204',
      seats: 60,
      registrationCloses: closesAt(dayA, '10:00'),
      status: 'PUBLISHED'
    },
    {
      title: 'Science with everyday materials',
      type: 'WORKSHOP',
      description: 'Fun experimental physics and chemistry demonstrations using household items.',
      resourcePerson: 'Prof. M. Kulkarni',
      date: dayA,
      startTime: '14:00',
      endTime: '16:00',
      venue: 'Hall C',
      seats: 2,
      registrationCloses: closesAt(dayA, '14:00'),
      status: 'PUBLISHED'
    },
    {
      title: 'Meet the scientist: talk',
      type: 'TALK',
      description: 'Interactive Q&A keynote on space science, deep tech and youth research careers.',
      resourcePerson: 'Dr. K. Sivan (ISRO Scientist)',
      date: dayB,
      startTime: '09:30',
      endTime: '10:30',
      venue: 'Main Auditorium',
      seats: 400,
      registrationCloses: closesAt(dayB, '09:30'),
      status: 'PUBLISHED'
    },
    {
      title: 'Drone design basics',
      type: 'WORKSHOP',
      description: 'Learn how drones fly and build a simple frame in teams. Materials are provided at the venue.',
      resourcePerson: 'Dr. A. Verma, IIIT Naya Raipur',
      date: dayB,
      startTime: '11:00',
      endTime: '13:00',
      venue: 'Innovation Lab',
      seats: 40,
      registrationCloses: closesAt(dayB, '11:00'),
      status: 'PUBLISHED'
    },
    {
      title: 'Campus lab visit',
      type: 'VISIT',
      description: 'Guided tour of IoT, VLSI, and Robotics research labs at IIIT Naya Raipur.',
      resourcePerson: 'Lab Coordinators',
      date: dayB,
      startTime: '15:00',
      endTime: '16:30',
      venue: 'Central Labs',
      seats: 50,
      registrationCloses: closesAt(dayB, '15:00'),
      status: 'DRAFT'
    }
  ];

  const aarav = await prisma.student.findUnique({ where: { participantId: 'NCSC-CG-0142' } });
  const ananya = await prisma.student.findUnique({ where: { participantId: 'NCSC-OD-0301' } });
  const rohit = await prisma.student.findUnique({ where: { participantId: 'NCSC-OD-0302' } });

  for (const ev of eventsData) {
    const created = await prisma.event.create({ data: ev });
    if (ev.title === 'Hands-on robotics workshop' && aarav) {
      await prisma.eventRegistration.create({
        data: { eventId: created.id, studentId: aarav.id, status: 'REGISTERED' }
      });
    }
    if (ev.title === 'Science with everyday materials' && ananya && rohit) {
      await prisma.eventRegistration.create({
        data: { eventId: created.id, studentId: ananya.id, status: 'REGISTERED' }
      });
      await prisma.eventRegistration.create({
        data: { eventId: created.id, studentId: rohit.id, status: 'REGISTERED' }
      });
    }
  }

  // 9. Seed 3-Day Schedule Matching Slide 14 & Slide 56
  const scheduleData = [
    {
      day: 1,
      date: '2026-11-12',
      startTime: '08:00',
      endTime: '09:00',
      session: 'Breakfast',
      venue: 'Main dining hall'
    },
    {
      day: 1,
      date: '2026-11-12',
      startTime: '09:30',
      endTime: '11:00',
      session: 'Opening session',
      venue: 'Main auditorium'
    },
    { day: 1, date: '2026-11-12', startTime: '11:00', endTime: '13:00', session: 'Project display', venue: 'Hall B' },
    { day: 1, date: '2026-11-12', startTime: '13:00', endTime: '14:00', session: 'Lunch', venue: 'Main dining hall' },
    {
      day: 1,
      date: '2026-11-12',
      startTime: '14:00',
      endTime: '16:30',
      session: 'Your evaluation · Panel B',
      venue: 'Room B-3'
    },
    {
      day: 1,
      date: '2026-11-12',
      startTime: '16:30',
      endTime: '18:30',
      session: 'Cultural programme',
      venue: 'Open-air theatre'
    },
    { day: 1, date: '2026-11-12', startTime: '19:30', endTime: '21:00', session: 'Dinner', venue: 'Main dining hall' },

    {
      day: 2,
      date: '2026-11-13',
      startTime: '08:00',
      endTime: '09:00',
      session: 'Breakfast',
      venue: 'Main dining hall'
    },
    {
      day: 2,
      date: '2026-11-13',
      startTime: '09:30',
      endTime: '11:00',
      session: 'Opening session',
      venue: 'Main auditorium'
    },
    { day: 2, date: '2026-11-13', startTime: '11:00', endTime: '13:00', session: 'Project display', venue: 'Hall B' },
    { day: 2, date: '2026-11-13', startTime: '13:00', endTime: '14:00', session: 'Lunch', venue: 'Main dining hall' },
    { day: 2, date: '2026-11-13', startTime: '14:00', endTime: '16:30', session: 'Evaluations', venue: 'Panel rooms' },
    {
      day: 2,
      date: '2026-11-13',
      startTime: '16:30',
      endTime: '18:30',
      session: 'Cultural programme',
      venue: 'Open-air theatre'
    },

    {
      day: 3,
      date: '2026-11-14',
      startTime: '09:30',
      endTime: '12:30',
      session: 'Meet the scientist & Science Exhibition',
      venue: 'Main auditorium'
    },
    {
      day: 3,
      date: '2026-11-14',
      startTime: '16:30',
      endTime: '18:00',
      session: 'Prize distribution & Valedictory',
      venue: 'Main auditorium'
    }
  ];
  for (const item of scheduleData) {
    await prisma.scheduleSession.create({ data: item });
  }

  // 10. Seed Announcements Matching Slide 14 & Slide 55
  const announcementsData = [
    {
      title: 'Prize distribution at 16:30',
      message: 'Main auditorium, Day 3. All participants must attend.',
      authorId: superAdmin.id,
      audience: 'ALL',
      pinned: true,
      status: 'SCHEDULED'
    },
    {
      title: 'Lunch at 13:00',
      message: 'Main dining hall. Carry your ID card.',
      authorId: superAdmin.id,
      audience: 'ALL',
      pinned: true,
      status: 'LIVE'
    },
    {
      title: 'Assemble at Hall B by 10:45',
      message: 'Bring your project chart and model.',
      authorId: superAdmin.id,
      audience: 'STUDENTS',
      pinned: false,
      status: 'LIVE'
    },
    {
      title: 'Robotics workshop seats open',
      message: 'Register in the Events tab.',
      authorId: superAdmin.id,
      audience: 'ALL',
      pinned: false,
      status: 'LIVE'
    }
  ];
  for (const ann of announcementsData) {
    await prisma.announcement.create({ data: ann });
  }

  // 11. Seed 5 Clean Tickets Matching Slides 17, 46, 47, 48
  const ticketSamples = [
    {
      id: 'TKT-0194',
      category: 'Accommodation & facilities',
      subject: 'Room key not issued',
      description: 'Our team reached the hostel at 9:30 but the room key has not been issued yet.',
      priority: 'P2_HIGH',
      status: 'IN_PROGRESS',
      team: 'Hostel desk',
      escalated: null,
      studentId: aarav?.id
    },
    {
      id: 'TKT-0187',
      category: 'Accommodation & facilities',
      subject: 'Room key not issued - Block C',
      description: 'Our student Priya Nayak room key has not been issued at Block C.',
      priority: 'P2_HIGH',
      status: 'IN_PROGRESS',
      team: 'Hostel desk',
      escalated: null,
      studentId: null
    },
    {
      id: 'TKT-0185',
      category: 'Technical',
      subject: 'App not loading on desk tablet - open 55 min',
      description: 'Desk 3 tablet browser is stuck on loading screen and cannot register students.',
      priority: 'P1_CRITICAL',
      status: 'OPEN',
      team: 'Tech Support',
      escalated: 'Admin',
      studentId: null
    },
    {
      id: 'TKT-0193',
      category: 'Registration',
      subject: 'School ID card left at home',
      description: 'School ID card was left at home. Can registration continue with a school letter?',
      priority: 'P3_NORMAL',
      status: 'OPEN',
      team: 'Reg. desk',
      escalated: null,
      studentId: null
    },
    {
      id: 'TKT-0154',
      category: 'Login & account',
      subject: 'Unable to log in',
      description: 'Student participant unable to authenticate on mobile portal.',
      priority: 'P2_HIGH',
      status: 'RESOLVED',
      team: 'Helpdesk',
      escalated: null,
      studentId: aarav?.id
    }
  ];

  for (const t of ticketSamples) {
    const ticket = await prisma.ticket.create({
      data: {
        id: t.id,
        category: t.category,
        subject: t.subject,
        description: t.description,
        priority: t.priority,
        status: t.status,
        raisedById: superAdmin.id,
        studentId: t.studentId,
        assignedToTeam: t.team,
        assigneeId: helpdeskStaff.id,
        escalatedTo: t.escalated
      }
    });

    await prisma.ticketEvent.create({
      data: {
        ticketId: ticket.id,
        userId: superAdmin.id,
        action: 'CREATED',
        message: 'You raised this ticket'
      }
    });

    if (t.status !== 'OPEN') {
      await prisma.ticketEvent.create({
        data: {
          ticketId: ticket.id,
          userId: helpdeskStaff.id,
          action: 'ACKNOWLEDGED',
          message: `Acknowledged by helpdesk and assigned to ${t.team}.`
        }
      });
    }

    if (t.status === 'IN_PROGRESS') {
      await prisma.ticketEvent.create({
        data: {
          ticketId: ticket.id,
          userId: helpdeskStaff.id,
          action: 'RESPONSE',
          message: 'Your key is ready at the Block C office. Please collect it with your ID card.'
        }
      });
    }
  }

  // 12. Seed Minimal Audit Log Entries (Slide 68)
  const sampleAuditLogs = [
    { role: 'ADMIN', action: 'Password reset', record: 'User M. Rao', details: 'Temporary password' },
    { role: 'JUDGE', action: 'Score submitted', record: 'B-301 (NCSC-CG-0142)', details: 'Total 40 / 50' },
    { role: 'SUPER_ADMIN', action: 'Panel reassigned', record: 'C-214', details: 'Panel D -> Panel C' },
    { role: 'REG_DESK', action: 'Record corrected', record: 'NCSC-UP-0188', details: 'School name' },
    { role: 'SUPER_ADMIN', action: 'Event published', record: 'Drone design basics', details: '40 seats' },
    { role: 'HELPDESK', action: 'Ticket escalated', record: 'TKT-0185', details: 'To Admin' }
  ];
  for (const al of sampleAuditLogs) {
    await prisma.auditLog.create({
      data: {
        role: al.role,
        action: al.action,
        record: al.record,
        details: al.details,
        ipAddress: '10.0.12.44'
      }
    });
  }

  console.log('🎉 Minimal PPT-aligned seed complete!');
  console.log(`   - ${SAMPLE_STUDENTS.length} realistic sample students across key states`);
  console.log(`   - 35 States/UTs (Bihar unassigned for demo)`);
  console.log(`   - 5 Panels, 5 Events, 5 Tickets, clean Schedule & Audit Logs`);
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
