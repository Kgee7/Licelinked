'use client';

import type { Company, License, Worker } from '@/lib/types';
import { addDays, subDays } from 'date-fns';
import { atom } from 'jotai';

const today = new Date();

const initialCompanies: Company[] = [
  {
    id: '1',
    name: 'Innovate Solutions Ltd.',
    subscriptionStatus: 'Active',
    licenses: [
      { id: 'L1', type: 'Commercial', startDate: subDays(today, 180), expirationDate: addDays(today, 185), status: 'Active' },
      { id: 'L2', type: 'Fire Department', startDate: subDays(today, 30), expirationDate: addDays(today, 60), status: 'Expiring Soon' },
    ],
    workers: [
      { id: 'W1', name: 'John Smith', civilId: '123456789012', passportNumber: 'A12345678', driversLicenseNumber: 'D12345', passportExpiration: addDays(today, 365), residencyExpiration: addDays(today, 180) },
      { id: 'W2', name: 'Maria Garcia', civilId: '210987654321', passportNumber: 'B87654321', driversLicenseNumber: 'D67890', passportExpiration: addDays(today, 730), residencyExpiration: addDays(today, 90) },
    ],
  },
  {
    id: '2',
    name: 'GreenScape Innovations',
    subscriptionStatus: 'Active',
    licenses: [
      { id: 'L3', type: 'Farm', startDate: subDays(today, 90), expirationDate: addDays(today, 275), status: 'Active' },
      { id: 'L4', type: 'Import', startDate: subDays(today, 5), expirationDate: addDays(today, 25), status: 'Expiring Soon' },
    ],
    workers: [
      { id: 'W3', name: 'Chen Wei', civilId: '345678901234', passportNumber: 'C23456789', driversLicenseNumber: 'D24680', passportExpiration: addDays(today, 400), residencyExpiration: addDays(today, 20) },
    ],
  },
  {
    id: '3',
    name: 'FutureTech Corp',
    subscriptionStatus: 'Inactive',
    licenses: [
      { id: 'L5', type: 'Real Estate', startDate: subDays(today, 700), expirationDate: subDays(today, 35), status: 'Expired' },
    ],
    workers: [
      { id: 'W4', name: 'Fatima Al-Jaber', civilId: '456789012345', passportNumber: 'D34567890', driversLicenseNumber: 'D13579', passportExpiration: subDays(today, 10), residencyExpiration: addDays(today, 500) },
      { id: 'W5', name: 'David Miller', civilId: '567890123456', passportNumber: 'E45678901', driversLicenseNumber: 'D97531', passportExpiration: addDays(today, 1000), residencyExpiration: addDays(today, 800) },
    ],
  },
];


export const companiesAtom = atom<Company[]>(initialCompanies);
