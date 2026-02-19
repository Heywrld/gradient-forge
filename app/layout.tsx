import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { QueryClientProviderWrapper } from '@/components/QueryClientProviderWrapper';
import './globals.css';

export const metadata: Metadata = {
  title: 'gradientforge — ai gradients for your brand',
  description: 'turn your brand colors into production-ready gradients in seconds.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <QueryClientProviderWrapper>{children}</QueryClientProviderWrapper>
        </body>
      </html>
    </ClerkProvider>
  );
}
