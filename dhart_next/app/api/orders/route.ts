import { type NextRequest, NextResponse } from 'next/server';
import {
  fetchWooCommerce,
  buildWooCommerceUrl,
  getWooCommerceAuthHeaders,
} from '@/src/lib/woocommerce';
import { type WooCommerceOrder, type WooCommerceCreateOrderPayload } from '@/src/types/woocommerce';
import { validateInteger } from '@/src/lib/security/validation';

/**
 * POST /api/orders
 * Create a new order in WooCommerce
 */
export async function POST(request: NextRequest) {
  try {
    const body: WooCommerceCreateOrderPayload = await request.json();

    // Basic validation
    if (!body.billing || !body.shipping || !body.line_items?.length) {
      return NextResponse.json(
        { error: 'Missing required fields: billing, shipping, line_items' },
        { status: 400 },
      );
    }

    if (!body.billing.email || !body.billing.first_name || !body.billing.last_name) {
      return NextResponse.json(
        { error: 'Billing must include first_name, last_name, and email' },
        { status: 400 },
      );
    }

    // Validate billing email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.billing.email)) {
      return NextResponse.json({ error: 'Invalid billing email format' }, { status: 400 });
    }

    // Solo product_id + quantity: impide que el cliente fije precios (total/subtotal)
    const lineItems = body.line_items.map((item: { product_id?: number; quantity?: number }) => ({
      product_id: item.product_id,
      quantity: item.quantity,
    }));
    const invalidItems = lineItems.some(
      (item) =>
        !item.quantity ||
        item.quantity <= 0 ||
        !Number.isInteger(item.quantity) ||
        !item.product_id ||
        item.product_id <= 0 ||
        !Number.isInteger(item.product_id),
    );
    if (invalidItems) {
      return NextResponse.json(
        { error: 'All line items must have a valid product_id and a positive integer quantity' },
        { status: 400 },
      );
    }

    // Validar shipping_lines: total debe ser un decimal no negativo
    const shippingLines = (body.shipping_lines || []).map(
      (line: { method_id?: string; method_title?: string; total?: string }) => ({
        method_id: line.method_id,
        method_title: line.method_title,
        total: line.total,
      }),
    );
    const invalidShipping = shippingLines.some(
      (line) => typeof line.total !== 'string' || !/^\d+(\.\d{1,2})?$/.test(line.total),
    );
    if (invalidShipping) {
      return NextResponse.json(
        { error: 'Shipping lines must have a non-negative decimal total' },
        { status: 400 },
      );
    }

    // Reconstruir el payload server-side: nunca reenviar el body completo.
    // set_paid se fuerza a false (el pago se confirma por webhook/gateway).
    const payload = {
      payment_method: body.payment_method,
      payment_method_title: body.payment_method_title,
      set_paid: false,
      customer_id: body.customer_id || 0,
      billing: body.billing,
      shipping: body.shipping,
      line_items: lineItems,
      shipping_lines: shippingLines,
      customer_note: body.customer_note,
    };

    // Build the WooCommerce URL for POST
    const url = buildWooCommerceUrl('orders');

    const response = await fetch(url, {
      method: 'POST',
      headers: getWooCommerceAuthHeaders(),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('WooCommerce order creation failed:', errorText);
      return NextResponse.json({ error: 'Failed to create order' }, { status: response.status });
    }

    const order: WooCommerceOrder = await response.json();
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

/**
 * GET /api/orders?customer=123&page=1&per_page=10
 * List orders for a customer
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const customerId = validateInteger(searchParams.get('customer'), 0, 0);
    if (!customerId) {
      return NextResponse.json({ error: 'Customer ID is required' }, { status: 400 });
    }

    const params: Record<string, string | number | boolean> = {
      customer: customerId,
      page: validateInteger(searchParams.get('page'), 1, 1, 100),
      per_page: validateInteger(searchParams.get('per_page'), 10, 1, 50),
      orderby: 'date',
      order: 'desc',
    };

    const orders = await fetchWooCommerce<WooCommerceOrder[]>('orders', params);
    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}
