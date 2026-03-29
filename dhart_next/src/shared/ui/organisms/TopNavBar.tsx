'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import CartIcon from '@/src/modules/shop/components/Cart/CartIcon';
import { useAuthStore } from '@/src/modules/auth/store/authStore';
import UserMenu from '@/src/modules/auth/components/UserMenu';
import ThemeToggle from '@/src/shared/ui/atoms/ThemeToggle';

export default function TopNavBar() {
  const pathname = usePathname();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    let active = pathname === href || pathname.startsWith(href + '/');
    if (
      !active &&
      href === '/shop' &&
      (pathname.startsWith('/product') || pathname.startsWith('/cart'))
    ) {
      active = true;
    }
    if (
      !active &&
      href === '/entertainment' &&
      (pathname.startsWith('/games') || pathname.startsWith('/readings'))
    ) {
      active = true;
    }
    return active;
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 flex items-center justify-center border-b border-gray-200 dark:border-gray-800/80 bg-white/80 dark:bg-background-dark/80 backdrop-blur-sm">
      <div className="flex flex-row flex-nowrap items-center justify-between px-4 sm:px-6 lg:px-8 w-full max-w-7xl py-3">
        {/* Logo */}
        <div className="flex items-center gap-2 sm:gap-3 text-gray-900 dark:text-gray-100">
          <div className="size-5 sm:size-6 text-primary flex-shrink-0">
            <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <g clipPath="url(#clip0_6_543)">
                <path d="M42.1739 20.1739L27.8261 5.82609C29.1366 7.13663 28.3989 10.1876 26.2002 13.7654C24.8538 15.9564 22.9595 18.3449 20.6522 20.6522C18.3449 22.9595 15.9564 24.8538 13.7654 26.2002C10.1876 28.3989 7.13663 29.1366 5.82609 27.8261L20.1739 42.1739C21.4845 43.4845 24.5355 42.7467 28.1133 40.548C30.3042 39.2016 32.6927 37.3073 35 35C37.3073 32.6927 39.2016 30.3042 40.548 28.1133C42.7467 24.5355 43.4845 21.4845 42.1739 20.1739Z"></path>
                <path
                  clipRule="evenodd"
                  d="M7.24189 26.4066C7.31369 26.4411 7.64204 26.5637 8.52504 26.3738C9.59462 26.1438 11.0343 25.5311 12.7183 24.4963C14.7583 23.2426 17.0256 21.4503 19.238 19.238C21.4503 17.0256 23.2426 14.7583 24.4963 12.7183C25.5311 11.0343 26.1438 9.59463 26.3738 8.52504C26.5637 7.64204 26.4411 7.31369 26.4066 7.24189C26.345 7.21246 26.143 7.14535 25.6664 7.1918C24.9745 7.25925 23.9954 7.5498 22.7699 8.14278C20.3369 9.32007 17.3369 11.4915 14.4142 14.4142C11.4915 17.3369 9.32007 20.3369 8.14278 22.7699C7.5498 23.9954 7.25925 24.9745 7.1918 25.6664C7.14534 26.143 7.21246 26.345 7.24189 26.4066ZM29.9001 10.7285C29.4519 12.0322 28.7617 13.4172 27.9042 14.8126C26.465 17.1544 24.4686 19.6641 22.0664 22.0664C19.6641 24.4686 17.1544 26.465 14.8126 27.9042C13.4172 28.7617 12.0322 29.4519 10.7285 29.9001L21.5754 40.747C21.6001 40.7606 21.8995 40.931 22.8729 40.7217C23.9424 40.4916 25.3821 39.879 27.0661 38.8441C29.1062 37.5904 31.3734 35.7982 33.5858 33.5858C35.7982 31.3734 37.5904 29.1062 38.8441 27.0661C39.879 25.3821 40.4916 23.9425 40.7216 22.8729C40.931 21.8995 40.7606 21.6001 40.747 21.5754L29.9001 10.7285ZM29.2403 4.41187L43.5881 18.7597C44.9757 20.1473 44.9743 22.1235 44.6322 23.7139C44.2714 25.3919 43.4158 27.2666 42.252 29.1604C40.8128 31.5022 38.8165 34.012 36.4142 36.4142C34.012 38.8165 31.5022 40.8128 29.1604 42.252C27.2666 43.4158 25.3919 44.2714 23.7139 44.6322C22.1235 44.9743 20.1473 44.9757 18.7597 43.5881L4.41187 29.2403C3.29027 28.1187 3.08209 26.5973 3.21067 25.2783C3.34099 23.9415 3.8369 22.4852 4.54214 21.0277C5.96129 18.0948 8.43335 14.7382 11.5858 11.5858C14.7382 8.43335 18.0948 5.9613 21.0277 4.54214C22.4852 3.8369 23.9415 3.34099 25.2783 3.21067C26.5973 3.08209 28.1187 3.29028 29.2403 4.41187Z"
                  fillRule="evenodd"
                ></path>
              </g>
              <defs>
                <clipPath id="clip0_6_543">
                  <rect fill="white" height="48" width="48"></rect>
                </clipPath>
              </defs>
            </svg>
          </div>
          <h2 className="text-base sm:text-lg font-bold leading-tight tracking-[-0.015em]">
            Dhart 11:11
          </h2>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex flex-1 justify-end flex-row flex-nowrap items-center gap-6 ml-6">
          <nav className="flex items-center gap-4">
            <Link
              className={`inline-flex items-center h-10 px-3 text-sm font-medium leading-none rounded-md transition-colors ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${isActive('/') ? 'text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} hover:bg-gray-100 dark:hover:bg-gray-800`}
              href="/"
            >
              Inicio
            </Link>
            <Link
              className={`inline-flex items-center h-10 px-3 text-sm font-medium leading-none rounded-md transition-colors ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${isActive('/shop') ? 'text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} hover:bg-gray-100 dark:hover:bg-gray-800`}
              href="/shop"
            >
              Tienda
            </Link>
            <Link
              className={`inline-flex items-center h-10 px-3 text-sm font-medium leading-none rounded-md transition-colors ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${isActive('/blog') ? 'text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} hover:bg-gray-100 dark:hover:bg-gray-800`}
              href="/blog"
            >
              Blog
            </Link>
            <Link
              className={`inline-flex items-center h-10 px-3 text-sm font-medium leading-none rounded-md transition-colors ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${isActive('/entertainment') ? 'text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} hover:bg-gray-100 dark:hover:bg-gray-800`}
              href="/entertainment"
            >
              Entretenimiento
            </Link>
            <Link
              className={`inline-flex items-center h-10 px-3 text-sm font-medium leading-none rounded-md transition-colors ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${isActive('/contact') ? 'text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} hover:bg-gray-100 dark:hover:bg-gray-800`}
              href="/contact"
            >
              Contacto
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <CartIcon
              href="/shop/cart"
              className="rounded-lg h-10 bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-800 min-w-0 px-3 transition-colors ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              iconClassName="text-gray-700 dark:text-gray-200"
            />

            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <Link
                href="/auth"
                className="inline-flex items-center justify-center h-10 w-10 rounded-md transition-colors bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 ring-1 ring-transparent hover:ring-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                aria-label="Iniciar sesión o registrarse"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu Button & Icons */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <CartIcon
            href="/shop/cart"
            className="rounded-lg h-9 bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-800 min-w-0 px-2.5 transition-colors"
            iconClassName="text-gray-700 dark:text-gray-200"
          />

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center h-9 w-9 rounded-md transition-colors bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 h-[calc(100vh-100%)] bg-white/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800/80 overflow-y-auto">
          <nav className="flex flex-col px-4 py-6 space-y-4">
            <div className="space-y-2">
              <Link
                onClick={closeMobileMenu}
                className={`flex items-center h-12 px-4 text-lg font-medium rounded-lg transition-colors ${isActive('/') ? 'text-primary bg-primary/10' : 'text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                href="/"
              >
                Inicio
              </Link>
              <Link
                onClick={closeMobileMenu}
                className={`flex items-center h-12 px-4 text-lg font-medium rounded-lg transition-colors ${isActive('/shop') ? 'text-primary bg-primary/10' : 'text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                href="/shop"
              >
                Tienda
              </Link>
              <Link
                onClick={closeMobileMenu}
                className={`flex items-center h-12 px-4 text-lg font-medium rounded-lg transition-colors ${isActive('/blog') ? 'text-primary bg-primary/10' : 'text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                href="/blog"
              >
                Blog
              </Link>
              <Link
                onClick={closeMobileMenu}
                className={`flex items-center h-12 px-4 text-lg font-medium rounded-lg transition-colors ${isActive('/entertainment') ? 'text-primary bg-primary/10' : 'text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                href="/entertainment"
              >
                Entretenimiento
              </Link>
              <Link
                onClick={closeMobileMenu}
                className={`flex items-center h-12 px-4 text-lg font-medium rounded-lg transition-colors ${isActive('/contact') ? 'text-primary bg-primary/10' : 'text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                href="/contact"
              >
                Contacto
              </Link>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
              {isAuthenticated && user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-4">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-lg font-medium text-primary">
                        {user.firstName?.[0]?.toUpperCase() || user.username[0].toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {user.firstName || user.username}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{user.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Link
                      href="/profile"
                      onClick={closeMobileMenu}
                      className="flex items-center h-10 px-4 text-base font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      Mi Perfil
                    </Link>
                    <Link
                      href="/shop/orders"
                      onClick={closeMobileMenu}
                      className="flex items-center h-10 px-4 text-base font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      Mis Pedidos
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        closeMobileMenu();
                      }}
                      className="flex w-full items-center h-10 px-4 text-base font-medium text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              ) : (
                <div className="px-4">
                  <Link
                    onClick={closeMobileMenu}
                    href="/auth"
                    className="flex items-center justify-center h-12 w-full rounded-lg bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
                  >
                    Iniciar Sesión
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
