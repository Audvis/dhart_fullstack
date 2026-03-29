import Link from 'next/link';
import HomeNovedades from '@/src/modules/home/components/HomeNovedades';
import HomeBlogSection from '@/src/modules/home/components/HomeBlogSection';

export default function Home() {
  return (
    <div className="relative w-full flex-col group/design-root overflow-x-hidden">
      {/* Header global en layout */}

      {/* HeroSection */}
      <div className="@container">
        <div className="@[480px]:p-4">
          <div
            className="relative flex min-h-[70vh] md:min-h-[560px] flex-col gap-6 bg-cover bg-center bg-no-repeat @[480px]:gap-8 @[480px]:rounded-lg items-center justify-end text-center p-8 pb-16"
            style={{
              backgroundImage:
                'linear-gradient(rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.5) 50%, rgba(17, 17, 17, 0.95) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuCw2zHQ-pii5A_Za7XlDwGOO0e_XOqNKFCx5zuU1YuTCj6DBtFYizaLckz6shQuc_GoTHC52_PpZpCXaWkYgnbfWfJn1yVoJyetJessLxOWU1XdWe7QKmmkG7rR4XwODaZV82KerikeTruT4Lz8k3xAafyPDkBT4yAYyOjMYKvrX49iFA6uaBGgcljZml408XXXtcrJFWTlUa4hXtf7_cZVQ0Mrbo_MvVy_RwvlZDNdAfFgRCijGyGOEkriIdUiU69pMlFH1ymW83A")',
            }}
          >
            {/* Animated glow accent */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/20 rounded-full blur-[120px] animate-hero-glow pointer-events-none" />

            <div className="relative flex flex-col gap-4 max-w-2xl">
              <h1 className="text-white text-4xl font-black leading-tight tracking-[-0.033em] @[480px]:text-6xl @[480px]:font-black @[480px]:leading-tight @[480px]:tracking-[-0.033em] drop-shadow-[0_0_20px_rgba(0,255,106,0.15)]">
                Tecnología con Alma. Evolución Consciente.
              </h1>
              <h2 className="text-gray-200 text-lg font-normal leading-normal @[480px]:text-xl @[480px]:font-normal @[480px]:leading-normal">
                Exploramos la intersección entre espiritualidad y tecnología para elevar la
                experiencia humana.
              </h2>
            </div>
            <Link
              href="/shop"
              className="relative flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 @[480px]:h-14 @[480px]:px-8 bg-primary text-background-dark text-base font-bold leading-normal tracking-[0.015em] @[480px]:text-lg @[480px]:font-bold @[480px]:leading-normal @[480px]:tracking-[0.015em] hover:scale-105 hover:shadow-glow-lg active:scale-[0.98] transition-all duration-200"
            >
              <span className="truncate">EXPLORAR AHORA</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-20 sm:space-y-28">
        <HomeNovedades />

        {/* Section divider */}
        <div className="flex items-center justify-center gap-3">
          <div className="h-px w-16 bg-gradient-to-r from-transparent to-primary/30" />
          <div className="size-1.5 rounded-full bg-primary/40" />
          <div className="h-px w-16 bg-gradient-to-l from-transparent to-primary/30" />
        </div>

        <HomeBlogSection />
      </main>

      {/* Footer */}
      <footer className="relative bg-background-dark">
        {/* Gradient top border */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 text-white">
                <div className="size-6 text-primary">
                  <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_6_543_footer)">
                      <path
                        d="M42.1739 20.1739L27.8261 5.82609C29.1366 7.13663 28.3989 10.1876 26.2002 13.7654C24.8538 15.9564 22.9595 18.3449 20.6522 20.6522C18.3449 22.9595 15.9564 24.8538 13.7654 26.2002C10.1876 28.3989 7.13663 29.1366 5.82609 27.8261L20.1739 42.1739C21.4845 43.4845 24.5355 42.7467 28.1133 40.548C30.3042 39.2016 32.6927 37.3073 35 35C37.3073 32.6927 39.2016 30.3042 40.548 28.1133C42.7467 24.5355 43.4845 21.4845 42.1739 20.1739Z"
                        fill="currentColor"
                      ></path>
                      <path
                        clipRule="evenodd"
                        d="M7.24189 26.4066C7.31369 26.4411 7.64204 26.5637 8.52504 26.3738C9.59462 26.1438 11.0343 25.5311 12.7183 24.4963C14.7583 23.2426 17.0256 21.4503 19.238 19.238C21.4503 17.0256 23.2426 14.7583 24.4963 12.7183C25.5311 11.0343 26.1438 9.59463 26.3738 8.52504C26.5637 7.64204 26.4411 7.31369 26.4066 7.24189C26.345 7.21246 26.143 7.14535 25.6664 7.1918C24.9745 7.25925 23.9954 7.5498 22.7699 8.14278C20.3369 9.32007 17.3369 11.4915 14.4142 14.4142C11.4915 17.3369 9.32007 20.3369 8.14278 22.7699C7.5498 23.9954 7.25925 24.9745 7.1918 25.6664C7.14534 26.143 7.21246 26.345 7.24189 26.4066ZM29.9001 10.7285C29.4519 12.0322 28.7617 13.4172 27.9042 14.8126C26.465 17.1544 24.4686 19.6641 22.0664 22.0664C19.6641 24.4686 17.1544 26.465 14.8126 27.9042C13.4172 28.7617 12.0322 29.4519 10.7285 29.9001L21.5754 40.747C21.6001 40.7606 21.8995 40.931 22.8729 40.7217C23.9424 40.4916 25.3821 39.879 27.0661 38.8441C29.1062 37.5904 31.3734 35.7982 33.5858 33.5858C35.7982 31.3734 37.5904 29.1062 38.8441 27.0661C39.879 25.3821 40.4916 23.9425 40.7216 22.8729C40.931 21.8995 40.7606 21.6001 40.747 21.5754L29.9001 10.7285ZM29.2403 4.41187L43.5881 18.7597C44.9757 20.1473 44.9743 22.1235 44.6322 23.7139C44.2714 25.3919 43.4158 27.2666 42.252 29.1604C40.8128 31.5022 38.8165 34.012 36.4142 36.4142C34.012 38.8165 31.5022 40.8128 29.1604 42.252C27.2666 43.4158 25.3919 44.2714 23.7139 44.6322C22.1235 44.9743 20.1473 44.9757 18.7597 43.5881L4.41187 29.2403C3.29027 28.1187 3.08209 26.5973 3.21067 25.2783C3.34099 23.9415 3.8369 22.4852 4.54214 21.0277C5.96129 18.0948 8.43335 14.7382 11.5858 11.5858C14.7382 8.43335 18.0948 5.9613 21.0277 4.54214C22.4852 3.8369 23.9415 3.34099 25.2783 3.21067C26.5973 3.08209 28.1187 3.29028 29.2403 4.41187Z"
                        fill="currentColor"
                        fillRule="evenodd"
                      ></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_6_543_footer">
                        <rect fill="white" height="48" width="48"></rect>
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <h2 className="text-white text-lg font-bold">Dhart 11:11</h2>
              </div>
              <p className="text-gray-400 mt-4 text-sm leading-relaxed">
                Donde lo sagrado se encuentra con lo digital.
              </p>

              {/* Social icons */}
              <div className="flex items-center gap-4 mt-6">
                <a
                  href="#"
                  className="text-gray-400 hover:text-primary transition-colors"
                  aria-label="Instagram"
                >
                  <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-primary transition-colors"
                  aria-label="Pinterest"
                >
                  <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-primary transition-colors"
                  aria-label="Facebook"
                >
                  <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-xs text-white font-semibold tracking-wider uppercase">
                Navegación
              </h3>
              <ul className="mt-4 space-y-2">
                <li>
                  <Link
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="/shop"
                  >
                    Tienda
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="/blog"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Sobre Nosotros
                  </a>
                </li>
                <li>
                  <Link
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="/contact"
                  >
                    Contacto
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs text-white font-semibold tracking-wider uppercase">Legal</h3>
              <ul className="mt-4 space-y-2">
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Términos y Condiciones
                  </a>
                </li>
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Política de Privacidad
                  </a>
                </li>
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Política de Cookies
                  </a>
                </li>
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Envíos y Devoluciones
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs text-white font-semibold tracking-wider uppercase">
                Síguenos
              </h3>
              <ul className="mt-4 space-y-2">
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Pinterest
                  </a>
                </li>
                <li>
                  <a
                    className="text-gray-400 hover:text-primary transition-colors text-sm"
                    href="#"
                  >
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-white/10 text-center text-gray-500 text-sm">
            <p>&copy; 2025 Dhart 11:11. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
