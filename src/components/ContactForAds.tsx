type ContactForAdsProps = {
  className?: string;
  width?: number;
  height?: number;
  language?: 'hi' | 'en';
  placement?: string;
};

/** First-party advertising enquiry only. No third-party scripts, iframe or tracking. */
export default function ContactForAds({
  className,
  width = 728,
  height = 90,
  language = 'hi',
  placement,
}: ContactForAdsProps) {
  return (
    <div className={className} data-ad-placement={placement}>
      <a
        href="/advertise"
        aria-label={language === 'hi' ? 'विज्ञापन के लिए संपर्क करें' : 'Contact for Ads'}
        className="mx-auto flex w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-center text-slate-600 no-underline hover:border-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600 print:hidden"
        style={{ maxWidth: width, minHeight: Math.max(64, height) }}
      >
        <span className="text-sm font-semibold text-slate-800">Contact for Ads</span>
        <span className="text-xs">{language === 'hi' ? 'विज्ञापन के लिए संपर्क करें' : 'Advertising enquiries'}</span>
      </a>
    </div>
  );
}
