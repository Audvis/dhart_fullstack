'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ThemeProvider, useTheme } from 'next-themes';
import { ReactNode, useState } from 'react';
import { Toaster } from 'sonner';
import CookieBanner from '@/src/shared/ui/organisms/CookieBanner';

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
    />
  );
}

export default function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  const isDev = process.env.NODE_ENV !== 'production';
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <QueryClientProvider client={client}>
        <ThemedToaster />
        {children}
        <CookieBanner />
        {isDev && <ReactQueryDevtools initialIsOpen={true} />}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
