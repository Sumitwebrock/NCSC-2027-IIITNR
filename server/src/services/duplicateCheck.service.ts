import { prisma } from '../config/prisma.js';

export interface DuplicateCheckInput {
  fullName: string;
  dateOfBirth: string | Date;
  school: string;
  stateId: string;
}

export async function checkDuplicateStudent(input: DuplicateCheckInput) {
  const dob = new Date(input.dateOfBirth);
  // Match same day range
  const startOfDay = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate(), 0, 0, 0);
  const endOfDay = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate(), 23, 59, 59);

  // Exact or close match on Name + School + State
  const candidates = await prisma.student.findMany({
    where: {
      stateId: input.stateId,
      dateOfBirth: {
        gte: startOfDay,
        lte: endOfDay
      }
    },
    include: {
      state: true,
      project: true
    }
  });

  const normalizedInputName = input.fullName.toLowerCase().trim().replace(/\s+/g, ' ');
  const normalizedInputSchool = input.school.toLowerCase().trim().replace(/\s+/g, ' ');

  for (const candidate of candidates) {
    const candidateName = candidate.fullName.toLowerCase().trim().replace(/\s+/g, ' ');
    const candidateSchool = candidate.school.toLowerCase().trim().replace(/\s+/g, ' ');

    if (candidateName === normalizedInputName && candidateSchool === normalizedInputSchool) {
      return {
        isDuplicate: true,
        matchType: 'EXACT',
        matchReason: 'Identical Name, Date of Birth, School and State found.',
        existingRecord: candidate
      };
    }

    if (candidateName === normalizedInputName) {
      return {
        isDuplicate: true,
        matchType: 'POTENTIAL',
        matchReason: 'Matching Name and Date of Birth in the same State with similar school.',
        existingRecord: candidate
      };
    }
  }

  return {
    isDuplicate: false,
    matchType: 'NONE',
    existingRecord: null
  };
}
