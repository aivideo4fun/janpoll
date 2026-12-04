import ContactForAds from './ContactForAds';

type AdBannerProps = {
  adKey?: string;
  width?: number;
  height?: number;
  src?: string;
  className?: string;
};

// Legacy props are accepted for compatibility; ad network URLs and keys are never used.
export default function AdBanner({ width, height, className }: AdBannerProps) {
  return <ContactForAds width={width} height={height} className={className} />;
}
