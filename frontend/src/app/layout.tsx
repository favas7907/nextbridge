import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NextBridge – Inclusive Learning Platform',
  description: 'Tech-driven equitable learning for all students',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-sky-50 min-h-screen`}>
        {children}
      </body>
    </html>
  );
}