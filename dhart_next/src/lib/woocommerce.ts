/**
 * WooCommerce API Utility
 * Handles authentication and API calls to WooCommerce REST API
 */

const WOOCOMMERCE_URL = process.env.NEXT_PUBLIC_WOOCOMMERCE_URL || '';
const CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY || '';
const CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET || '';

/**
 * Returns WooCommerce Basic Auth headers for direct fetch calls
 */
export function getWooCommerceAuthHeaders(): Record<string, string> {
  return {
    Authorization: `Basic ${Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64')}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Build WooCommerce API URL (credentials sent via Basic Auth header, not query params)
 */
export function buildWooCommerceUrl(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
): string {
  // Remove leading slash if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;

  // Build base URL
  const baseUrl = `${WOOCOMMERCE_URL}/wp-json/wc/v3/${cleanEndpoint}`;

  // Add parameters (no credentials)
  const urlParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      urlParams.append(key, String(value));
    }
  });

  const queryString = urlParams.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Make authenticated WooCommerce API call
 */
export async function fetchWooCommerce<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
  options: RequestInit = {},
): Promise<T> {
  const url = buildWooCommerceUrl(endpoint, params);

  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Basic ${Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `WooCommerce API error: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  return response.json();
}

/**
 * Build WordPress REST API URL
 */
export function buildWordPressUrl(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined | number[]> = {},
): string {
  // Remove leading slash if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;

  // Build base URL
  const baseUrl = `${WOOCOMMERCE_URL}/wp-json/wp/v2/${cleanEndpoint}`;

  // Add parameters
  const urlParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        // Handle array parameters (like categories)
        value.forEach((v) => urlParams.append(key, String(v)));
      } else {
        urlParams.append(key, String(value));
      }
    }
  });

  const queryString = urlParams.toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Make WordPress REST API call
 */
export async function fetchWordPress<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined | number[]> = {},
  options: RequestInit = {},
): Promise<T> {
  const url = buildWordPressUrl(endpoint, params);

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `WordPress API error: ${response.status} ${response.statusText} - ${errorText}`,
    );
  }

  return response.json();
}
