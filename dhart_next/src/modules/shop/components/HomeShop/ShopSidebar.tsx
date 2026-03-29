'use client';
import { useState, useEffect, useRef } from 'react';

interface ShopCategoryProps {
  categories: { id: number; name: string }[];
  categoriesFilter: number[];
  handleCategoryChange: (id: number) => void;
  handleSearchChange: (query: string) => void;
  handlePriceRangeChange: (range: [number, number]) => void;
  searchQuery: string;
  priceRange: [number, number];
  onClearFilters: () => void;
}

export default function ShopSidebar({
  categories,
  categoriesFilter,
  handleCategoryChange,
  handleSearchChange,
  handlePriceRangeChange,
  searchQuery,
  priceRange,
  onClearFilters,
}: ShopCategoryProps) {
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  // Price range slider state
  const rangeMin = 0;
  const rangeMax = 1000;
  const step = 10;
  const [minPrice, setMinPrice] = useState<number>(priceRange[0]);
  const [maxPrice, setMaxPrice] = useState<number>(priceRange[1]);
  const [searchInput, setSearchInput] = useState<string>(searchQuery);

  // Sync local state with props
  useEffect(() => {
    setMinPrice(priceRange[0]);
    setMaxPrice(priceRange[1]);
  }, [priceRange]);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  const leftPercent = ((minPrice - rangeMin) / (rangeMax - rangeMin)) * 100;
  const rightPercent = 100 - ((maxPrice - rangeMin) / (rangeMax - rangeMin)) * 100;
  const midPercent = (leftPercent + (100 - rightPercent)) / 2;

  const handleMinChange = (value: number) => {
    const clamped = Math.min(value, maxPrice - step);
    setMinPrice(clamped);
  };

  const handleMaxChange = (value: number) => {
    const clamped = Math.max(value, minPrice + step);
    setMaxPrice(clamped);
  };

  const handleSearch = () => {
    handleSearchChange(searchInput);
  };

  const handlePriceCommit = () => {
    handlePriceRangeChange([minPrice, maxPrice]);
  };

  const hasActiveFilters =
    searchQuery !== '' || categoriesFilter.length > 0 || priceRange[0] > 0 || priceRange[1] < 1000;
  return (
    <aside className="lg:col-span-1 lg:sticky lg:top-24 h-max">
      <div className="space-y-8 bg-white dark:bg-background-dark p-6 rounded-xl border border-gray-200 dark:border-gray-800">
        {/* Section Header */}
        <h2 className="text-2xl font-bold leading-tight tracking-[-0.015em]">Filtros</h2>

        {/* Search Bar */}
        <div className="flex items-stretch h-12 w-full rounded-lg overflow-hidden">
          <div className="text-gray-500 dark:text-gray-400 flex bg-gray-100 dark:bg-gray-800 items-center justify-center pl-4">
            <span className="material-symbols-outlined">search</span>
          </div>
          <input
            className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden text-gray-900 dark:text-gray-100 focus:outline-0 focus:ring-0 border-none bg-gray-100 dark:bg-gray-800 h-full placeholder:text-gray-500 dark:placeholder:text-gray-400 px-3 text-base font-normal leading-normal"
            placeholder="Buscar productos..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
          />
          <button
            type="button"
            onClick={handleSearch}
            className="px-4 bg-primary text-background-dark text-sm font-bold hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            Buscar
          </button>
        </div>

        {/* Category Filter - Multi Select */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">Categorías</h3>

          {/* Selected chips */}
          {categoriesFilter.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categoriesFilter.map((id) => {
                const cat = categories.find((c) => c.id === id);
                if (!cat) {
                  return null;
                }
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/15 text-primary"
                  >
                    {cat.name}
                    <button
                      type="button"
                      onClick={() => handleCategoryChange(id)}
                      className="hover:text-primary/70 transition-colors"
                      aria-label={`Quitar ${cat.name}`}
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          {/* Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
              className="flex w-full items-center justify-between rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:border-primary/50 transition-colors"
            >
              <span>
                {categoriesFilter.length === 0
                  ? 'Seleccionar categorías'
                  : `${categoriesFilter.length} seleccionada${categoriesFilter.length > 1 ? 's' : ''}`}
              </span>
              <svg
                className={`w-4 h-4 transition-transform ${categoryDropdownOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {categoryDropdownOpen && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg max-h-48 overflow-y-auto">
                {categories.map((category, index) => {
                  const isSelected = categoriesFilter.includes(category.id);
                  return (
                    <button
                      key={category.id ?? index}
                      type="button"
                      onClick={() => handleCategoryChange(category.id)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 ${
                        isSelected ? 'text-primary font-medium' : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          isSelected
                            ? 'border-primary bg-primary text-white'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {isSelected && (
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </span>
                      {category.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Price Filter */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">Precio</h3>
          <div className="relative h-10">
            {/* Track */}
            <div
              className="absolute left-0 right-0 h-1 rounded-full bg-gray-200 dark:bg-gray-700"
              style={{ top: '12px' }}
            />
            {/* Selected Range */}
            <div
              className="absolute h-1 rounded-full bg-primary"
              style={{ left: `${leftPercent}%`, right: `${rightPercent}%`, top: '12px' }}
            />
            {/* Left handle */}
            <div
              className="absolute h-4 w-4 rounded-full border-2 border-primary bg-white dark:bg-gray-800"
              style={{ left: `calc(${leftPercent}% - 8px)`, top: '10px', pointerEvents: 'none' }}
            />
            {/* Right handle */}
            <div
              className="absolute h-4 w-4 rounded-full border-2 border-primary bg-white dark:bg-gray-800"
              style={{
                left: `calc(${100 - rightPercent}% - 8px)`,
                top: '10px',
                pointerEvents: 'none',
              }}
            />

            {/* Min slider - left half up to midpoint */}
            <input
              type="range"
              min={rangeMin}
              max={rangeMax}
              step={step}
              value={minPrice}
              onChange={(e) => handleMinChange(Number(e.target.value))}
              onMouseUp={handlePriceCommit}
              onTouchEnd={handlePriceCommit}
              className="absolute w-full h-10 opacity-0 cursor-pointer"
              style={{
                top: 0,
                zIndex: 4,
                clipPath: `polygon(0% 0%, ${midPercent}% 0%, ${midPercent}% 100%, 0% 100%)`,
              }}
              aria-label="Precio mínimo"
            />
            {/* Max slider - right half from midpoint */}
            <input
              type="range"
              min={rangeMin}
              max={rangeMax}
              step={step}
              value={maxPrice}
              onChange={(e) => handleMaxChange(Number(e.target.value))}
              onMouseUp={handlePriceCommit}
              onTouchEnd={handlePriceCommit}
              className="absolute w-full h-10 opacity-0 cursor-pointer"
              style={{
                top: 0,
                zIndex: 4,
                clipPath: `polygon(${midPercent}% 0%, 100% 0%, 100% 100%, ${midPercent}% 100%)`,
              }}
              aria-label="Precio máximo"
            />
          </div>
          <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mt-2">
            <span>${minPrice}</span>
            <span>${maxPrice}</span>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              onClearFilters();
              setSearchInput('');
              setMinPrice(0);
              setMaxPrice(1000);
            }}
            className="w-full text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </aside>
  );
}
