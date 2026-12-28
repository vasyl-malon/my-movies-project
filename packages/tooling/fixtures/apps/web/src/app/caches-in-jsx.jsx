import { unstable_cache } from 'next/cache';

export default function Page() {
  return <p>{typeof unstable_cache}</p>;
}
