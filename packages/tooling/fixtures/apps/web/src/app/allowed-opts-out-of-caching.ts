import { io, unstable_noStore } from 'next/cache';

export async function load() {
  unstable_noStore();
  await io();
}
