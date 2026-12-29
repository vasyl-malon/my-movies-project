import { unstable_cache } from 'next/cache';
export const load = unstable_cache(async () => 1);
