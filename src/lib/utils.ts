import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateIndonesian(dateString: string | Date): string {
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTimeOnly(dateString: string | Date): string {
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateWaLink(
  phone: string,
  guestName: string,
  groomName: string,
  brideName: string,
  invitationSlug: string,
  customMessage?: string
): string {
  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.slice(1);
  }

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://undangan.id';
  const invitationLink = `${baseUrl}/${invitationSlug}?to=${encodeURIComponent(guestName)}`;

  const defaultMsg = customMessage
    ? customMessage.replace('{guest_name}', guestName).replace('{link}', invitationLink)
    : `Halo ${guestName},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda untuk menghadiri acara pernikahan kami:\n\n👰🤵 *${groomName} & ${brideName}*\n\nInformasi lengkap dan konfirmasi kehadiran dapat dilihat melalui tautan undangan berikut:\n👇\n${invitationLink}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nTerima kasih.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(defaultMsg)}`;
}

export function generateGoogleCalendarUrl(
  title: string,
  details: string,
  location: string,
  startDateISO: string
): string {
  const start = new Date(startDateISO);
  if (isNaN(start.getTime())) return '#';

  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000); // 3 hours duration

  const formatUtc = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, '');

  const dates = `${formatUtc(start)}/${formatUtc(end)}`;

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.append('action', 'TEMPLATE');
  url.searchParams.append('text', title);
  url.searchParams.append('details', details);
  url.searchParams.append('location', location);
  url.searchParams.append('dates', dates);

  return url.toString();
}

export function exportToCSV(filename: string, rows: Record<string, any>[]) {
  if (!rows || rows.length === 0) return;

  const keys = Object.keys(rows[0]);
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [
      keys.join(','),
      ...rows.map(row =>
        keys
          .map(key => {
            const val = row[key] === null || row[key] === undefined ? '' : String(row[key]);
            return `"${val.replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
