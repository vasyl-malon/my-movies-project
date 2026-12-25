import { refresh, revalidatePath } from 'next/cache';

export function update() {
  revalidatePath('/');
  refresh();
}
