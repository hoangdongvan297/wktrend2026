import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { defaultMetadata, generateOrganizationSchema, generateWebSiteSchema } from "@/lib/metadata";
import StructuredData from "@/components/StructuredData";
import AdSenseScript from "@/components/AdSenseScript";

const fallbackGoogleAnalyticsId = process.env.NEXT_PUBLIC_GA_ID || 'G-JRHZLFN2JF';
const fallbackGoogleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 'Rk7vB35wXREm2jgF3pX_lM1LxFumDNccWxQPYlQMzjk';
const fallbackBingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || 'E8EA8D9CD0E9BC85025C961D83F9243D';

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = defaultMetadata;

import { getMenu, getSetting, getSettingsGroup } from "@/lib/cms";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerMenu = await getMenu('header', [
    { href: '/', icon: 'Flame', label: 'Trending', color: 'text-red-500' },
    { href: '/billionaires', icon: 'DollarSign', label: 'Rich List', color: 'text-amber-500' },
    { href: '/velocity', icon: 'TrendingUp', label: 'Velocity', color: 'text-purple-500' },
    { href: '/youtube-music', icon: 'Play', label: 'YT Music', color: 'text-red-600' },
    { href: '/apple-music', icon: 'Music2', label: 'Apple Music', color: 'text-pink-500' },
    { href: '/tiktok', icon: 'Music2', label: 'TikTok', color: 'text-cyan-500' },
    { href: '/spotify', icon: 'Music2', label: 'Spotify', color: 'text-green-500' },
    { href: '/blog', icon: 'FileText', label: 'News', color: 'text-blue-400' },
  ]);

  const siteTitle = await getSetting('site_title', 'WKTrend');
  const siteTagline = await getSetting('site_tagline', 'Viral Trends Analytics');

  const footerItems = await getMenu('footer', []);

  const footerMenus = footerItems.length > 0
    ? [{ name: 'Quick Links', items: footerItems }]
    : [
      {
        name: 'Footer Platform', items: [
          { label: 'YouTube Trending', href: '/' },
          { label: 'Velocity Charts', href: '/velocity' },
          { label: 'Blog & News', href: '/blog' },
          { label: 'Viral Reports', href: '#' },
        ]
      },
    ];

  const socialSettings = await getSettingsGroup('social');

  // SEO & Scripts
  const gaId = await getSetting('google_analytics_id', fallbackGoogleAnalyticsId) || fallbackGoogleAnalyticsId;
  const verificationCode = await getSetting('google_site_verification', fallbackGoogleVerification) || fallbackGoogleVerification;
  const bingVerificationCode = await getSetting('bing_site_verification', fallbackBingVerification) || fallbackBingVerification;
  const customHeadScripts = await getSetting('custom_head_scripts', '');
  const adsensePublisherId = await getSetting('adsense_publisher_id', '');

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="preconnect" href="https://yt3.ggpht.com" />
        <link rel="preconnect" href="https://p16-sign-va.tiktokcdn.com" />

        {/* Google Site Verification */}
        {verificationCode && (
          <meta name="google-site-verification" content={verificationCode} />
        )}

        {/* Bing Site Verification */}
        {bingVerificationCode && (
          <meta name="msvalidate.01" content={bingVerificationCode} />
        )}

        {/* Google Analytics */}
        {gaId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}');
                `,
              }}
            />
          </>
        )}
        <AdSenseScript publisherId={adsensePublisherId} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {/* Custom Site Scripts (Injected here to avoid head hydration errors) */}
        {customHeadScripts && (
          <div style={{ display: 'none' }} dangerouslySetInnerHTML={{ __html: customHeadScripts }} />
        )}
        <StructuredData data={generateOrganizationSchema()} />
        <StructuredData data={generateWebSiteSchema()} />
        <Header menuItems={headerMenu} title={siteTitle} tagline={siteTagline} />
        <main>{children}</main>
        <Footer menus={footerMenus} socials={socialSettings} title={siteTitle} tagline={siteTagline} />
        <ScrollToTop />
      </body>
    </html>
  );
}
