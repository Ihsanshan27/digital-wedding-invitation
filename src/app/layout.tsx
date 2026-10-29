import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'NikahLink – Multi-Tenant Digital Wedding Invitation Platform',
  description: 'SaaS Platform Undangan Digital Multi-Tenant dengan tema eksklusif, routing slug dinamis, generator WhatsApp link, dan konfirmasi RSVP real-time.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-950 text-slate-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
