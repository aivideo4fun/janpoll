import Link from 'next/link';
import Image from 'next/image';
import { NATIONAL_COPY, nationalHref, type NationalLanguage } from '@/lib/national-copy';
import './national-hero.css';

export default function NationalHero({language}:{language:NationalLanguage}) {
  const t=NATIONAL_COPY[language];
  return (
    <section lang={language} className="jp-national-hero" aria-labelledby="national-hero-title">
      <figure className="jp-national-map">
        <div className="jp-national-map-art">
          {/* Unmodified outline from Wikimedia Commons; the existing JanPoll logo is a separate overlay. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jp-national-outline" src="https://upload.wikimedia.org/wikipedia/commons/b/b4/India_outline.svg" width={667} height={777} alt={language==='hi'?'भारत की रूपरेखा':'Outline of India'} referrerPolicy="no-referrer" />
          <Image src="/logo.png" alt="JanPoll" width={112} height={112} className="jp-national-map-logo" />
        </div>
        <figcaption className="jp-national-map-credit">
          <a href="https://commons.wikimedia.org/wiki/File:India_outline.svg" rel="noreferrer">Map: Thryduulf, Theo10011 &amp; Amog</a>
          {' · '}<a href="https://creativecommons.org/licenses/by-sa/3.0/" rel="noreferrer">CC BY-SA 3.0</a>
        </figcaption>
      </figure>
      <div className="jp-national-content">
        <h1 id="national-hero-title" className="jp-national-heading" lang="en">{t.heading}</h1>
        <p className="jp-national-subtitle">{t.subheading}</p>
        <div className="jp-national-actions">
          <Link href={nationalHref('/national-polls',language)} className="jp-national-button jp-national-primary">{t.browse}</Link>
          <Link href={nationalHref('/create/national',language)} className="jp-national-button jp-national-secondary">{t.create}</Link>
        </div>
      </div>
    </section>
  );
}
