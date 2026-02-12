import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import HomeClientContent from '@/components/HomeClientContent';

export async function generateMetadata(): Promise<Metadata> {
  const title = await getSetting('seo_home_title', 'TrendzWorld - Global Trending Analytics & Viral Videos');
  const description = await getSetting('seo_home_desc', 'Discover what is trending worldwide. Real-time analytics for YouTube, TikTok, Spotify, and more. Track viral videos and rising stars.');

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    }
  };
}

import { generateWebSiteSchema } from '@/lib/metadata';
import StructuredData from '@/components/StructuredData';

export default function HomePage() {
  return (
    <>
      <StructuredData data={generateWebSiteSchema()} />
      <HomeClientContent />
    </>
  );
}
