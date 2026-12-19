'use server';

import { auth } from '@clerk/nextjs/server';
import { updateTag } from 'next/cache';
import { OVERVIEW_TAG } from './data';

/** Clears the cached overview after a write made from the browser (the kanban board). */
export async function refreshOverview() {
  await auth.protect();
  updateTag(OVERVIEW_TAG);
}
