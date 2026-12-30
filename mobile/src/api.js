import { NativeModules, Platform } from 'react-native';

// Live HTTPS tunnel to your local Python FastAPI backend (works on any Wi-Fi or 4G/5G)
const TUNNEL_BACKEND_URL = 'https://clear-melons-shave-43qt.loca.lt';

/**
 * Uses the active HTTPS tunnel URL so Expo Go on your phone reaches FastAPI
 * even without Windows Firewall admin changes or same-LAN setup.
 */
export function detectDefaultBaseUrl() {
  return TUNNEL_BACKEND_URL;
}

export async function apiRequest(baseUrl, path, options = {}) {
  const cleanBase = (baseUrl || detectDefaultBaseUrl()).replace(/\/+$/, '');
  const url = `${cleanBase}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'bypass-tunnel-reminder': 'true',
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      let detail = `Request failed (${res.status})`;
      try {
        const body = await res.json();
        if (body?.detail) detail = body.detail;
      } catch (_e) {}
      throw new Error(detail);
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export function createApiClient(baseUrl) {
  return {
    baseUrl,
    health: () => apiRequest(baseUrl, '/health'),
    getCategories: () => apiRequest(baseUrl, '/api/categories'),
    getProducts: (params = {}) => {
      const query = new URLSearchParams();
      if (params.category && params.category !== 'All') {
        query.append('category', params.category);
      }
      if (params.search) query.append('search', params.search);
      if (params.featured !== undefined) query.append('featured', String(params.featured));
      if (params.sort) query.append('sort', params.sort);
      const qs = query.toString();
      return apiRequest(baseUrl, `/api/products${qs ? `?${qs}` : ''}`);
    },
    createProduct: (data) =>
      apiRequest(baseUrl, '/api/products', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getCart: () => apiRequest(baseUrl, '/api/cart'),
    addToCart: (data) =>
      apiRequest(baseUrl, '/api/cart', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateCartItem: (id, quantity) =>
      apiRequest(baseUrl, `/api/cart/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      }),
    removeCartItem: (id) =>
      apiRequest(baseUrl, `/api/cart/${id}`, { method: 'DELETE' }),
    getWishlist: () => apiRequest(baseUrl, '/api/wishlist'),
    toggleWishlist: (product_id) =>
      apiRequest(baseUrl, '/api/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ product_id }),
      }),
    getOrders: () => apiRequest(baseUrl, '/api/orders'),
    createOrder: (data) =>
      apiRequest(baseUrl, '/api/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateOrderStatus: (orderId, status) =>
      apiRequest(baseUrl, `/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    getCustomOrders: () => apiRequest(baseUrl, '/api/custom-orders'),
    createCustomOrder: (data) =>
      apiRequest(baseUrl, '/api/custom-orders', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateCustomStatus: (id, status) =>
      apiRequest(baseUrl, `/api/custom-orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    getSellerSummary: () => apiRequest(baseUrl, '/api/seller/summary'),
  };
}
