"use client";
import { useState, useEffect } from 'react';
import { Button } from '@/src/shared/ui/atoms';

interface ShopCategoryProps {
  categories: { id: number; name: string }[];
  handleCategoryChange: (id: number) => void;
  handleSearchChange: (query: string) => void;
  handlePriceRangeChange: (range: [number, number]) => void;
  searchQuery: string;
  priceRange: [number, number];
  onApply?: () => void;
}

export default function ShopSidebar({
  categories,
  handleCategoryChange,
  handleSearchChange,
  handlePriceRangeChange,
  searchQuery,
  priceRange,
  onApply,
}: ShopCategoryProps) {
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
  const leftBoundPercent = ((maxPrice - rangeMin) / (rangeMax - rangeMin)) * 100;

  const handleMinChange = (value: number) => {
    const clamped = Math.min(value, maxPrice - step);
    setMinPrice(clamped);
  };

  const handleMaxChange = (value: number) => {
    const clamped = Math.max(value, minPrice + step);
    setMaxPrice(clamped);
  };

  const handleApplyFilters = () => {
    handlePriceRangeChange([minPrice, maxPrice]);
    handleSearchChange(searchInput);
    onApply?.();
  };
  return (
    <aside className="lg:col-span-1 lg:sticky lg:top-24 h-max">
      <div className="space-y-8 bg-white dark:bg-background-dark p-6 rounded-xl border border-gray-200 dark:border-gray-800">
        {/* Section Header */}
        <h2 className="text-2xl font-bold leading-tight tracking-[-0.015em]">Filtros</h2>

        {/* Search Bar */}
        <div>
          <label className="flex flex-col min-w-40 h-12 w-full">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full">
              <div className="text-gray-500 dark:text-gray-400 flex bg-gray-100 dark:bg-gray-800 items-center justify-center pl-4 rounded-l-lg">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-gray-900 dark:text-gray-100 focus:outline-0 focus:ring-2 focus:ring-primary/50 border-none bg-gray-100 dark:bg-gray-800 h-full placeholder:text-gray-500 dark:placeholder:text-gray-400 px-4 rounded-l-none pl-2 text-base font-normal leading-normal"
                placeholder="Buscar productos..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleApplyFilters();
                  }
                }}
              />
            </div>
          </label>
        </div>

        {/* Category Filter */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">Categorías</h3>
          <div className="space-y-3">
            {categories.map((category, index) => (
              <label key={category.id ?? index} className="flex items-center space-x-3 cursor-pointer">
                <input
                  className="form-checkbox h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-primary focus:ring-primary/50 bg-gray-100 dark:bg-gray-800"
                  type="checkbox"
                  value={category.id}
                  onChange={() => handleCategoryChange(category.id)}
                />
                <span className="text-base">{category.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Filter */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold leading-tight tracking-[-0.015em]">Precio</h3>
          <div className="relative h-10">
            {/* Track */}
            <div className="absolute left-0 right-0 h-1 rounded-full bg-gray-200 dark:bg-gray-700" style={{ top: '12px' }} />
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
              style={{ left: `calc(${100 - rightPercent}% - 8px)`, top: '10px', pointerEvents: 'none' }}
            />

            {/* Invisible sliders overlayed to control the handles with separated hit areas */}
            <input
              type="range"
              min={rangeMin}
              max={rangeMax}
              step={step}
              value={minPrice}
              onChange={(e) => handleMinChange(Number(e.target.value))}
              className="absolute h-10 opacity-0 cursor-pointer"
              style={{ left: 0, right: 0, top: 0, zIndex: 3, clipPath: `polygon(0% 0, ${leftBoundPercent}% 0, ${leftBoundPercent}% 100%, 0% 100%)` }}
              aria-label="Precio mínimo"
            />
            <input
              type="range"
              min={rangeMin}
              max={rangeMax}
              step={step}
              value={maxPrice}
              onChange={(e) => handleMaxChange(Number(e.target.value))}
              className="absolute h-10 opacity-0 cursor-pointer"
              style={{ left: 0, right: 0, top: 0, zIndex: 4, clipPath: `polygon(${leftBoundPercent}% 0, 100% 0, 100% 100%, ${leftBoundPercent}% 100%)` }}
              aria-label="Precio máximo"
            />
          </div>
          <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mt-2">
            <span>${minPrice}</span>
            <span>${maxPrice}</span>
          </div>
        </div>

        {/* Apply Button */}
        <Button onClick={handleApplyFilters} fullWidth>
          Aplicar Filtros
        </Button>
      </div>
    </aside>
  );
}