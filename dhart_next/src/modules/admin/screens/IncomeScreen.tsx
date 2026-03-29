'use client';
/* eslint-disable no-alert */

import { useState } from 'react';
import { toast } from 'sonner';
import DataTable from '@/src/shared/ui/atoms/DataTable';
import Modal from '@/src/shared/ui/atoms/Modal';
import Select from '@/src/shared/ui/atoms/Select';
import { useIncomes, useCreateIncome, useDeleteIncome } from '../hooks/useIncome';
import { useStores } from '../hooks/useStores';
import { useAdminStore } from '../store/adminStore';
import { type Income } from '../types/admin';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
}

const INCOME_SOURCES = [
  { value: 'venta_online', label: 'Venta Online' },
  { value: 'venta_tienda', label: 'Venta Tienda' },
  { value: 'servicio', label: 'Servicio' },
  { value: 'devolucion', label: 'Devolucion' },
  { value: 'otro', label: 'Otro' },
];

export default function IncomeScreen() {
  const { dateRange } = useAdminStore();
  const { data: incomes, isLoading } = useIncomes({
    date_from: dateRange.from,
    date_to: dateRange.to,
  });
  const { data: stores } = useStores(true);
  const createIncome = useCreateIncome();
  const deleteIncome = useDeleteIncome();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    source: 'venta_online',
    description: '',
    amount: 0,
    income_date: new Date().toISOString().split('T')[0],
    store_id: undefined as number | undefined,
    reference_id: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createIncome.mutateAsync(formData);
      toast.success('Ingreso registrado');
      setIsModalOpen(false);
    } catch {
      toast.error('Error al registrar ingreso');
    }
  };

  const handleDelete = async (income: Income) => {
    if (!confirm('Eliminar este ingreso?')) {
      return;
    }
    try {
      await deleteIncome.mutateAsync(income.id);
      toast.success('Ingreso eliminado');
    } catch {
      toast.error('Error al eliminar');
    }
  };

  const columns = [
    { key: 'income_date', header: 'Fecha', sortable: true },
    { key: 'source', header: 'Fuente' },
    { key: 'description', header: 'Descripcion' },
    { key: 'amount', header: 'Monto', render: (i: Income) => formatCurrency(i.amount) },
    { key: 'store_name', header: 'Tienda', render: (i: Income) => i.store_name || '-' },
    {
      key: 'actions',
      header: '',
      render: (income: Income) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(income);
          }}
          className="text-sm text-red-400 hover:underline"
        >
          Eliminar
        </button>
      ),
    },
  ];

  const total = incomes?.reduce((sum, i) => sum + i.amount, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Ingresos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total: {formatCurrency(total)}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
        >
          Nuevo Ingreso
        </button>
      </div>

      <DataTable
        columns={columns}
        data={incomes || []}
        isLoading={isLoading}
        emptyMessage="No hay ingresos registrados"
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Ingreso">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Fuente *"
            options={INCOME_SOURCES}
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Descripcion *
            </label>
            <input
              type="text"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Monto *
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Fecha
              </label>
              <input
                type="date"
                value={formData.income_date}
                onChange={(e) => setFormData({ ...formData, income_date: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
          </div>
          <Select
            label="Tienda (opcional)"
            options={[
              { value: '', label: 'Sin tienda' },
              ...(stores?.map((s) => ({ value: String(s.id), label: s.name })) || []),
            ]}
            value={formData.store_id ? String(formData.store_id) : ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                store_id: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Referencia
            </label>
            <input
              type="text"
              value={formData.reference_id}
              onChange={(e) => setFormData({ ...formData, reference_id: e.target.value })}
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
              disabled={createIncome.isPending}
              className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              Registrar Ingreso
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
