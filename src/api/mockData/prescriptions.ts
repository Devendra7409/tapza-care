import type { Prescription } from '@/config/types';

/**
 * Prescriptions a patient would receive on WhatsApp after a visit, now listed
 * in-app. Timings drive the morning / afternoon / night schedule view.
 */
export const prescriptions: Prescription[] = [
  {
    id: 'rx-1001',
    issuedAt: '2026-11-24T11:30:00+05:30',
    doctorName: 'Dr. Ananya Reddy',
    clinicName: 'Tapza Clinic, Jubilee Hills',
    medicines: [
      {
        id: 'med-1',
        name: 'Paracetamol 650',
        dose: '1 tablet',
        days: 5,
        timing: ['morning', 'afternoon', 'night'],
      },
      {
        id: 'med-2',
        name: 'Azithromycin 500',
        dose: '1 tablet',
        days: 3,
        timing: ['morning'],
      },
      {
        id: 'med-3',
        name: 'Cetirizine 10',
        dose: '1 tablet',
        days: 5,
        timing: ['night'],
      },
    ],
  },
  {
    id: 'rx-1002',
    issuedAt: '2026-11-18T18:10:00+05:30',
    doctorName: 'Dr. Rajesh Varma',
    clinicName: 'Tapza Clinic, Jubilee Hills',
    medicines: [
      {
        id: 'med-4',
        name: 'Vitamin D3 60k',
        dose: '1 sachet',
        days: 7,
        timing: ['morning'],
      },
      {
        id: 'med-5',
        name: 'Iron + Folic acid',
        dose: '1 tablet',
        days: 30,
        timing: ['afternoon'],
      },
    ],
  },
  {
    id: 'rx-1003',
    issuedAt: '2026-10-30T09:45:00+05:30',
    doctorName: 'Dr. Sunita Rao',
    clinicName: 'Tapza Skin & Care, Vijayawada',
    medicines: [
      {
        id: 'med-6',
        name: 'Clindamycin gel',
        dose: 'Apply thin layer',
        days: 14,
        timing: ['night'],
      },
      {
        id: 'med-7',
        name: 'Doxycycline 100',
        dose: '1 capsule',
        days: 10,
        timing: ['morning', 'night'],
      },
    ],
  },
];
