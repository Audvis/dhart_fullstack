'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { WooCommerceProduct } from '@/src/types/woocommerce';
import { getProductsServices } from '@/src/modules/shop/services/products_services';
import ProductCard from '@/src/modules/shop/components/HomeShop/ProductCard';

export default function HomeNovedades() {
  const [products, setProducts] = useState<WooCommerceProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProductsServices({ per_page: 4, orderby: 'date', order: 'desc' })
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section>
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold leading-tight tracking-[-0.015em]">
            Nuevas Creaciones
          </h2>
          <div className="section-accent-bar" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-gray-200 dark:bg-gray-800 rounded-xl" />
              <div className="mt-4 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section>
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold leading-tight tracking-[-0.015em]">
          Novedades
        </h2>
        <div className="section-accent-bar" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            id={String(product.id)}
            name={product.name}
            price={product.price}
            imageUrl={product.images[0]?.src || ''}
            imageAlt={product.images[0]?.alt || product.name}
          />
        ))}
      </div>
      <div className="text-center mt-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-primary font-bold hover:underline text-lg"
        >
          Explorar la tienda consciente
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      </div>
    </section>
  );
}
