import type { Metadata } from 'next';
import './globals.css';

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
    images: [{ url: '/images/hero-bg.jpg', alt: 'Southeast Asian forest landscape from SCeNe project assets' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SCeNe Coalition | Nature-based solutions in Southeast Asia',
    description: 'Helping frontline organisations across Southeast Asia design and scale credible nature-based solutions for climate, nature and people.',
    images: ['/images/hero-bg.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
