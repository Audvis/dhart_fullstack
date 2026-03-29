'use client';
/* eslint-disable no-alert */

import { useState } from 'react';
import { toast } from 'sonner';
import DataTable from '@/src/shared/ui/atoms/DataTable';
import Modal from '@/src/shared/ui/atoms/Modal';
import Select from '@/src/shared/ui/atoms/Select';
import { useExpenses, useCreateExpense, useDeleteExpense } from '../hooks/useExpenses';
import { useStores } from '../hooks/useStores';
import { useAdminStore } from '../store/adminStore';
import { type Expense } from '../types/admin';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
}

const EXPENSE_CATEGORIES = [
  { value: 'materiales', label: 'Materiales' },
  { value: 'envio', label: 'Envio' },
  { value: 'alquiler', label: 'Alquiler' },
  { value: 'servicios', label: 'Servicios' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'personal', label: 'Personal' },
  { value: 'otros', label: 'Otros' },
];

export default function ExpensesScreen() {
  const { dateRange } = useAdminStore();
  const { data: expenses, isLoading } = useExpenses({
    date_from: dateRange.from,
    date_to: dateRange.to,
  });
  const { data: stores } = useStores(true);
  const createExpense = useCreateExpense();
  const deleteExpense = useDeleteExpense();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    category: 'materiales',
    description: '',
    amount: 0,
    expense_date: new Date().toISOString().split('T')[0],
    store_id: undefined as number | undefined,
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createExpense.mutateAsync(formData);
      toast.success('Gasto registrado');
      setIsModalOpen(false);
    } catch {
      toast.error('Error al registrar gasto');
    }
  };

  const handleDelete = async (expense: Expense) => {
    if (!confirm('Eliminar este gasto?')) {
      return;
    }
    try {
      await deleteExpense.mutateAsync(expense.id);
      toast.success('Gasto eliminado');
    } catch {
      toast.error('Error al eliminar');
    }
  };

  const columns = [
    { key: 'expense_date', header: 'Fecha', sortable: true },
    { key: 'category', header: 'Categoria' },
    { key: 'description', header: 'Descripcion' },
    { key: 'amount', header: 'Monto', render: (e: Expense) => formatCurrency(e.amount) },
    { key: 'store_name', header: 'Tienda', render: (e: Expense) => e.store_name || '-' },
    {
      key: 'actions',
      header: '',
      render: (expense: Expense) => (
        <button
          onClick={(ev) => {
            ev.stopPropagation();
            handleDelete(expense);
          }}
          className="text-sm text-red-400 hover:underline"
        >
          Eliminar
        </button>
      ),
    },
  ];

  const total = expenses?.reduce((sum, e) => sum + e.amount, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gastos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total: {formatCurrency(total)}
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
        >
          Nuevo Gasto
        </button>
      </div>

      <DataTable
        columns={columns}
        data={expenses || []}
        isLoading={isLoading}
        emptyMessage="No hay gastos registrados"
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Gasto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Categoria *"
            options={EXPENSE_CATEGORIES}
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                value={formData.expense_date}
                onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })}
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
              Notas
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none resize-none"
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
              disabled={createExpense.isPending}
              className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              Registrar Gasto
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
