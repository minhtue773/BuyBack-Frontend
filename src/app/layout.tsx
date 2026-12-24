import { Noto_Serif, Inter } from 'next/font/google';
import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import NextTopLoader from 'nextjs-toploader';
import { Toaster } from '@/components/ui/toast';
import type { Viewport } from 'next';


export const metadata: Metadata = {
  title: 'MTBUYBACK',
  applicationName: 'MTBUYBACK',
  description: 'MTBUYBACK PWA Application',
  manifest: '/manifest.json',

  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MTBUYBACK',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

const fontSans = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-sans',
});

const fontHeading = Noto_Serif({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-heading',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontHeading.variable} dark suppressHydrationWarning h-full antialiased`}
    >
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <Providers>
          <NextTopLoader
            color="#bf000f"
            initialPosition={0.08}
            crawlSpeed={200}
            height={8}
            crawl={true}
            showSpinner={false}
            easing="ease"
            speed={200}
            shadow="0 0 10px #3b82f6,0 0 5px #3b82f6"
          />
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
