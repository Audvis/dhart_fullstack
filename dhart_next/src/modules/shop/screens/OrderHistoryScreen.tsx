'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/src/modules/auth/store/authStore';
import { type WooCommerceOrder } from '@/src/types/woocommerce';
import { Spinner } from '@/src/shared/ui/atoms';
import { Breadcrumbs, EmptyState } from '@/src/shared/ui/molecules';
import { getOrdersService } from '../services/orders_services';
import OrderHistoryCard from '../components/Orders/OrderHistoryCard';

export default function OrderHistoryScreen() {
  const { user, isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<WooCommerceOrder[]>([]);
  const [isFetchingOrders, setIsFetchingOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canLoadOrders = isAuthenticated && !!user;

  useEffect(() => {
    if (!canLoadOrders || !user) {
      return;
    }

    let active = true;

    const loadOrders = async () => {
      await Promise.resolve();
      if (!active) {
        return;
      }

      setIsFetchingOrders(true);
      setError(null);

      try {
        const data = await getOrdersService(user.id);
        if (active) {
          setOrders(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Error al cargar pedidos');
        }
      } finally {
        if (active) {
          setIsFetchingOrders(false);
        }
      }
    };

    loadOrders();

    return () => {
      active = false;
    };
  }, [canLoadOrders, user]);

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4">
        <EmptyState
          icon="lock"
          title="Inicia sesión para ver tus pedidos"
          description="Necesitas una cuenta para acceder a tu historial de pedidos."
          action={{ label: 'Iniciar Sesión', href: '/auth/login' }}
        />
      </div>
    );
  }

  if (isFetchingOrders) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-16 text-center">
        <Spinner label="Cargando tus pedidos..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4">
        <EmptyState
          icon="error"
          title="Error al cargar pedidos"
          description={error}
          iconColor="text-red-500"
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Mis Pedidos' }]} />

      <h1 className="text-4xl font-black mb-8">Mis Pedidos</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon="receipt_long"
          title="No tienes pedidos aún"
          description="Cuando realices una compra, tus pedidos aparecerán aquí."
          action={{ label: 'Explorar la tienda', href: '/shop' }}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderHistoryCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
