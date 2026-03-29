'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const BackgroundAnimation = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isDark = !mounted || resolvedTheme === 'dark';

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
      <div
        className={`absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-subtle-gradient blur-3xl bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] ${
          isDark
            ? 'opacity-40 from-primary/30 via-background-dark to-background-dark'
            : 'opacity-20 from-primary/20 via-background-light to-background-light'
        }`}
      />
    </div>
  );
};

export default BackgroundAnimation;
