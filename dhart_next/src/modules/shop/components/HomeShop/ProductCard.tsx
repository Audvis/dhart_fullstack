'use client';
import Image from 'next/image';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCartStore } from '../../store/cartStore';

interface ProductCardProps {
  id: string;
  name: string;
  price: string;
  imageUrl: string;
  imageAlt: string;
}

export default function ProductCard({ id, name, price, imageUrl, imageAlt }: ProductCardProps) {
  const { addItem } = useCartStore();
  const [isAdding, setIsAdding] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleAdd = () => {
    // Activar animación
    setIsAdding(true);

    const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
    addItem({ id, name, price: Number.isFinite(parsedPrice) ? parsedPrice : 0, imageUrl });

    // Mostrar toast de confirmación
    toast.success('Producto agregado', {
      description: `${name} se ha agregado al carrito`,
      duration: 2000,
    });

    // Desactivar animación después de 600ms
    setTimeout(() => setIsAdding(false), 600);

    // Opcional: abrir carrito al añadir
    // openCart();
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark shadow-card dark:shadow-card-dark hover:shadow-card-hover dark:hover:shadow-card-dark-hover hover:-translate-y-1 hover:border-primary/30 transition-all duration-300">
      <a
        href={`/product/${id}`}
        className="aspect-square overflow-hidden relative block bg-gray-100 dark:bg-gray-800"
      >
        {!imgError ? (
          <Image
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            alt={imageAlt}
            src={imageUrl}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-gray-400 text-5xl">image</span>
          </div>
        )}
      </a>
      <div className="flex flex-1 flex-col p-4">
        <a href={`/product/${id}`} className="hover:text-primary transition-colors">
          <h3 className="text-lg font-bold line-clamp-2">{name}</h3>
        </a>
        <div className="mt-auto pt-3">
          <p className="text-xl font-bold text-gray-900 dark:text-white">{`$${price}`}</p>
          <button
            onClick={handleAdd}
            disabled={isAdding}
            className={`mt-2 w-full flex items-center justify-center rounded-lg h-11 px-4 text-base font-bold bg-primary text-black transition-all duration-200 hover:scale-[1.02] hover:shadow-glow-sm active:scale-[0.98] ${
              isAdding ? 'scale-95 animate-pulse' : ''
            } disabled:opacity-90`}
          >
            <span
              className={`material-symbols-outlined mr-2 transition-transform ${isAdding ? 'scale-125' : ''}`}
            >
              {isAdding ? 'shopping_cart' : 'add_shopping_cart'}
            </span>
            {isAdding ? '¡Agregado!' : 'Añadir al carrito'}
          </button>
        </div>
      </div>
    </div>
  );
}
