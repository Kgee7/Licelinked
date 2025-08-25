'use client';

import type { Company } from '@/lib/types';
import { atom } from 'jotai';

const initialCompanies: Company[] = [];

export const companiesAtom = atom<Company[]>(initialCompanies);
