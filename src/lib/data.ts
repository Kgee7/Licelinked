import type { Company } from '@/lib/types';
import { addDays, subDays } from 'date-fns';

const today = new Date();

export const mockCompanies: Company[] = [
  {
    id: '1',
    name: 'Innovate Solutions Ltd.',
    subscriptionStatus: 'Active',
    licenses: [
      { id: 'L1', type: 'Commercial', startDate: subDays(today, 180), expirationDate: addDays(today, 185), status: 'Active' },
      { id: 'L2', type: 'Fire Department', startDate: subDays(today, 300), expirationDate: addDays(today, 65), status: 'Expiring Soon' },
      { id: 'L3', type: 'Import', startDate: subDays(today, 400), expirationDate: subDays(today, 35), status: 'Expired' },
    ],
    workers: [
      { id: 'W1', name: 'Alice Johnson', civilId: '123456789012', passportNumber: 'A12345678', driversLicenseNumber: 'D12345', passportExpiration: addDays(today, 300), residencyExpiration: addDays(today, 80) },
      { id: 'W2', name: 'Bob Williams', civilId: '234567890123', passportNumber: 'B23456789', driversLicenseNumber: 'E67890', passportExpiration: addDays(today, 25), residencyExpiration: addDays(today, 400) },
    ],
  },
  {
    id: '2',
    name: 'Global Trade Co.',
    subscriptionStatus: 'Active',
    licenses: [
      { id: 'L4', type: 'Import', startDate: subDays(today, 500), expirationDate: addDays(today, 200), status: 'Active' },
      { id: 'L5', type: 'Real Estate', startDate: subDays(today, 100), expirationDate: addDays(today, 265), status: 'Active' },
    ],
    workers: [
      { id: 'W3', name: 'Charlie Brown', civilId: '345678901234', passportNumber: 'C34567890', driversLicenseNumber: 'F11121', passportExpiration: addDays(today, 15), residencyExpiration: addDays(today, 10) },
    ],
  },
  {
    id: '3',
    name: 'Desert Agriculture Inc.',
    subscriptionStatus: 'Inactive',
    licenses: [
      { id: 'L6', type: 'Farm', startDate: subDays(today, 700), expirationDate: addDays(today, 25), status: 'Expiring Soon' },
      { id: 'L7', type: 'Camel Breeding', startDate: subDays(today, 650), expirationDate: addDays(today, 15), status: 'Expiring Soon' },
      { id: 'L8', type: 'Sheep Breeding', startDate: subDays(today, 650), expirationDate: addDays(today, 15), status: 'Expiring Soon' },
    ],
    workers: [
      { id: 'W4', name: 'Diana Miller', civilId: '456789012345', passportNumber: 'D45678901', driversLicenseNumber: 'G31415', passportExpiration: addDays(today, 500), residencyExpiration: addDays(today, 500) },
      { id: 'W5', name: 'Eve Davis', civilId: '567890123456', passportNumber: 'E56789012', driversLicenseNumber: 'H16180', passportExpiration: subDays(today, 20), residencyExpiration: subDays(today, 5) },
    ],
  },
];
