import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeProvider';
import { SearchProvider } from '@/context/SearchProvider';
import { DecisionProvider } from '@/context/DecisionProvider';
import { KeyboardShortcuts } from '@/components/KeyboardShortcuts';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Calibrate — Decision & Calibration Journal',
  description: 'Track predictions, measure calibration, and improve judgment over time.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  manifest: '/manifest.json',
  themeColor: '#0ea5e9',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
      <body className="font-sans bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50 min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SearchProvider>
            <DecisionProvider>
              {children}
              <KeyboardShortcuts />
            </DecisionProvider>
          </SearchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}