import ContactForAds from './ContactForAds';

type NativeBannerProps = {
  adKey?: string;
  className?: string;
};

export default function NativeBanner({
  className = 'my-6 flex justify-center overflow-hidden w-full',
}: NativeBannerProps) {
  return <ContactForAds className={className} />;
}
