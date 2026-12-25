import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '../components/layout/footer';

export const metadata: Metadata = {
  title: 'My Movies',
  description: 'A private library of the movies and series you have watched or want to watch.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Footer />
      </body>
    </html>
  );
}
