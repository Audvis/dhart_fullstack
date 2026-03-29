'use client';
/* eslint-disable no-alert */

import { useState } from 'react';
import { toast } from 'sonner';
import DataTable from '@/src/shared/ui/atoms/DataTable';
import Modal from '@/src/shared/ui/atoms/Modal';
import { useStores, useCreateStore, useUpdateStore, useDeleteStore } from '../hooks/useStores';
import { type Store } from '../types/admin';

export default function StoresScreen() {
  const { data: stores, isLoading } = useStores();
  const createStore = useCreateStore();
  const updateStore = useUpdateStore();
  const deleteStore = useDeleteStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [formData, setFormData] = useState({ name: '', address: '', city: '', phone: '' });

  const openCreate = () => {
    setEditingStore(null);
    setFormData({ name: '', address: '', city: '', phone: '' });
    setIsModalOpen(true);
  };

  const openEdit = (store: Store) => {
    setEditingStore(store);
    setFormData({
      name: store.name,
      address: store.address || '',
      city: store.city || '',
      phone: store.phone || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStore) {
        await updateStore.mutateAsync({ id: editingStore.id, data: formData });
        toast.success('Tienda actualizada');
      } else {
        await createStore.mutateAsync(formData);
        toast.success('Tienda creada');
      }
      setIsModalOpen(false);
    } catch {
      toast.error('Error al guardar tienda');
    }
  };

  const handleDelete = async (store: Store) => {
    if (!confirm(`Desactivar "${store.name}"?`)) {
      return;
    }
    try {
      await deleteStore.mutateAsync(store.id);
      toast.success('Tienda desactivada');
    } catch {
      toast.error('Error al desactivar tienda');
    }
  };

  const columns = [
    { key: 'name', header: 'Nombre', sortable: true },
    { key: 'city', header: 'Ciudad' },
    { key: 'phone', header: 'Telefono' },
    {
      key: 'is_active',
      header: 'Estado',
      render: (store: Store) => (
        <span
          className={`px-2 py-0.5 text-xs rounded-full ${store.is_active ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}
        >
          {store.is_active ? 'Activa' : 'Inactiva'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (store: Store) => (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEdit(store);
            }}
            className="text-sm text-primary hover:underline"
          >
            Editar
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(store);
            }}
            className="text-sm text-red-400 hover:underline"
          >
            Desactivar
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tiendas</h1>
        <button
          onClick={openCreate}
          className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
        >
          Nueva Tienda
        </button>
      </div>

      <DataTable
        columns={columns}
        data={stores || []}
        isLoading={isLoading}
        emptyMessage="No hay tiendas registradas"
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStore ? 'Editar Tienda' : 'Nueva Tienda'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Direccion
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Ciudad
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Telefono
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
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
              disabled={createStore.isPending || updateStore.isPending}
              className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {editingStore ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
