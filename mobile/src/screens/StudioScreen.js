import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS, formatINR } from '../theme';

const STEPS = ['Placed', 'Stitching', 'Quality Check', 'Shipped', 'Delivered'];
const IMAGE_KEYS = [
  'bag_granny_tote',
  'flower_bouquet',
  'plushie_bunny',
  'decor_coasters',
  'wearable_bucket_hat',
  'keychain_bees',
];

export default function StudioScreen({
  orders,
  customOrders,
  summary,
  serverUrl,
  connected,
  onAdvanceOrder,
  onAdvanceCustom,
  onAddProduct,
  onUpdateServerUrl,
  onNotify,
}) {
  const [mode, setMode] = useState('orders'); // 'orders' | 'seller'
  const [urlDraft, setUrlDraft] = useState(serverUrl);

  // Add product form
  const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState('Bags');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodKey, setProdKey] = useState('bag_granny_tote');
  const [adding, setAdding] = useState(false);

  const handleCreateProduct = async () => {
    if (!prodName.trim() || !prodPrice.trim() || !prodDesc.trim()) {
      onNotify?.('Please enter name, price, and description', 'error');
      return;
    }
    setAdding(true);
    try {
      await onAddProduct({
        name: prodName.trim(),
        category: prodCat.trim() || 'Bags',
        price: parseInt(prodPrice, 10) || 499,
        description: prodDesc.trim(),
        image_key: prodKey,
        stock: 5,
        made_to_order: true,
        making_days: '3-4 days',
      });
      setProdName('');
      setProdPrice('');
      setProdDesc('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>{mode === 'orders' ? 'My Orders' : 'Seller Studio'}</Text>
        <View style={[styles.connPill, connected ? styles.connOk : styles.connOff]}>
          <View style={[styles.dot, { backgroundColor: connected ? COLORS.success : COLORS.accent }]} />
          <Text style={styles.connText}>{connected ? 'Python API Live' : 'Offline Demo'}</Text>
        </View>
      </View>

      {/* Mode Switch */}
      <View style={styles.switcher}>
        <TouchableOpacity
          onPress={() => setMode('orders')}
          style={[styles.switchBtn, mode === 'orders' && styles.switchActive]}
        >
          <Text style={[styles.switchText, mode === 'orders' && styles.switchTextActive]}>
            Track Orders
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('seller')}
          style={[styles.switchBtn, mode === 'seller' && styles.switchActive]}
        >
          <Text style={[styles.switchText, mode === 'seller' && styles.switchTextActive]}>
            Seller Studio
          </Text>
        </TouchableOpacity>
      </View>

      {mode === 'orders' ? (
        <View>
          {orders.length === 0 ? (
            <Text style={styles.emptyText}>No orders yet — place your first order in Bag!</Text>
          ) : (
            orders.map((order) => {
              const currentIdx = Math.max(0, STEPS.indexOf(order.status));
              return (
                <View key={order.id} style={[styles.orderCard, SHADOWS.card]}>
                  <View style={styles.orderTop}>
                    <View>
                      <Text style={styles.orderCode}>{order.order_code}</Text>
                      <Text style={styles.orderName}>{order.customer_name}</Text>
                    </View>
                    <Text style={styles.orderTotal}>{formatINR(order.total)}</Text>
                  </View>

                  {/* Timeline */}
                  <View style={styles.timeline}>
                    {STEPS.map((step, idx) => {
                      const done = idx <= currentIdx;
                      return (
                        <View key={step} style={styles.stepCol}>
                          <View style={[styles.stepDot, done && styles.stepDotDone]} />
                          <Text style={[styles.stepLabel, done && styles.stepLabelDone]} numberOfLines={1}>
                            {step === 'Quality Check' ? 'QC' : step}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <View style={styles.orderItems}>
                    {order.items?.map((item) => (
                      <Text key={item.id} style={styles.itemLine}>
                        • {item.quantity}× {item.product_name} ({item.selected_color})
                      </Text>
                    ))}
                  </View>

                  <Text style={styles.addrLine}>
                    {order.address}, {order.city} - {order.pincode} · {order.payment_method}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      ) : (
        <View>
          {/* KPIs */}
          <View style={styles.kpiGrid}>
            <View style={[styles.kpiCard, SHADOWS.card]}>
              <Text style={styles.kpiVal}>{formatINR(summary?.total_revenue || 0)}</Text>
              <Text style={styles.kpiLabel}>Total Sales</Text>
            </View>
            <View style={[styles.kpiCard, SHADOWS.card]}>
              <Text style={styles.kpiVal}>{summary?.active_orders ?? orders.length}</Text>
              <Text style={styles.kpiLabel}>Active Orders</Text>
            </View>
            <View style={[styles.kpiCard, SHADOWS.card]}>
              <Text style={styles.kpiVal}>{summary?.custom_requests ?? customOrders.length}</Text>
              <Text style={styles.kpiLabel}>Custom Ideas</Text>
            </View>
            <View style={[styles.kpiCard, SHADOWS.card]}>
              <Text style={styles.kpiVal}>{summary?.total_products ?? 12}</Text>
              <Text style={styles.kpiLabel}>Products</Text>
            </View>
          </View>

          {/* Manage Orders */}
          <Text style={styles.sectionTitle}>Manage Orders</Text>
          {orders.map((order) => {
            const idx = STEPS.indexOf(order.status);
            const nextStatus = idx >= 0 && idx < STEPS.length - 1 ? STEPS[idx + 1] : null;
            return (
              <View key={order.id} style={[styles.card, SHADOWS.card]}>
                <View style={styles.orderTop}>
                  <View>
                    <Text style={styles.orderCode}>{order.order_code} · {order.status}</Text>
                    <Text style={styles.orderName}>
                      {order.customer_name} ({formatINR(order.total)})
                    </Text>
                  </View>
                  {nextStatus ? (
                    <TouchableOpacity
                      onPress={() => onAdvanceOrder(order.id, nextStatus)}
                      style={styles.advanceBtn}
                    >
                      <Text style={styles.advanceText}>→ {nextStatus}</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.doneBadge}>
                      <Text style={styles.doneText}>Done</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}

          {/* Manage Custom Requests */}
          <Text style={styles.sectionTitle}>Custom Requests</Text>
          {customOrders.map((req) => (
            <View key={req.id} style={[styles.card, SHADOWS.card]}>
              <View style={styles.orderTop}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.orderCode}>
                    {req.request_code} · {req.item_type}
                  </Text>
                  <Text style={styles.orderName}>
                    {req.customer_name} · Est. {formatINR(req.budget)}
                  </Text>
                  <Text style={styles.addrLine}>Status: {req.status}</Text>
                </View>
                {req.status !== 'In Progress' && (
                  <TouchableOpacity
                    onPress={() => onAdvanceCustom(req.id, 'In Progress')}
                    style={[styles.advanceBtn, { backgroundColor: COLORS.secondary }]}
                  >
                    <Text style={styles.advanceText}>Accept</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          {/* Add New Product */}
          <Text style={styles.sectionTitle}>Add New Crosia Item</Text>
          <View style={[styles.card, SHADOWS.card]}>
            <TextInput
              value={prodName}
              onChangeText={setProdName}
              placeholder="Product name (e.g. Lavender Scrunchie Set)"
              placeholderTextColor={COLORS.muted}
              style={[styles.input, styles.mb]}
            />
            <View style={[styles.row, styles.mb]}>
              <TextInput
                value={prodCat}
                onChangeText={setProdCat}
                placeholder="Category"
                placeholderTextColor={COLORS.muted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={prodPrice}
                onChangeText={setProdPrice}
                keyboardType="numeric"
                placeholder="Price ₹"
                placeholderTextColor={COLORS.muted}
                style={[styles.input, { width: 100 }]}
              />
            </View>
            <TextInput
              value={prodDesc}
              onChangeText={setProdDesc}
              placeholder="Short handmade description..."
              placeholderTextColor={COLORS.muted}
              style={[styles.input, styles.mb]}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.keyScroll}>
              {IMAGE_KEYS.map((k) => (
                <TouchableOpacity
                  key={k}
                  onPress={() => setProdKey(k)}
                  style={[styles.keyChip, prodKey === k && styles.keyChipActive]}
                >
                  <Text style={[styles.keyText, prodKey === k && styles.keyTextActive]}>
                    {k.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              disabled={adding}
              onPress={handleCreateProduct}
              style={styles.submitBtn}
            >
              {adding ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons name="add-circle" size={18} color={COLORS.white} />
                  <Text style={styles.submitText}>Add to Store</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Backend Connection */}
          <Text style={styles.sectionTitle}>Python Backend Connection</Text>
          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.addrLine}>
              Running on your PC Wi-Fi IP with FastAPI (`uvicorn main:app --host 0.0.0.0 --port 8000`)
            </Text>
            <View style={[styles.row, { marginTop: 10 }]}>
              <TextInput
                value={urlDraft}
                onChangeText={setUrlDraft}
                autoCapitalize="none"
                placeholder="http://192.168.1.5:8000"
                placeholderTextColor={COLORS.muted}
                style={[styles.input, { flex: 1 }]}
              />
              <TouchableOpacity
                onPress={() => onUpdateServerUrl(urlDraft.trim())}
                style={styles.saveUrlBtn}
              >
                <Text style={styles.advanceText}>Connect</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingBottom: 112,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.5,
  },
  connPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  connOk: {
    backgroundColor: COLORS.secondarySoft,
  },
  connOff: {
    backgroundColor: COLORS.accentSoft,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  connText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 16,
    padding: 4,
    marginBottom: 14,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  switchActive: {
    backgroundColor: COLORS.surface,
  },
  switchText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
  },
  switchTextActive: {
    color: COLORS.ink,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 6,
  },
  kpiCard: {
    width: '48.3%',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiVal: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  kpiLabel: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 18,
    marginBottom: 9,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderCode: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  orderName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 2,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  timeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  stepCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  stepDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceAlt,
  },
  stepDotDone: {
    backgroundColor: COLORS.secondary,
  },
  stepLabel: {
    fontSize: 9,
    color: COLORS.muted,
    fontWeight: '600',
  },
  stepLabelDone: {
    color: COLORS.ink,
    fontWeight: '700',
  },
  orderItems: {
    marginTop: 12,
    gap: 3,
  },
  itemLine: {
    fontSize: 12,
    color: COLORS.inkSoft,
  },
  addrLine: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 6,
  },
  advanceBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 11,
  },
  saveUrlBtn: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 12,
  },
  advanceText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  doneBadge: {
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  doneText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.ink,
  },
  mb: {
    marginBottom: 9,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  keyScroll: {
    gap: 7,
    paddingBottom: 10,
  },
  keyChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceWarm,
  },
  keyChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  keyText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
  },
  keyTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  submitBtn: {
    marginTop: 6,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  submitText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.muted,
    marginTop: 40,
    fontSize: 13,
  },
});
