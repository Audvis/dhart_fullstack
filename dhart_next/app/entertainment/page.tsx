'use client';

import Link from 'next/link';
import { useAuthStore } from '@/src/modules/auth/store/authStore';

const options = [
  {
    title: 'Juegos',
    description: 'Pon a prueba tu mente con juegos interactivos y gana recompensas.',
    href: '/games',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 00.657-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z"
        />
      </svg>
    ),
  },
  {
    title: 'Lecturas',
    description: 'Descubre lecturas personalizadas con inteligencia artificial.',
    href: '/readings',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
        />
      </svg>
    ),
  },
];

export default function EntertainmentPage() {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-black leading-tight tracking-[-0.033em] text-gray-900 dark:text-white">
          Entretenimiento
        </h1>
        <div className="section-accent-bar" />
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
          Explora experiencias interactivas que combinan diversión y consciencia.
        </p>
      </div>

      {!isAuthenticated && (
        <div className="mb-10 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-5 text-center">
          <p className="text-yellow-200 text-sm sm:text-base">
            Necesitas{' '}
            <Link href="/auth" className="text-primary font-bold hover:underline">
              iniciar sesión
            </Link>{' '}
            para acceder a los juegos y lecturas.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {options.map((option) => {
          const content = (
            <div
              key={option.title}
              className={`group relative flex flex-col items-center gap-4 rounded-2xl border p-8 sm:p-10 text-center transition-all duration-200 ${
                isAuthenticated
                  ? 'border-gray-200 dark:border-gray-800 hover:border-primary/50 hover:shadow-glow cursor-pointer'
                  : 'border-gray-200/50 dark:border-gray-800/50 opacity-60 cursor-not-allowed'
              }`}
            >
              <div
                className={`flex items-center justify-center w-16 h-16 rounded-2xl transition-colors ${
                  isAuthenticated
                    ? 'bg-primary/10 text-primary group-hover:bg-primary/20'
                    : 'bg-gray-200 dark:bg-gray-800 text-gray-400'
                }`}
              >
                {option.icon}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{option.title}</h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {option.description}
              </p>
              {isAuthenticated && (
                <span className="mt-2 inline-flex items-center gap-1 text-primary font-medium text-sm">
                  Explorar
                  <svg
                    className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </span>
              )}
            </div>
          );

          if (isAuthenticated) {
            return (
              <Link key={option.title} href={option.href}>
                {content}
              </Link>
            );
          }

          return content;
        })}
      </div>
    </div>
  );
}
