"use client";
import { useState } from "react";
import { useShop } from "../hooks/useShop";
import { Breadcrumbs } from "@/src/shared/ui/molecules";
import ShopSidebar from "../components/HomeShop/ShopSidebar";
import ProductGrid from "../components/HomeShop/ProductGrid";

export default function HomeShopScreen() {
  const {
    categories,
    filteredProducts,
    isLoading,
    // Filters
    searchQuery,
    categoriesFilter,
    priceRange,
    sortBy,
    sortOrder,
    // Handlers
    handleCategoryChange,
    handleSearchChange,
    handlePriceRangeChange,
    handleSortChange,
    handleClearFilters,
  } = useShop();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Compute current sort value for the select
  const getCurrentSortValue = () => {
    if (sortBy === 'price' && sortOrder === 'asc') return 'price-low';
    if (sortBy === 'price' && sortOrder === 'desc') return 'price-high';
    if (sortBy === 'title' && sortOrder === 'asc') return 'title-asc';
    return 'newest';
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 py-8">
          {/* Sidebar - mobile: slide-in drawer, desktop: collapsible */}
          <aside
            className={`
              fixed inset-y-0 left-0 z-50 w-80 overflow-y-auto bg-white dark:bg-background-dark p-4 transition-transform duration-300 lg:static lg:z-auto lg:p-0 lg:bg-transparent lg:dark:bg-transparent lg:overflow-visible
              ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:hidden"}
            `}
          >
            {/* Close button (mobile) */}
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <h2 className="text-lg font-bold">Filtros</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="inline-flex items-center justify-center h-9 w-9 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Cerrar filtros"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ShopSidebar
              categories={categories}
              categoriesFilter={categoriesFilter}
              handleCategoryChange={handleCategoryChange}
              handleSearchChange={handleSearchChange}
              handlePriceRangeChange={handlePriceRangeChange}
              searchQuery={searchQuery}
              priceRange={priceRange}
              onClearFilters={handleClearFilters}
            />
          </aside>

          <main className="flex-1 min-w-0">
            <section className="space-y-4">
              <div className="flex flex-wrap justify-between gap-3 items-center">
                <p className="text-4xl font-black leading-tight tracking-[-0.033em]">Nuestra Tienda</p>
                {/* Toggle sidebar button */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium transition-colors border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 010 2H4a1 1 0 01-1-1zm4 8a1 1 0 011-1h8a1 1 0 010 2H8a1 1 0 01-1-1zm2 8a1 1 0 011-1h4a1 1 0 010 2h-4a1 1 0 01-1-1z" />
                  </svg>
                  <span className="hidden sm:inline">Filtros</span>
                </button>
              </div>

              <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Tienda' }]} />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-4 my-4 border-t border-b border-gray-200 dark:border-gray-800">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Mostrando 6 de 24 productos
                </p>
                <select className="form-select rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm">
                  <option>Ordenar por popularidad</option>
                  <option>Ordenar por precio: bajo a alto</option>
                  <option>Ordenar por precio: alto a bajo</option>
                  <option>Ordenar por más nuevos</option>
                </select>
              </div>
            </section>
            <ProductGrid products={filteredProducts} isLoading={isLoading} />
          </main>
        </div>
      </div>
    </div>
  );
}
