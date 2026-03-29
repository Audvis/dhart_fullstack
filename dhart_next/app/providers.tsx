'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ThemeProvider, useTheme } from 'next-themes';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Toaster } from 'sonner';
import CookieBanner from '@/src/shared/ui/organisms/CookieBanner';
import { useAuthStore } from '@/src/modules/auth/store/authStore';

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

/**
 * Inicializa la sesion de autenticacion al montar la app.
 * Si isAuthenticated es true pero no hay token en memoria (recarga de pagina),
 * intenta un refresh silencioso usando el httpOnly cookie.
 */
function AuthInitializer() {
  const initialize = useAuthStore((s) => s.initialize);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      initialize();
    }
  }, [initialize]);

  return null;
}

export default function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  const isDev = process.env.NODE_ENV !== 'production';
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <QueryClientProvider client={client}>
        <AuthInitializer />
        <ThemedToaster />
        {children}
        <CookieBanner />
        {isDev && <ReactQueryDevtools initialIsOpen={true} />}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
