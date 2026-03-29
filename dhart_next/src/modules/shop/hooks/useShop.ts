'use client';
import { useState, useEffect, useCallback } from 'react';
import { getProductsServices } from '../services/products_services';
import { getCategoriesServices } from '../services/categories_services';

export const useShop = () => {
  // Types for products and categories used in the shop
  interface ShopProduct {
    id: string;
    name: string;
    price: string;
    imageUrl: string;
    imageAlt: string;
    categoriesIds: number[];
  }

  interface ShopCategory {
    id: number;
    name: string;
  }

  // State
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [categories, setCategories] = useState<ShopCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoriesFilter, setCategoriesFilter] = useState<number[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'price'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch products with current filters
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getProductsServices({
        search: searchQuery || undefined,
        category: categoriesFilter.length === 1 ? categoriesFilter[0] : undefined,
        min_price: priceRange[0] > 0 ? priceRange[0] : undefined,
        max_price: priceRange[1] < 1000 ? priceRange[1] : undefined,
        orderby: sortBy,
        order: sortOrder,
        per_page: 100,
      });

      const formattedProducts: ShopProduct[] = data.map((product: any) => ({
        id: String(product.id),
        name: product.name,
        price: String(product.price),
        imageUrl: Array.isArray(product.images)
          ? (product.images[0]?.src ?? '')
          : typeof product.images === 'string'
            ? product.images
            : '',
        imageAlt: product.name,
        categoriesIds: Array.isArray(product.categories)
          ? product.categories.map((category: any) => Number(category.id))
          : [],
      }));

      setProducts(formattedProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, categoriesFilter, priceRange, sortBy, sortOrder]);

  // Load categories once on mount
  useEffect(() => {
    getCategoriesServices().then((data) => {
      const formattedCategories: ShopCategory[] = data.map((category: any) => ({
        id: Number(category.id),
        name: category.name,
      }));

      setCategories(formattedCategories);
    });
  }, []);

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Filter products client-side for multiple categories
  const filteredProducts = products.filter((product) => {
    if (categoriesFilter.length === 0) {
      return true;
    }
    return categoriesFilter.some((filterId) => product.categoriesIds.includes(filterId));
  });

  // Handlers
  const handleCategoryChange = (categoryId: number) => {
    const isSelected = categoriesFilter.includes(categoryId);
    const newCategoriesFilter = isSelected
      ? categoriesFilter.filter((id) => id !== categoryId)
      : [...categoriesFilter, categoryId];
    setCategoriesFilter(newCategoriesFilter);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handlePriceRangeChange = (range: [number, number]) => {
    setPriceRange(range);
  };

  const handleSortChange = (sort: 'date' | 'title' | 'price', order: 'asc' | 'desc') => {
    setSortBy(sort);
    setSortOrder(order);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoriesFilter([]);
    setPriceRange([0, 1000]);
    setSortBy('date');
    setSortOrder('desc');
  };

  return {
    products,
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
  };
};
