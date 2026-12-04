'use client';

import { usePathname } from 'next/navigation';
import ContactForAds from '@/components/ContactForAds';

export default function Adsterra728({
  placement,
  language = 'hi',
}: {
  placement: 'home' | 'footer' | 'poll';
  language?: 'hi' | 'en';
}) {
  const pathname = usePathname();
  if (/^\/(admin|profile|my-polls|poll-created|create|api)(\/|$)/.test(pathname || '')) return null;

  return (
    <aside className="my-5 w-full min-w-0 print:hidden" aria-label={language === 'en' ? 'Advertising enquiries' : 'विज्ञापन के लिए संपर्क'}>
      <ContactForAds placement={placement} language={language} />
    </aside>
  );
}
