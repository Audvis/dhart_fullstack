// WooCommerce Product Types
export interface WooCommerceImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

export interface WooCommerceCategory {
  id: number;
  name: string;
  slug: string;
}

export interface WooCommerceProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: 'simple' | 'grouped' | 'external' | 'variable';
  status: 'draft' | 'pending' | 'private' | 'publish';
  featured: boolean;
  catalog_visibility: 'visible' | 'catalog' | 'search' | 'hidden';
  description: string;
  short_description: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  stock_status: 'instock' | 'outofstock' | 'onbackorder';
  stock_quantity: number | null;
  categories: WooCommerceCategory[];
  images: WooCommerceImage[];
  attributes: Array<{
    id: number;
    name: string;
    options: string[];
  }>;
  variations: number[];
}

export interface WooCommerceCategoryFull extends WooCommerceCategory {
  parent: number;
  description: string;
  display: 'default' | 'products' | 'subcategories' | 'both';
  image: WooCommerceImage | null;
  count: number;
}

// Frontend Types (simplified for UI)
export interface ShopProduct {
  id: string;
  name: string;
  price: string;
  regularPrice?: string;
  salePrice?: string;
  onSale: boolean;
  imageUrl: string;
  imageAlt: string;
  categoriesIds: number[];
  stockStatus: 'instock' | 'outofstock' | 'onbackorder';
  slug: string;
}

export interface ShopCategory {
  id: number;
  name: string;
  slug: string;
  count?: number;
}

// API Query Parameters
export interface ProductsQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  category?: number;
  min_price?: number;
  max_price?: number;
  orderby?: 'date' | 'id' | 'title' | 'price';
  order?: 'asc' | 'desc';
  on_sale?: boolean;
  featured?: boolean;
  status?: 'publish' | 'draft';
}

export interface CategoriesQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  parent?: number;
  orderby?: 'id' | 'name' | 'slug' | 'count';
  order?: 'asc' | 'desc';
}

// WooCommerce Order Types
export interface WooCommerceAddress {
  first_name: string;
  last_name: string;
  company?: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email?: string;
  phone?: string;
}

export interface WooCommerceOrderLineItem {
  id?: number;
  product_id: number;
  name?: string;
  quantity: number;
  subtotal?: string;
  total?: string;
  price?: number;
  sku?: string;
  image?: { id: number; src: string };
}

export interface WooCommerceOrderShippingLine {
  id?: number;
  method_id: string;
  method_title: string;
  total: string;
}

export type WooCommerceOrderStatus =
  | 'pending'
  | 'processing'
  | 'on-hold'
  | 'completed'
  | 'cancelled'
  | 'refunded'
  | 'failed'
  | 'trash';

export interface WooCommerceOrder {
  id: number;
  parent_id: number;
  status: WooCommerceOrderStatus;
  currency: string;
  date_created: string;
  date_modified: string;
  discount_total: string;
  shipping_total: string;
  total: string;
  total_tax: string;
  customer_id: number;
  customer_note: string;
  billing: WooCommerceAddress;
  shipping: WooCommerceAddress;
  payment_method: string;
  payment_method_title: string;
  line_items: WooCommerceOrderLineItem[];
  shipping_lines: WooCommerceOrderShippingLine[];
  number: string;
  order_key: string;
}

export interface WooCommerceCreateOrderPayload {
  payment_method: string;
  payment_method_title: string;
  set_paid: boolean;
  customer_id?: number;
  billing: WooCommerceAddress;
  shipping: Omit<WooCommerceAddress, 'email' | 'phone'>;
  line_items: Pick<WooCommerceOrderLineItem, 'product_id' | 'quantity'>[];
  shipping_lines: Pick<WooCommerceOrderShippingLine, 'method_id' | 'method_title' | 'total'>[];
  customer_note?: string;
}
