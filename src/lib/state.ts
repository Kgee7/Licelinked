'use client';

import { atom } from 'jotai';

// Atom to hold the URL of the user's avatar image.
// It defaults to a placeholder image.
export const avatarAtom = atom<string>('https://picsum.photos/80/80');
