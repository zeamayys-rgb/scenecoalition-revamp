import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import PageView from './PageView';
import ScrollReveal from './ScrollReveal';
import SmoothScroll from './SmoothScroll';

// Code font for typeset content. Body (Poppins) and headings (Acumin Pro Condensed) load in globals.css.
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://scenecoalition.org'),
  title: {
    default: 'SCeNe Coalition | Nature-based solutions in Southeast Asia',
    template: '%s',
  },
  description: 'Helping frontline organisations across Southeast Asia design and scale credible nature-based solutions for climate, nature and people.',
  openGraph: {
    title: 'SCeNe Coalition | Nature-based solutions in Southeast Asia',
    description: 'Helping frontline organisations across Southeast Asia design and scale credible nature-based solutions for climate, nature and people.',
    images: [{ url: '/images/asean.png', alt: 'ASEAN regional map from SCeNe project assets' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SCeNe Coalition | Nature-based solutions in Southeast Asia',
    description: 'Helping frontline organisations across Southeast Asia design and scale credible nature-based solutions for climate, nature and people.',
    images: ['/images/asean.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jetbrainsMono.variable}>
      <head>
        <noscript>
          <style>{`.section-heading>*,.gap-intro>*,.facts article,.finance-gap,.offer-list>a,.story-copy>*,.photo-slot,.supporters-copy>*,.supporter-logos li,.fork>div>*,.fork-links a{opacity:1!important;translate:none!important;scale:1!important}`}</style>
        </noscript>
      </head>
      <body>{children}<SmoothScroll /><ScrollReveal /><PageView />
        {/* Dev only: Option + click any element to copy its CSS selector */}
        {process.env.NODE_ENV === 'development' && <Script src="/dev-copy-selector.js" />}
      </body>
    </html>
  );
}
