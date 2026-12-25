import { cacheLife } from 'next/cache';

export const keep = () => cacheLife('days');
