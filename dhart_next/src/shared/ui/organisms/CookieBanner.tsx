'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/src/shared/ui/atoms';

const STORAGE_KEY = 'dhart-cookies-accepted';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, '1');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6">
      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 dark:border-white/10 bg-white/90 dark:bg-black/90 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row items-center gap-4 shadow-lg">
        <p className="text-sm text-gray-600 dark:text-gray-300 text-center sm:text-left">
          Usamos cookies propias y de terceros para analítica y mejorar tu
          experiencia. Al continuar navegando, aceptas su uso.
        </p>
        <Button onClick={accept} size="sm" className="shrink-0">
          Entendido
        </Button>
      </div>
    </div>
  );
}
