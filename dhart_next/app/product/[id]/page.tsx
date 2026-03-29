'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  getProductByIdService,
  getProductsServices,
} from '@/src/modules/shop/services/products_services';
import { sanitizeHTML, sanitizeShortDescription } from '@/src/lib/security/sanitize';
import { Button, Badge } from '@/src/shared/ui/atoms';
import { Breadcrumbs, EmptyState } from '@/src/shared/ui/molecules';
import ProductDetailLoader from '@/src/modules/shop/components/ProductDetailLoader';

interface ProductDetailPageProps {
  params: {
    id: string;
  };
}

export default function ProductoDetalle({ params }: ProductDetailPageProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  // Fetch product data from WooCommerce API
  const {
    data: product,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['product', params.id],
    queryFn: () => getProductByIdService(params.id),
  });

  // Fetch related products from the same category
  const { data: relatedProducts } = useQuery({
    queryKey: ['relatedProducts', product?.categories?.[0]?.id, params.id],
    queryFn: () =>
      getProductsServices({
        category: product!.categories[0].id,
        per_page: 5,
      }),
    enabled: !!product?.categories?.[0]?.id,
    select: (products) => products.filter((p) => p.id !== product!.id).slice(0, 4),
  });

  // Loading state
  if (isLoading) {
    return <ProductDetailLoader />;
  }

  // Error state
  if (error) {
    return (
      <div className="relative flex min-h-screen w-full flex-col">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <EmptyState
              icon="error"
              title="Error al cargar el producto"
              description={
                error instanceof Error ? error.message : 'Ha ocurrido un error desconocido'
              }
              iconColor="text-red-500"
              action={{ label: 'Volver a la tienda', href: '/shop' }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="relative flex min-h-screen w-full flex-col">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <EmptyState
              icon="search_off"
              title="Producto no encontrado"
              description="El producto que buscas no existe o ha sido eliminado"
              action={{ label: 'Volver a la tienda', href: '/shop' }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Get product images or use a placeholder
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : [{ id: 0, src: 'https://via.placeholder.com/600', name: product.name, alt: product.name }];

  // Calculate discount percentage
  const discountPercentage =
    product.on_sale && product.regular_price && product.sale_price
      ? Math.round(
          ((parseFloat(product.regular_price) - parseFloat(product.sale_price)) /
            parseFloat(product.regular_price)) *
            100,
        )
      : 0;

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      {/* Header global en layout */}
      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Tienda', href: '/shop' },
            { label: product.name },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
              <Image
                src={productImages[selectedImage].src}
                alt={productImages[selectedImage].alt || product.name}
                width={800}
                height={800}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnail Images */}
            {productImages.length > 1 && (
              <div className="grid grid-cols-3 gap-4">
                {productImages.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImage === index
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt || `Vista ${index + 1}`}
                      width={240}
                      height={240}
                      unoptimized
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Title and Price */}
            <div>
              <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-gray-100 mb-2">
                {product.name}
              </h1>
              <div className="flex items-center gap-4">
                <p className="text-3xl font-bold text-primary">${product.price}</p>
                {product.on_sale && product.regular_price && (
                  <>
                    <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                      ${product.regular_price}
                    </span>
                    {discountPercentage > 0 && (
                      <Badge variant="primary">-{discountPercentage}%</Badge>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {product.stock_status === 'instock' ? (
                <>
                  <span className="material-symbols-outlined text-green-500">check_circle</span>
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">
                    Disponible
                    {product.stock_quantity && ` (${product.stock_quantity} unidades)`}
                  </span>
                </>
              ) : product.stock_status === 'outofstock' ? (
                <>
                  <span className="material-symbols-outlined text-red-500">cancel</span>
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">
                    Agotado
                  </span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-orange-500">schedule</span>
                  <span className="text-sm font-medium text-orange-600 dark:text-orange-400">
                    Disponible bajo pedido
                  </span>
                </>
              )}
            </div>

            {/* Short Description */}
            {product.short_description && (
              <div
                className="text-gray-600 dark:text-gray-400 text-base leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: sanitizeShortDescription(product.short_description),
                }}
              />
            )}

            {/* Quantity Selector */}
            <div>
              <label className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-3 block">
                Cantidad
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary flex items-center justify-center font-bold transition-colors"
                >
                  −
                </button>
                <span className="w-16 text-center text-xl font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:border-primary dark:hover:border-primary flex items-center justify-center font-bold transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="space-y-3">
              <Button size="lg" fullWidth>
                <span className="material-symbols-outlined">add_shopping_cart</span>
                Agregar al carrito
              </Button>
              <Button variant="ghost" size="lg" fullWidth className="border-2 border-primary">
                <span className="material-symbols-outlined">favorite_border</span>
                Agregar a favoritos
              </Button>
            </div>

            {/* Product Features */}
            <div className="border-t border-gray-200 dark:border-gray-800 pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">
                  local_shipping
                </span>
                <div>
                  <p className="font-bold text-sm">Envío gratis</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    En compras mayores a $50
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">autorenew</span>
                <div>
                  <p className="font-bold text-sm">Devoluciones gratis</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    30 días para devolver tu producto
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">verified</span>
                <div>
                  <p className="font-bold text-sm">Garantía de calidad</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    100% algodón orgánico certificado
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        {product.description && (
          <div className="mt-16">
            <div className="border-b border-gray-200 dark:border-gray-800">
              <div className="flex gap-8">
                <button className="pb-4 border-b-2 border-primary text-primary font-bold">
                  Descripción
                </button>
              </div>
            </div>
            <div className="py-8 prose dark:prose-invert max-w-none">
              <h3 className="text-2xl font-bold mb-4">Sobre este producto</h3>
              <div
                className="text-gray-600 dark:text-gray-400 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: sanitizeHTML(product.description) }}
              />
            </div>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-3xl font-black mb-8">También te puede gustar</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relProduct) => (
                <Link
                  key={relProduct.id}
                  href={`/product/${relProduct.id}`}
                  className="group cursor-pointer"
                >
                  <div className="aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 mb-4">
                    <Image
                      src={relProduct.images?.[0]?.src || 'https://via.placeholder.com/600'}
                      alt={relProduct.images?.[0]?.alt || relProduct.name}
                      width={600}
                      height={600}
                      unoptimized
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-bold text-base mb-2 group-hover:text-primary transition-colors">
                    {relProduct.name}
                  </h3>
                  <p className="text-primary font-bold">${relProduct.price}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
