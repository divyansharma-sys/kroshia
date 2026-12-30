import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { createApiClient, detectDefaultBaseUrl } from './src/api';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_CUSTOM_ORDERS,
  FALLBACK_ORDERS,
  FALLBACK_PRODUCTS,
} from './src/data/fallbackData';
import { COLORS, SHADOWS } from './src/theme';
import PastelBackground from './src/components/PastelBackground';
import { CuteTeddyHeroArt } from './src/components/CrochetArt';
import ProductDetailModal from './src/components/ProductDetailModal';
import HomeScreen from './src/screens/HomeScreen';
import ShopScreen from './src/screens/ShopScreen';
import CustomScreen from './src/screens/CustomScreen';
import BagScreen from './src/screens/BagScreen';
import OrdersScreen from './src/screens/OrdersScreen';

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'Shop', label: 'Shop', icon: 'grid-outline', activeIcon: 'grid' },
  { key: 'Custom', label: 'Custom', icon: 'color-palette-outline', activeIcon: 'color-palette' },
  { key: 'Bag', label: 'Bag', icon: 'bag-handle-outline', activeIcon: 'bag-handle' },
  { key: 'Orders', label: 'Orders', icon: 'receipt-outline', activeIcon: 'receipt' },
];

function KroshiaApp() {
  const [serverUrl, setServerUrl] = useState(detectDefaultBaseUrl());
  const api = useMemo(() => createApiClient(serverUrl), [serverUrl]);

  const [tab, setTab] = useState('Home');
  const [loading, setLoading] = useState(false); // Instant start — syncs backend in background
  const [refreshing, setRefreshing] = useState(false);
  const [connected, setConnected] = useState(false);

  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [wishlistIds, setWishlistIds] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState(FALLBACK_ORDERS);
  const [customOrders, setCustomOrders] = useState(FALLBACK_CUSTOM_ORDERS);
  const [summary, setSummary] = useState({
    total_revenue: 1393,
    total_orders: 1,
    active_orders: 1,
    custom_requests: 1,
    total_products: FALLBACK_PRODUCTS.length,
    low_stock_count: 3,
  });

  const [activeProduct, setActiveProduct] = useState(null);
  const [toast, setToast] = useState(null);
  const toastAnim = useRef(new Animated.Value(0)).current;

  const notify = useCallback(
    (message, type = 'success') => {
      setToast({ message, type });
      Animated.sequence([
        Animated.timing(toastAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.delay(2200),
        Animated.timing(toastAnim, { toValue: 0, duration: 240, useNativeDriver: true }),
      ]).start(() => setToast(null));
    },
    [toastAnim]
  );

  const loadAll = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      try {
        const [prodData, catData, wishData, cartData, orderData, customData, sumData] =
          await Promise.all([
            api.getProducts(),
            api.getCategories(),
            api.getWishlist(),
            api.getCart(),
            api.getOrders(),
            api.getCustomOrders(),
            api.getSellerSummary(),
          ]);
        setProducts(prodData);
        setCategories(catData.categories || ['All']);
        setWishlistIds(wishData.product_ids || []);
        setCart(cartData);
        setOrders(orderData);
        setCustomOrders(customData);
        setSummary(sumData);
        setConnected(true);
      } catch (_err) {
        setConnected(false);
        // Seamlessly keep using built-in preview data so the app works immediately on Expo Go
        setProducts((prev) => (prev.length ? prev : FALLBACK_PRODUCTS));
        setCategories((prev) => (prev.length > 1 ? prev : FALLBACK_CATEGORIES));
        setOrders((prev) => (prev.length ? prev : FALLBACK_ORDERS));
        setCustomOrders((prev) => (prev.length ? prev : FALLBACK_CUSTOM_ORDERS));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [api, notify]
  );

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  const bagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const computeLocalSummary = useCallback((nextOrders, nextCustom, nextProducts) => {
    setSummary({
      total_revenue: nextOrders.reduce((s, o) => s + (o.total || 0), 0),
      total_orders: nextOrders.length,
      active_orders: nextOrders.filter((o) => o.status !== 'Delivered').length,
      custom_requests: nextCustom.length,
      total_products: nextProducts.length,
      low_stock_count: nextProducts.filter((p) => (p.stock ?? 0) <= 3).length,
    });
  }, []);

  const handleToggleWishlist = async (productId) => {
    if (connected) {
      try {
        const res = await api.toggleWishlist(productId);
        setWishlistIds(res.product_ids);
        notify(res.saved ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      notify(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleAddToBag = async (payload) => {
    if (connected) {
      try {
        await api.addToCart(payload);
        setCart(await api.getCart());
        notify('Added to your bag!', 'success');
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    const product = products.find((p) => p.id === payload.product_id);
    if (!product) return;
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.product_id === payload.product_id &&
          i.selected_color === payload.selected_color &&
          i.selected_size === payload.selected_size
      );
      if (idx >= 0) {
        const updated = [...prev];
        const qty = updated[idx].quantity + payload.quantity;
        updated[idx] = { ...updated[idx], quantity: qty, line_total: qty * product.price };
        return updated;
      }
      return [
        {
          id: Date.now(),
          product_id: product.id,
          product_name: product.name,
          category: product.category,
          price: product.price,
          image_key: product.image_key,
          image_url: product.image_url,
          making_days: product.making_days,
          quantity: payload.quantity,
          selected_color: payload.selected_color,
          selected_size: payload.selected_size,
          line_total: product.price * payload.quantity,
        },
        ...prev,
      ];
    });
    notify('Added to your bag!', 'success');
  };

  const handleQuickAdd = (product) => {
    handleAddToBag({
      product_id: product.id,
      quantity: 1,
      selected_color: product.colors?.[0]?.name || 'Cream',
      selected_size: product.sizes?.[0] || 'Standard',
    });
  };

  const handleUpdateQty = async (itemId, quantity) => {
    if (connected) {
      try {
        await api.updateCartItem(itemId, quantity);
        setCart(await api.getCart());
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    setCart((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity, line_total: i.price * quantity } : i))
    );
  };

  const handleRemoveItem = async (itemId) => {
    if (connected) {
      try {
        await api.removeCartItem(itemId);
        setCart(await api.getCart());
        notify('Item removed', 'info');
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    setCart((prev) => prev.filter((i) => i.id !== itemId));
    notify('Item removed', 'info');
  };

  const handlePlaceOrder = async (payload) => {
    if (connected) {
      try {
        const order = await api.createOrder(payload);
        await loadAll(false);
        notify(`Order ${order.order_code} placed!`, 'success');
        return order;
      } catch (_e) {
        setConnected(false);
      }
    }
    const subtotal = cart.reduce((s, i) => s + i.line_total, 0);
    const promo = (payload.promo_code || '').toUpperCase();
    const rate = promo === 'STITCH10' ? 0.1 : promo === 'CROSIA15' ? 0.15 : 0;
    const discount = Math.round(subtotal * rate);
    const after = Math.max(0, subtotal - discount);
    const deliveryFee = after >= 999 ? 0 : 79;
    const newOrder = {
      id: Date.now(),
      order_code: `KR-${Math.floor(1050 + Math.random() * 8900)}`,
      ...payload,
      subtotal,
      discount,
      delivery_fee: deliveryFee,
      total: after + deliveryFee,
      status: 'Placed',
      items: cart.map((i) => ({
        id: i.id,
        product_id: i.product_id,
        product_name: i.product_name,
        image_key: i.image_key,
        selected_color: i.selected_color,
        selected_size: i.selected_size,
        unit_price: i.price,
        quantity: i.quantity,
      })),
    };
    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    setCart([]);
    computeLocalSummary(nextOrders, customOrders, products);
    notify(`Order ${newOrder.order_code} placed!`, 'success');
    return newOrder;
  };

  const handleSubmitCustom = async (payload) => {
    if (connected) {
      try {
        const created = await api.createCustomOrder(payload);
        await loadAll(false);
        notify(`Custom request ${created.request_code} sent!`, 'success');
        return created;
      } catch (_e) {
        setConnected(false);
      }
    }
    const created = {
      id: Date.now(),
      request_code: `CR-${Math.floor(210 + Math.random() * 780)}`,
      ...payload,
      status: 'Pending Review',
    };
    const nextCustom = [created, ...customOrders];
    setCustomOrders(nextCustom);
    computeLocalSummary(orders, nextCustom, products);
    notify(`Custom request ${created.request_code} sent!`, 'success');
    return created;
  };

  const handleAdvanceOrder = async (orderId, nextStatus) => {
    if (connected) {
      try {
        await api.updateOrderStatus(orderId, nextStatus);
        await loadAll(false);
        notify(`Order moved to ${nextStatus}`, 'success');
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    const nextOrders = orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
    setOrders(nextOrders);
    computeLocalSummary(nextOrders, customOrders, products);
    notify(`Order moved to ${nextStatus}`, 'success');
  };

  const handleAdvanceCustom = async (reqId, nextStatus) => {
    if (connected) {
      try {
        await api.updateCustomStatus(reqId, nextStatus);
        await loadAll(false);
        notify(`Custom order marked ${nextStatus}`, 'success');
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    setCustomOrders((prev) => prev.map((c) => (c.id === reqId ? { ...c, status: nextStatus } : c)));
    notify(`Custom order marked ${nextStatus}`, 'success');
  };

  const handleAddProduct = async (payload) => {
    if (connected) {
      try {
        await api.createProduct(payload);
        await loadAll(false);
        notify('New crosia product added!', 'success');
        return;
      } catch (_e) {
        setConnected(false);
      }
    }
    const created = {
      id: Date.now(),
      slug: payload.name.toLowerCase().replace(/\s+/g, '-'),
      rating: 5.0,
      review_count: 1,
      is_featured: false,
      yarn_type: '100% Combed Cotton',
      care_note: 'Gentle hand wash in cold water.',
      colors: [
        { name: 'Oat Cream', hex: '#E9DCC9' },
        { name: 'Terracotta', hex: '#C86D51' },
      ],
      sizes: ['Standard'],
      ...payload,
    };
    const nextProducts = [created, ...products];
    setProducts(nextProducts);
    computeLocalSummary(orders, customOrders, nextProducts);
    notify('New crosia product added!', 'success');
  };

  const handleUpdateServerUrl = (nextUrl) => {
    setServerUrl(nextUrl);
    notify('Reconnecting to Python API...', 'info');
  };

  return (
    <View style={styles.root}>
      <PastelBackground />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar style="dark" backgroundColor="transparent" translucent />

      <View style={styles.body}>
        {loading ? (
          <View style={styles.loadingWrap}>
            <View style={[styles.loadingCard, SHADOWS.soft]}>
              <CuteTeddyHeroArt width={132} height={132} />
            </View>
            <Text style={styles.loadingTitle}>Kroshia</Text>
            <View style={styles.loadingPill}>
              <ActivityIndicator size="small" color={COLORS.lilac} />
              <Text style={styles.loadingSub}>Preparing handmade crosia...</Text>
            </View>
          </View>
        ) : (
          <>
            {tab === 'Home' && (
              <HomeScreen
                products={products}
                categories={categories}
                wishlistIds={wishlistIds}
                connected={connected}
                refreshing={refreshing}
                onRefresh={() => loadAll(true)}
                onOpenProduct={setActiveProduct}
                onToggleWishlist={handleToggleWishlist}
                onQuickAdd={handleQuickAdd}
                onSelectCategory={setSelectedCategory}
                onNavigate={setTab}
              />
            )}

            {tab === 'Shop' && (
              <ShopScreen
                products={products}
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                wishlistIds={wishlistIds}
                onOpenProduct={setActiveProduct}
                onToggleWishlist={handleToggleWishlist}
                onQuickAdd={handleQuickAdd}
              />
            )}

            {tab === 'Custom' && (
              <CustomScreen
                customOrders={customOrders}
                onSubmitCustom={handleSubmitCustom}
                onNotify={notify}
              />
            )}

            {tab === 'Bag' && (
              <BagScreen
                cart={cart}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveItem}
                onPlaceOrder={handlePlaceOrder}
                onNavigate={setTab}
                onNotify={notify}
              />
            )}

            {(tab === 'Orders' || tab === 'Studio') && (
              <OrdersScreen
                orders={orders}
                products={products}
                wishlistIds={wishlistIds}
                onOpenProduct={setActiveProduct}
                onToggleWishlist={handleToggleWishlist}
                onQuickAdd={handleQuickAdd}
                onNavigate={setTab}
              />
            )}
          </>
        )}
      </View>

      {toast && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.toast,
            toast.type === 'error' && styles.toastError,
            {
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
      )}

      <SafeAreaView edges={['bottom']} style={styles.tabOuter}>
        <View style={[styles.tabBar, SHADOWS.floating]}>
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.85}
                onPress={() => setTab(item.key)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <View>
                  <Ionicons
                    name={active ? item.activeIcon : item.icon}
                    size={20}
                    color={active ? COLORS.white : COLORS.inkSoft}
                  />
                  {item.key === 'Bag' && bagCount > 0 && (
                    <View style={[styles.badge, active && { backgroundColor: COLORS.lime }]}>
                      <Text style={[styles.badgeText, active && { color: COLORS.obsidian }]}>
                        {bagCount > 9 ? '9+' : bagCount}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>

      <ProductDetailModal
        visible={!!activeProduct}
        product={activeProduct}
        isSaved={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        onClose={() => setActiveProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
      />
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <KroshiaApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F4EEF6',
  },
  safe: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  body: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingCard: {
    width: 158,
    height: 158,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  loadingTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.obsidian,
    letterSpacing: -0.6,
    marginTop: 6,
  },
  loadingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
  },
  loadingSub: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 18,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
  },
  offlineText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.ink,
  },
  toast: {
    position: 'absolute',
    bottom: 98,
    alignSelf: 'center',
    backgroundColor: COLORS.ink,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: '88%',
  },
  toastError: {
    backgroundColor: COLORS.danger,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  tabOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingBottom: 6,
    backgroundColor: 'transparent',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 34,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 26,
    gap: 2,
  },
  tabBtnActive: {
    backgroundColor: COLORS.obsidian,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  tabLabelActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.lilac,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
});
