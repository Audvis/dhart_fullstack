'use client';
/* eslint-disable no-alert */

import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import Modal from '@/src/shared/ui/atoms/Modal';
import Select from '@/src/shared/ui/atoms/Select';
import Card from '@/src/shared/ui/atoms/Card';
import {
  useShipments,
  useCreateShipment,
  useDeleteShipment,
  useStockByStore,
} from '../hooks/useInventory';
import { useStores } from '../hooks/useStores';
import { useAdminStore } from '../store/adminStore';
import {
  type Shipment,
  type StoreInventory,
  type StoreStock,
  type StoreStockProduct,
} from '../types/admin';
import { type BatchShipmentItem } from '../services/inventory_service';
import { fetchAdminApi } from '../services/admin_api';

// ─── WooCommerce Product Picker ─────────────────────────────────────

interface WooProduct {
  id: number;
  name: string;
  sku: string;
  price: string;
  images: { src: string }[];
}

function ProductPicker({ onSelect }: { onSelect: (product: WooProduct) => void }) {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<WooProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    if (search.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const products = await fetchAdminApi<WooProduct[]>(
          `woocommerce/products?search=${encodeURIComponent(search)}&per_page=10`,
        );
        setResults(products);
        setShowDropdown(true);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [search]);

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        Buscar producto WooCommerce
      </label>
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Escribe para buscar y agregar..."
          className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
      {showDropdown && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 max-h-60 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
          {results.map((product) => (
            <button
              key={product.id}
              type="button"
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-100 dark:border-gray-800 last:border-0"
              onClick={() => {
                onSelect(product);
                setSearch('');
                setShowDropdown(false);
              }}
            >
              {product.images?.[0]?.src && (
                <Image
                  src={product.images[0].src}
                  alt={product.name}
                  width={40}
                  height={40}
                  unoptimized
                  className="w-10 h-10 rounded object-cover flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {product.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  SKU: {product.sku || 'N/A'} &middot; ${product.price}
                </p>
              </div>
              <span className="text-xs text-primary font-medium">+ Agregar</span>
            </button>
          ))}
        </div>
      )}
      {showDropdown && search.length >= 2 && results.length === 0 && !isSearching && (
        <div className="absolute z-50 w-full mt-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg p-3">
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            No se encontraron productos
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Shipment Row (expandable) ──────────────────────────────────────

function ShipmentRow({
  shipment,
  onDelete,
}: {
  shipment: Shipment;
  onDelete: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const items = shipment.items || [];

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-gray-400 transition-transform flex-shrink-0 ${expanded ? 'rotate-90' : ''}`}
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
        <div className="flex-1 min-w-0 grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4 items-center">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {shipment.store_name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Envio #{shipment.id}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Fecha</p>
            <p className="text-sm text-gray-900 dark:text-white">{shipment.shipment_date}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Productos</p>
            <p className="text-sm text-gray-900 dark:text-white">{shipment.item_count}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Unidades</p>
            <p className="text-sm text-gray-900 dark:text-white">{shipment.total_units}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Restantes</p>
            <p
              className={`text-sm font-medium ${shipment.total_remaining === 0 ? 'text-red-400' : shipment.total_remaining <= 5 ? 'text-yellow-500' : 'text-primary'}`}
            >
              {shipment.total_remaining}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(shipment.id);
          }}
          className="p-1.5 text-gray-400 hover:text-red-400 transition-colors flex-shrink-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
      </button>
      {expanded && shipment.notes && (
        <div className="px-5 pb-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 italic">{shipment.notes}</p>
        </div>
      )}
      {expanded && (
        <div className="border-t border-gray-200 dark:border-gray-800">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50">
                <th className="px-5 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Producto
                </th>
                <th className="px-5 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  SKU
                </th>
                <th className="px-5 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Precio
                </th>
                <th className="px-5 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Enviados
                </th>
                <th className="px-5 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Restantes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {items.map((item: StoreInventory) => (
                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/20">
                  <td className="px-5 py-2.5 text-sm text-gray-900 dark:text-white">
                    {item.product_name}
                  </td>
                  <td className="px-5 py-2.5 text-sm text-gray-500 dark:text-gray-400">
                    {item.product_sku || '-'}
                  </td>
                  <td className="px-5 py-2.5 text-sm text-gray-900 dark:text-white text-right">
                    ${item.product_price}
                  </td>
                  <td className="px-5 py-2.5 text-sm text-gray-900 dark:text-white text-right">
                    {item.quantity_sent}
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <span
                      className={`text-sm font-medium ${item.quantity_remaining === 0 ? 'text-red-400' : item.quantity_remaining <= 5 ? 'text-yellow-500' : 'text-gray-900 dark:text-white'}`}
                    >
                      {item.quantity_remaining}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Stock By Store View ────────────────────────────────────────────

function StoreStockCard({ store }: { store: StoreStock }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-gray-400 transition-transform flex-shrink-0 ${expanded ? 'rotate-90' : ''}`}
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
        <div className="flex-1 flex items-center justify-between">
          <div>
            <p className="text-base font-semibold text-gray-900 dark:text-white">
              {store.store_name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {store.products.length} productos
            </p>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total enviado</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {store.total_sent}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">En stock</p>
              <p
                className={`text-sm font-bold ${store.total_remaining === 0 ? 'text-red-400' : store.total_remaining <= 10 ? 'text-yellow-500' : 'text-primary'}`}
              >
                {store.total_remaining}
              </p>
            </div>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-200 dark:border-gray-800">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50">
                <th className="px-5 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Producto
                </th>
                <th className="px-5 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  SKU
                </th>
                <th className="px-5 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Precio
                </th>
                <th className="px-5 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Enviados
                </th>
                <th className="px-5 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  En stock
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {store.products.map((p: StoreStockProduct, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-900/20">
                  <td className="px-5 py-2.5 text-sm text-gray-900 dark:text-white">
                    {p.product_name}
                  </td>
                  <td className="px-5 py-2.5 text-sm text-gray-500 dark:text-gray-400">
                    {p.product_sku || '-'}
                  </td>
                  <td className="px-5 py-2.5 text-sm text-gray-900 dark:text-white text-right">
                    ${p.product_price}
                  </td>
                  <td className="px-5 py-2.5 text-sm text-gray-900 dark:text-white text-right">
                    {p.total_sent}
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full ${
                        p.total_remaining === 0
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : p.total_remaining <= 5
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      }`}
                    >
                      {p.total_remaining}
                    </span>
                  </td>
                </tr>
              ))}
              {store.products.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400 text-center"
                  >
                    Sin productos
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Main Screen ────────────────────────────────────────────────────

type ViewTab = 'stock' | 'shipments';

export default function InventoryScreen() {
  const { selectedStoreId, setSelectedStoreId } = useAdminStore();
  const [activeTab, setActiveTab] = useState<ViewTab>('stock');

  const { data: shipments, isLoading: loadingShipments } = useShipments(
    selectedStoreId ?? undefined,
  );
  const { data: stockByStore, isLoading: loadingStock } = useStockByStore(
    selectedStoreId ?? undefined,
  );
  const { data: stores } = useStores(true);
  const createShipment = useCreateShipment();
  const deleteShipment = useDeleteShipment();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [storeId, setStoreId] = useState(0);
  const [shipmentDate, setShipmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<(BatchShipmentItem & { _key: number })[]>([]);
  const keyRef = useRef(0);

  const storeOptions = [
    { value: '', label: 'Todas las tiendas' },
    ...(stores?.map((s) => ({ value: String(s.id), label: s.name })) || []),
  ];

  const openModal = () => {
    setStoreId(selectedStoreId || 0);
    setShipmentDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setItems([]);
    keyRef.current = 0;
    setIsModalOpen(true);
  };

  const addProductFromWoo = (product: WooProduct) => {
    const existing = items.find((i) => i.woo_product_id === product.id);
    if (existing) {
      setItems(
        items.map((i) =>
          i.woo_product_id === product.id ? { ...i, quantity_sent: i.quantity_sent + 1 } : i,
        ),
      );
      return;
    }
    keyRef.current += 1;
    setItems([
      ...items,
      {
        _key: keyRef.current,
        woo_product_id: product.id,
        product_name: product.name,
        product_sku: product.sku || '',
        product_price: parseFloat(product.price) || 0,
        quantity_sent: 1,
      },
    ]);
  };

  const addManualProduct = () => {
    keyRef.current += 1;
    setItems([
      ...items,
      {
        _key: keyRef.current,
        product_name: '',
        product_sku: '',
        product_price: 0,
        quantity_sent: 1,
      },
    ]);
  };

  const updateItem = (key: number, field: string, value: string | number) => {
    setItems(items.map((i) => (i._key === key ? { ...i, [field]: value } : i)));
  };

  const removeItem = (key: number) => {
    setItems(items.filter((i) => i._key !== key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId) {
      toast.error('Selecciona una tienda');
      return;
    }
    const validItems = items.filter((i) => i.product_name.trim() && i.quantity_sent > 0);
    if (validItems.length === 0) {
      toast.error('Agrega al menos un producto con cantidad');
      return;
    }
    try {
      await createShipment.mutateAsync({
        store_id: storeId,
        shipment_date: shipmentDate,
        notes: notes || undefined,
        items: validItems.map(({ _key, ...rest }) => rest),
      });
      toast.success(`Envio con ${validItems.length} producto(s) registrado`);
      setIsModalOpen(false);
    } catch {
      toast.error('Error al registrar envio');
    }
  };

  const handleDeleteShipment = async (id: number) => {
    if (!confirm('Eliminar este envio y todos sus productos?')) {
      return;
    }
    try {
      await deleteShipment.mutateAsync(id);
      toast.success('Envio eliminado');
    } catch {
      toast.error('Error al eliminar envio');
    }
  };

  const tabs: { key: ViewTab; label: string }[] = [
    { key: 'stock', label: 'Stock por Tienda' },
    { key: 'shipments', label: 'Envios' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventario</h1>
        <button
          onClick={openModal}
          className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors"
        >
          Nuevo Envio
        </button>
      </div>

      {/* Tabs + Filter */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-primary text-black'
                  : 'bg-white dark:bg-background-dark text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="w-64">
          <Select
            options={storeOptions}
            value={selectedStoreId ? String(selectedStoreId) : ''}
            onChange={(e) => setSelectedStoreId(e.target.value ? Number(e.target.value) : null)}
            size="sm"
          />
        </div>
      </div>

      {/* ── Stock por Tienda ── */}
      {activeTab === 'stock' &&
        (loadingStock ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
            ))}
          </div>
        ) : !stockByStore || stockByStore.length === 0 ? (
          <Card>
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
              No hay productos en tiendas
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {stockByStore.map((store) => (
              <StoreStockCard key={store.store_id} store={store} />
            ))}
          </div>
        ))}

      {/* ── Envios ── */}
      {activeTab === 'shipments' && (
        <>
          {loadingShipments ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse"
                />
              ))}
            </div>
          ) : !shipments || shipments.length === 0 ? (
            <Card>
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                No hay envios registrados
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {shipments.map((shipment) => (
                <ShipmentRow
                  key={shipment.id}
                  shipment={shipment}
                  onDelete={handleDeleteShipment}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Modal Nuevo Envio ── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Nuevo Envio a Tienda"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Tienda *"
              options={[
                { value: '', label: 'Seleccionar tienda...' },
                ...(stores?.map((s) => ({ value: String(s.id), label: s.name })) || []),
              ]}
              value={storeId ? String(storeId) : ''}
              onChange={(e) => setStoreId(Number(e.target.value) || 0)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Fecha Envio
              </label>
              <input
                type="date"
                value={shipmentDate}
                onChange={(e) => setShipmentDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
          </div>

          <ProductPicker onSelect={addProductFromWoo} />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Productos ({items.length})
              </p>
              <button
                type="button"
                onClick={addManualProduct}
                className="text-xs text-primary hover:underline"
              >
                + Agregar manual
              </button>
            </div>
            {items.length === 0 && (
              <div className="py-8 text-center rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Busca productos arriba o agrega manualmente
                </p>
              </div>
            )}
            <div className="max-h-64 overflow-y-auto space-y-2">
              {items.map((item) => (
                <div
                  key={item._key}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800"
                >
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={item.product_name}
                      onChange={(e) => updateItem(item._key, 'product_name', e.target.value)}
                      placeholder="Nombre del producto"
                      className="w-full px-2 py-1 text-sm rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:border-primary"
                    />
                    <div className="flex gap-2 mt-1">
                      <input
                        type="text"
                        value={item.product_sku}
                        onChange={(e) => updateItem(item._key, 'product_sku', e.target.value)}
                        placeholder="SKU"
                        className="w-24 px-2 py-1 text-xs rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 outline-none focus:border-primary"
                      />
                      <span className="text-xs text-gray-400 self-center">
                        ${item.product_price}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500 dark:text-gray-400">Cant:</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity_sent}
                      onChange={(e) =>
                        updateItem(item._key, 'quantity_sent', Number(e.target.value))
                      }
                      className="w-16 px-2 py-1 text-sm text-center rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item._key)}
                      className="p-1 text-red-400 hover:text-red-500 transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notas
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              disabled={createShipment.isPending || items.length === 0}
              className="px-4 py-2 bg-primary text-black text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              Enviar {items.length} producto{items.length !== 1 ? 's' : ''}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
