'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCartStore } from '../../store/cartStore';

interface CartIconProps {
  href?: string;
  className?: string;
  iconClassName?: string;
}

export default function CartIcon({
  href = '/shop/cart',
  className = '',
  iconClassName = '',
}: CartIconProps) {
  const count = useCartStore((s) => s.items.reduce((t, i) => t + i.quantity, 0));
  const [isAnimating, setIsAnimating] = useState(false);
  const prevCountRef = useRef(count);

  // Detectar cambios en el contador y activar animación
  useEffect(() => {
    if (count > prevCountRef.current) {
      const frame = requestAnimationFrame(() => setIsAnimating(true));
      const timer = setTimeout(() => setIsAnimating(false), 600);
      prevCountRef.current = count;
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
      };
    }
    prevCountRef.current = count;
  }, [count]);

  return (
    <Link href={href} className={`relative flex items-center justify-center ${className}`}>
      <span
        className={`material-symbols-outlined transition-transform duration-300 ${iconClassName} ${
          isAnimating ? 'scale-110 animate-bounce' : ''
        }`}
      >
        shopping_cart
      </span>
      {count > 0 && (
        <span
          className={`absolute -top-1 -right-1 bg-primary text-black text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
            isAnimating ? 'scale-125 animate-pulse' : ''
          }`}
        >
          {count}
        </span>
      )}
    </Link>
  );
}
