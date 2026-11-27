import type { Doctor } from '@/config/types';

/** Doctors at the (fictional) Tapza Clinic, Jubilee Hills, Hyderabad. */
export const doctors: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Ananya Reddy',
    specialty: 'General Physician',
    photoUrl: 'https://i.pravatar.cc/240?img=47',
    feeInr: 400,
    languages: ['Telugu', 'Hindi', 'English'],
  },
  {
    id: 'doc-2',
    name: 'Dr. Rajesh Varma',
    specialty: 'Pediatrician',
    photoUrl: 'https://i.pravatar.cc/240?img=12',
    feeInr: 550,
    languages: ['Telugu', 'English'],
  },
  {
    id: 'doc-3',
    name: 'Dr. Sunita Rao',
    specialty: 'Dermatologist',
    photoUrl: 'https://i.pravatar.cc/240?img=45',
    feeInr: 600,
    languages: ['Hindi', 'English'],
  },
  {
    id: 'doc-4',
    name: 'Dr. Imran Khan',
    specialty: 'Cardiologist',
    photoUrl: 'https://i.pravatar.cc/240?img=33',
    feeInr: 800,
    languages: ['Hindi', 'Telugu', 'English', 'Urdu'],
  },
];
