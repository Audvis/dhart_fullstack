/**
 * WooCommerce API Utility
 * Handles authentication and API calls to WooCommerce REST API
 */

const WOOCOMMERCE_URL = process.env.NEXT_PUBLIC_WOOCOMMERCE_URL || '';
const CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY || '';
const CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET || '';

/**
 * Build WooCommerce API URL with authentication
 */
export function buildWooCommerceUrl(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {}
): string {
  // Remove leading slash if present
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;

  // Build base URL
  const baseUrl = `${WOOCOMMERCE_URL}/wp-json/wc/v3/${cleanEndpoint}`;

  // Add authentication credentials
  const urlParams = new URLSearchParams({
    consumer_key: CONSUMER_KEY,
    consumer_secret: CONSUMER_SECRET,
  });

  // Add additional parameters
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      urlParams.append(key, String(value));
    }
  });

  return `${baseUrl}?${urlParams.toString()}`;
}

/**
 * Make authenticated WooCommerce API call
 */
export async function fetchWooCommerce<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
  options: RequestInit = {}
): Promise<T> {
  const url = buildWooCommerceUrl(endpoint, params);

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
      `WooCommerce API error: ${response.status} ${response.statusText} - ${errorText}`
    );
  }

  return response.json();
}

/**
 * Build WordPress REST API URL
 */
export function buildWordPressUrl(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined | number[]> = {}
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
        value.forEach(v => urlParams.append(key, String(v)));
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
  options: RequestInit = {}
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
      `WordPress API error: ${response.status} ${response.statusText} - ${errorText}`
    );
  }

  return response.json();
}
