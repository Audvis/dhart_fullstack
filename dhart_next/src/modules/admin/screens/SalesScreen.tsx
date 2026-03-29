'use client';
/* eslint-disable no-alert */

import { useState } from 'react';
import { toast } from 'sonner';
import DataTable from '@/src/shared/ui/atoms/DataTable';
import Modal from '@/src/shared/ui/atoms/Modal';
import Select from '@/src/shared/ui/atoms/Select';
import { useSales, useCreateSale, useDeleteSale } from '../hooks/useSales';
import { useStores } from '../hooks/useStores';
import { useInventory } from '../hooks/useInventory';
import { useAdminStore } from '../store/adminStore';
import { type StoreSale } from '../types/admin';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function SalesScreen() {
  const { selectedStoreId, setSelectedStoreId, dateRange } = useAdminStore();
  const { data: sales, isLoading } = useSales({
    store_id: selectedStoreId ?? undefined,
    date_from: dateRange.from,
    date_to: dateRange.to,
  });
  const { data: stores } = useStores(true);
  const { data: inventory } = useInventory(selectedStoreId ?? undefined, true);
  const createSale = useCreateSale();
  const deleteSale = useDeleteSale();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    store_id: 0,
    inventory_id: 0,
    product_name: '',
    quantity: 1,
    unit_price: 0,
    total_price: 0,
    payment_method: 'cash',
    customer_name: '',
    sale_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const storeOptions = [
    { value: '', label: 'Todas las tiendas' },
    ...(stores?.map((s) => ({ value: String(s.id), label: s.name })) || []),
  ];
  const paymentOptions = [
    { value: 'cash', label: 'Efectivo' },
    { value: 'card', label: 'Tarjeta' },
    { value: 'transfer', label: 'Transferencia' },
    { value: 'nequi', label: 'Nequi' },
    { value: 'daviplata', label: 'Daviplata' },
  ];

  const handleInventorySelect = (inventoryId: string) => {
    const inv = inventory?.find((i) => i.id === Number(inventoryId));
    if (inv) {
      setFormData({
        ...formData,
        inventory_id: inv.id,
        product_name: inv.product_name,
        unit_price: inv.product_price,
        total_price: inv.product_price * formData.quantity,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.store_id) {
      toast.error('Selecciona una tienda');
      return;
    }
    if (!formData.product_name.trim()) {
      toast.error('El nombre del producto es requerido');
      return;
    }
    const payload = {
      store_id: formData.store_id,
      product_name: formData.product_name,
      quantity: formData.quantity,
      unit_price: formData.unit_price,
      total_price: formData.unit_price * formData.quantity,
      payment_method: formData.payment_method,
      customer_name: formData.customer_name || undefined,
      sale_date: formData.sale_date,
      notes: formData.notes || undefined,
      ...(formData.inventory_id ? { inventory_id: formData.inventory_id } : {}),
    };
    try {
      await createSale.mutateAsync(payload);
      toast.success('Venta registrada');
      setIsModalOpen(false);
    } catch {
      toast.error('Error al registrar venta');
    }
  };

  const handleDelete = async (sale: StoreSale) => {
    if (!confirm('Eliminar esta venta?')) {
      return;
    }
    try {
      await deleteSale.mutateAsync(sale.id);
      toast.success('Venta eliminada');
    } catch {
      toast.error('Error al eliminar');
    }
  };

  const columns = [
    { key: 'sale_date', header: 'Fecha', sortable: true },
    { key: 'product_name', header: 'Producto' },
    { key: 'store_name', header: 'Tienda' },
    { key: 'quantity', header: 'Cant.' },
    {
      key: 'total_price',
      header: 'Total',
      render: (s: StoreSale) => formatCurrency(s.total_price),
    },
    { key: 'payment_method', header: 'Pago' },
    {
      key: 'actions',
      header: '',
      render: (sale: StoreSale) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(sale);
          }}
          className="text-sm text-red-400 hover:underline"
        >
          Eliminar
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Ventas</h1>
        <button
          onClick={() => {
            setFormData({ ...formData, store_id: selectedStoreId || 0 });
            setIsModalOpen(true);
          }}
          className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
        >
          Nueva Venta
        </button>
      </div>

      <div className="w-64">
        <Select
          options={storeOptions}
          value={selectedStoreId ? String(selectedStoreId) : ''}
          onChange={(e) => setSelectedStoreId(e.target.value ? Number(e.target.value) : null)}
          size="sm"
        />
      </div>

      <DataTable
        columns={columns}
        data={sales || []}
        isLoading={isLoading}
        emptyMessage="No hay ventas registradas"
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Nueva Venta"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Tienda *"
            options={[
              { value: '', label: 'Seleccionar tienda...' },
              ...(stores?.map((s) => ({ value: String(s.id), label: s.name })) || []),
            ]}
            value={formData.store_id ? String(formData.store_id) : ''}
            onChange={(e) => setFormData({ ...formData, store_id: Number(e.target.value) || 0 })}
          />
          {inventory && inventory.length > 0 && (
            <Select
              label="Seleccionar del inventario"
              options={[
                { value: '', label: 'Seleccionar producto...' },
                ...inventory.map((i) => ({
                  value: String(i.id),
                  label: `${i.product_name} (${i.quantity_remaining} disp.)`,
                })),
              ]}
              onChange={(e) => handleInventorySelect(e.target.value)}
            />
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Producto *
            </label>
            <input
              type="text"
              required
              value={formData.product_name}
              onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Cantidad
              </label>
              <input
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    quantity: Number(e.target.value),
                    total_price: Number(e.target.value) * formData.unit_price,
                  })
                }
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Precio Unitario
              </label>
              <input
                type="number"
                min="0"
                value={formData.unit_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    unit_price: Number(e.target.value),
                    total_price: formData.quantity * Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Total
              </label>
              <input
                type="number"
                readOnly
                value={formData.unit_price * formData.quantity}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Metodo de Pago"
              options={paymentOptions}
              value={formData.payment_method}
              onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Cliente
              </label>
              <input
                type="text"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fecha
            </label>
            <input
              type="date"
              value={formData.sale_date}
              onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createSale.isPending}
              className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              Registrar Venta
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
