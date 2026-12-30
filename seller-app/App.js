import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

const COLORS = {
  obsidian: '#1C1A1E',
  lime: '#C9DA82',
  limeSoft: '#ECF3CF',
  lilac: '#9B6EE8',
  lilacSoft: '#EAE0FA',
  peach: '#D97E3B',
  peachSoft: '#FCE8D8',
  rose: '#D9727B',
  roseSoft: '#FBE1E3',
  mint: '#4D946E',
  mintSoft: '#DFF2E8',
  surface: '#FFFFFF',
  ink: '#1C1A1E',
  inkSoft: '#5A5360',
  muted: '#8E8696',
  border: 'rgba(28,26,30,0.08)',
  white: '#FFFFFF',
};

const STEPS = ['Placed', 'Stitching', 'Quality Check', 'Shipped', 'Delivered'];
const DEFAULT_API = 'https://full-cooks-laugh-ff8s.loca.lt';
const formatINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

function PastelBackdrop() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="sBase" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#F0D8F8" />
            <Stop offset="50%" stopColor="#F6E5DF" />
            <Stop offset="100%" stopColor="#F5F0F7" />
          </LinearGradient>
          <RadialGradient id="sLilac" cx="72%" cy="6%" rx="60%" ry="30%">
            <Stop offset="0%" stopColor="#DFB4F7" stopOpacity="0.85" />
            <Stop offset="100%" stopColor="#F6E5DF" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="sPeach" cx="12%" cy="38%" rx="55%" ry="32%">
            <Stop offset="0%" stopColor="#F6CFB8" stopOpacity="0.72" />
            <Stop offset="100%" stopColor="#F5F0F7" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#sBase)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#sLilac)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#sPeach)" />
      </Svg>
    </View>
  );
}

async function apiCall(baseUrl, path, options = {}) {
  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'bypass-tunnel-reminder': 'true',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const TABS = [
  { key: 'Dashboard', label: 'Home', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'Orders', label: 'Orders', icon: 'cube-outline', activeIcon: 'cube' },
  { key: 'Custom', label: 'Custom', icon: 'color-palette-outline', activeIcon: 'color-palette' },
  { key: 'Catalog', label: 'Catalog', icon: 'pricetags-outline', activeIcon: 'pricetags' },
];

function SellerMain() {
  const [tab, setTab] = useState('Dashboard');
  const [apiUrl, setApiUrl] = useState(DEFAULT_API);
  const [urlDraft, setUrlDraft] = useState(DEFAULT_API);
  const [connected, setConnected] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState('');

  const [summary, setSummary] = useState({
    total_revenue: 1393,
    total_orders: 1,
    active_orders: 1,
    custom_requests: 1,
    total_products: 12,
    low_stock_count: 3,
  });
  const [orders, setOrders] = useState([]);
  const [customs, setCustoms] = useState([]);
  const [products, setProducts] = useState([]);

  // Add Product Form
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Bags');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('5');
  const [desc, setDesc] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [saving, setSaving] = useState(false);

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast('Allow photo gallery access in Settings');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.78,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
      setPhotoUrlInput('');
      showToast('Photo selected!');
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      showToast('Allow camera access in Settings');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.78,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
      setPhotoUrlInput('');
      showToast('Photo captured!');
    }
  };

  const uploadLocalPhoto = async (localUri) => {
    const ext = localUri.split('.').pop()?.toLowerCase() || 'jpg';
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const form = new FormData();
    form.append('file', {
      uri: localUri,
      name: `crosia-${Date.now()}.${ext}`,
      type: mime,
    });
    const res = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/upload`, {
      method: 'POST',
      headers: { 'bypass-tunnel-reminder': 'true' },
      body: form,
    });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const data = await res.json();
    return data.image_url;
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [s, o, c, p] = await Promise.all([
        apiCall(apiUrl, '/api/seller/summary'),
        apiCall(apiUrl, '/api/orders'),
        apiCall(apiUrl, '/api/custom-orders'),
        apiCall(apiUrl, '/api/products'),
      ]);
      setSummary(s);
      setOrders(o);
      setCustoms(c);
      setProducts(p);
      setConnected(true);
    } catch (_e) {
      setConnected(false);
    } finally {
      setRefreshing(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const advanceOrder = async (orderId, nextStatus) => {
    try {
      await apiCall(apiUrl, `/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadData(false);
      showToast(`Order moved to ${nextStatus}`);
    } catch (_e) {
      showToast('Backend unreachable — check URL');
    }
  };

  const updateCustom = async (id, status) => {
    try {
      await apiCall(apiUrl, `/api/custom-orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadData(false);
      showToast(`Custom order marked ${status}`);
    } catch (_e) {
      showToast('Backend unreachable — check URL');
    }
  };

  const addProduct = async () => {
    if (!name.trim() || !price.trim() || !desc.trim()) {
      showToast('Enter product name, price & description');
      return;
    }
    setSaving(true);
    try {
      let finalImageUrl = photoUrlInput.trim() || null;
      if (photoUri) {
        showToast('Uploading photo...');
        finalImageUrl = await uploadLocalPhoto(photoUri);
      }
      await apiCall(apiUrl, '/api/products', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          category: category.trim() || 'Bags',
          price: parseInt(price, 10) || 499,
          stock: parseInt(stock, 10) || 5,
          description: desc.trim(),
          image_key: 'bag_granny_tote',
          image_url: finalImageUrl,
        }),
      });
      setName('');
      setPrice('');
      setDesc('');
      setPhotoUri('');
      setPhotoUrlInput('');
      await loadData(false);
      showToast('Product published to Buyer App!');
    } catch (_e) {
      showToast('Could not save — check backend');
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await apiCall(apiUrl, `/api/products/${id}`, { method: 'DELETE' });
      await loadData(false);
      showToast('Product removed');
    } catch (_e) {
      showToast('Delete failed');
    }
  };

  const lowStock = useMemo(() => products.filter((p) => p.stock <= 3), [products]);

  return (
    <View style={styles.root}>
      <PastelBackdrop />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar style="dark" backgroundColor="transparent" translucent />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} />}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.brandTag}>KROSHIA SELLER</Text>
              <Text style={styles.title}>{tab}</Text>
            </View>
            <View style={[styles.statusPill, connected ? styles.pillOk : styles.pillWarn]}>
              <View style={[styles.dot, { backgroundColor: connected ? COLORS.mint : COLORS.peach }]} />
              <Text style={styles.statusText}>{connected ? 'API Live' : 'Offline'}</Text>
            </View>
          </View>

          {tab === 'Dashboard' && (
            <>
              {/* Dark Revenue Card */}
              <View style={styles.heroCard}>
                <Text style={styles.heroLabel}>Total Store Revenue</Text>
                <Text style={styles.heroAmount}>{formatINR(summary.total_revenue)}</Text>
                <View style={styles.heroChips}>
                  <View style={styles.limeChip}>
                    <Text style={styles.limeChipText}>{summary.active_orders} Active Orders</Text>
                  </View>
                  <View style={styles.darkGlassChip}>
                    <Text style={styles.darkGlassText}>{summary.custom_requests} Custom Ideas</Text>
                  </View>
                </View>
              </View>

              {/* KPI Grid */}
              <View style={styles.kpiGrid}>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiVal}>{summary.total_orders}</Text>
                  <Text style={styles.kpiLbl}>Total Orders</Text>
                </View>
                <View style={styles.kpiCard}>
                  <Text style={styles.kpiVal}>{summary.total_products}</Text>
                  <Text style={styles.kpiLbl}>Catalog Items</Text>
                </View>
                <View style={styles.kpiCard}>
                  <Text style={[styles.kpiVal, { color: COLORS.rose }]}>{summary.low_stock_count}</Text>
                  <Text style={styles.kpiLbl}>Low Stock</Text>
                </View>
                <View style={styles.kpiCard}>
                  <Text style={[styles.kpiVal, { color: COLORS.lilac }]}>{summary.custom_requests}</Text>
                  <Text style={styles.kpiLbl}>Custom Queue</Text>
                </View>
              </View>

              {lowStock.length > 0 && (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Low Stock Alerts</Text>
                  {lowStock.map((p) => (
                    <View key={p.id} style={styles.rowBetween}>
                      <Text style={styles.itemTxt}>{p.name}</Text>
                      <View style={styles.roseBadge}>
                        <Text style={styles.roseBadgeTxt}>{p.stock} left</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Backend URL Config */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Shared Python Backend</Text>
                <TextInput
                  value={urlDraft}
                  onChangeText={setUrlDraft}
                  autoCapitalize="none"
                  placeholder="https://your-api-url"
                  style={styles.input}
                />
                <TouchableOpacity
                  onPress={() => {
                    setApiUrl(urlDraft.trim());
                    showToast('Connecting...');
                  }}
                  style={styles.darkBtn}
                >
                  <Text style={styles.darkBtnText}>Connect & Sync</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {tab === 'Orders' && (
            orders.length === 0 ? (
              <Text style={styles.empty}>No incoming orders yet.</Text>
            ) : (
              orders.map((o) => {
                const idx = STEPS.indexOf(o.status);
                const next = idx >= 0 && idx < STEPS.length - 1 ? STEPS[idx + 1] : null;
                return (
                  <View key={o.id} style={styles.card}>
                    <View style={styles.rowBetween}>
                      <View>
                        <Text style={styles.code}>{o.order_code} · {o.status}</Text>
                        <Text style={styles.cardTitle}>{o.customer_name}</Text>
                      </View>
                      <Text style={styles.price}>{formatINR(o.total)}</Text>
                    </View>
                    <Text style={styles.meta}>{o.phone} · {o.city} ({o.pincode})</Text>
                    {o.items?.map((it) => (
                      <Text key={it.id} style={styles.itemSub}>
                        • {it.quantity}× {it.product_name} ({it.selected_color})
                      </Text>
                    ))}
                    {next && (
                      <TouchableOpacity
                        onPress={() => advanceOrder(o.id, next)}
                        style={styles.darkBtn}
                      >
                        <Text style={styles.darkBtnText}>Move to → {next}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )
          )}

          {tab === 'Custom' && (
            customs.length === 0 ? (
              <Text style={styles.empty}>No custom crosia requests yet.</Text>
            ) : (
              customs.map((c) => (
                <View key={c.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={styles.code}>{c.request_code} · {c.item_type}</Text>
                      <Text style={styles.cardTitle}>{c.customer_name}</Text>
                    </View>
                    <View style={styles.lilacBadge}>
                      <Text style={styles.lilacTxt}>{c.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.meta}>
                    {c.yarn_type} · {c.size_details} · Est. {formatINR(c.budget)}
                  </Text>
                  <Text style={styles.meta}>Needed by: {c.needed_by} · {c.phone}</Text>
                  {c.notes ? <Text style={styles.notes}>"{c.notes}"</Text> : null}
                  {c.status !== 'In Progress' && (
                    <TouchableOpacity
                      onPress={() => updateCustom(c.id, 'In Progress')}
                      style={[styles.darkBtn, { backgroundColor: COLORS.mint }]}
                    >
                      <Text style={styles.darkBtnText}>Accept & Start Stitching</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )
          )}

          {tab === 'Catalog' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Add New Crosia Item</Text>

                {/* Photo Upload Section */}
                {photoUri || photoUrlInput.trim() ? (
                  <View style={styles.previewWrap}>
                    <Image
                      source={{ uri: photoUri || photoUrlInput.trim() }}
                      style={styles.previewImg}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      onPress={() => {
                        setPhotoUri('');
                        setPhotoUrlInput('');
                      }}
                      style={styles.removePhotoBtn}
                    >
                      <Ionicons name="close" size={16} color={COLORS.white} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.uploadBox}>
                    <View style={styles.uploadIconCircle}>
                      <Ionicons name="image-outline" size={24} color={COLORS.lilac} />
                    </View>
                    <Text style={styles.uploadTitle}>Upload Product Photo</Text>
                    <Text style={styles.uploadSub}>Square photo looks best in Buyer App</Text>
                    <View style={styles.uploadBtnRow}>
                      <TouchableOpacity onPress={pickFromGallery} style={styles.pickBtn}>
                        <Ionicons name="images-outline" size={15} color={COLORS.white} />
                        <Text style={styles.pickBtnText}>Gallery</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={takePhoto} style={[styles.pickBtn, styles.camBtn]}>
                        <Ionicons name="camera-outline" size={15} color={COLORS.obsidian} />
                        <Text style={[styles.pickBtnText, { color: COLORS.obsidian }]}>Camera</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                <TextInput
                  value={photoUrlInput}
                  onChangeText={(t) => {
                    setPhotoUrlInput(t);
                    if (t.trim()) setPhotoUri('');
                  }}
                  autoCapitalize="none"
                  placeholder="Or paste image URL (https://...)"
                  placeholderTextColor={COLORS.muted}
                  style={styles.input}
                />

                <TextInput value={name} onChangeText={setName} placeholder="Product Name" placeholderTextColor={COLORS.muted} style={styles.input} />
                <View style={styles.rowGap}>
                  <TextInput value={category} onChangeText={setCategory} placeholder="Category" placeholderTextColor={COLORS.muted} style={[styles.input, { flex: 1 }]} />
                  <TextInput value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="Price ₹" placeholderTextColor={COLORS.muted} style={[styles.input, { width: 96 }]} />
                  <TextInput value={stock} onChangeText={setStock} keyboardType="numeric" placeholder="Qty" placeholderTextColor={COLORS.muted} style={[styles.input, { width: 64 }]} />
                </View>
                <TextInput value={desc} onChangeText={setDesc} placeholder="Short description" placeholderTextColor={COLORS.muted} style={styles.input} />
                <TouchableOpacity disabled={saving} onPress={addProduct} style={styles.darkBtn}>
                  {saving ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.darkBtnText}>Publish to Buyer App</Text>}
                </TouchableOpacity>
              </View>

              {products.map((p) => (
                <View key={p.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    {p.image_url ? (
                      <Image source={{ uri: p.image_url }} style={styles.listThumb} />
                    ) : (
                      <View style={styles.listThumbPlaceholder}>
                        <Ionicons name="flower-outline" size={20} color={COLORS.lilac} />
                      </View>
                    )}
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.code}>{p.category} · {p.stock} in stock</Text>
                      <Text style={styles.cardTitle}>{p.name}</Text>
                      <Text style={styles.meta}>{formatINR(p.price)} · {p.making_days}</Text>
                    </View>
                    <TouchableOpacity onPress={() => deleteProduct(p.id)} style={styles.delBtn}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.rose} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </>
          )}
        </ScrollView>

        {toast ? (
          <View style={styles.toast}>
            <Text style={styles.toastTxt}>{toast}</Text>
          </View>
        ) : null}

        <SafeAreaView edges={['bottom']} style={styles.tabOuter}>
          <View style={styles.tabBar}>
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => setTab(t.key)}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                >
                  <Ionicons name={active ? t.activeIcon : t.icon} size={20} color={active ? COLORS.white : COLORS.inkSoft} />
                  <Text style={[styles.tabLbl, active && styles.tabLblActive]}>{t.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </SafeAreaView>
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SellerMain />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4EEF6' },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 112 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, paddingBottom: 16 },
  brandTag: { fontSize: 10, fontWeight: '800', letterSpacing: 1.1, color: COLORS.lilac },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.5 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 14 },
  pillOk: { backgroundColor: COLORS.mintSoft },
  pillWarn: { backgroundColor: COLORS.peachSoft },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 11.5, fontWeight: '700', color: COLORS.ink },
  heroCard: { backgroundColor: COLORS.obsidian, borderRadius: 28, padding: 20, marginBottom: 14 },
  heroLabel: { color: 'rgba(255,255,255,0.68)', fontSize: 13, fontWeight: '600' },
  heroAmount: { color: COLORS.white, fontSize: 36, fontWeight: '800', marginTop: 4, letterSpacing: -0.8 },
  heroChips: { flexDirection: 'row', gap: 8, marginTop: 14 },
  limeChip: { backgroundColor: COLORS.lime, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  limeChipText: { color: COLORS.obsidian, fontSize: 12, fontWeight: '800' },
  darkGlassChip: { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  darkGlassText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  kpiCard: { width: '48.3%', backgroundColor: COLORS.surface, borderRadius: 22, padding: 15 },
  kpiVal: { fontSize: 24, fontWeight: '800', color: COLORS.ink },
  kpiLbl: { fontSize: 12, color: COLORS.muted, fontWeight: '600', marginTop: 2 },
  card: { backgroundColor: COLORS.surface, borderRadius: 24, padding: 15, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, marginBottom: 4 },
  code: { fontSize: 10.5, fontWeight: '800', color: COLORS.lilac, textTransform: 'uppercase', marginBottom: 2 },
  price: { fontSize: 17, fontWeight: '800', color: COLORS.obsidian },
  meta: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  itemSub: { fontSize: 12.5, color: COLORS.inkSoft, marginTop: 4 },
  notes: { fontSize: 12, fontStyle: 'italic', color: COLORS.inkSoft, marginTop: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  rowGap: { flexDirection: 'row', gap: 8 },
  itemTxt: { fontSize: 13, fontWeight: '600', color: COLORS.ink },
  roseBadge: { backgroundColor: COLORS.roseSoft, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10 },
  roseBadgeTxt: { color: COLORS.rose, fontSize: 11, fontWeight: '700' },
  lilacBadge: { backgroundColor: COLORS.lilacSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  lilacTxt: { color: COLORS.lilac, fontSize: 11, fontWeight: '800' },
  input: { backgroundColor: '#F6F2F8', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11, fontSize: 13, color: COLORS.ink, marginTop: 8 },
  darkBtn: { marginTop: 12, backgroundColor: COLORS.obsidian, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  darkBtnText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  delBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.roseSoft, alignItems: 'center', justifyContent: 'center' },
  uploadBox: { backgroundColor: '#F7F1FA', borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#D4B9F0', borderRadius: 20, paddingVertical: 16, paddingHorizontal: 12, alignItems: 'center', marginTop: 8, marginBottom: 4 },
  uploadIconCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  uploadTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.ink },
  uploadSub: { fontSize: 11, color: COLORS.muted, marginTop: 2, marginBottom: 11 },
  uploadBtnRow: { flexDirection: 'row', gap: 10 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.obsidian, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 14 },
  camBtn: { backgroundColor: COLORS.lime },
  pickBtnText: { color: COLORS.white, fontSize: 12.5, fontWeight: '700' },
  previewWrap: { position: 'relative', marginTop: 8, marginBottom: 4, borderRadius: 18, overflow: 'hidden' },
  previewImg: { width: '100%', height: 190, borderRadius: 18 },
  removePhotoBtn: { position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(28,26,30,0.82)', alignItems: 'center', justifyContent: 'center' },
  listThumb: { width: 54, height: 54, borderRadius: 14, backgroundColor: COLORS.lilacSoft },
  listThumbPlaceholder: { width: 54, height: 54, borderRadius: 14, backgroundColor: COLORS.lilacSoft, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: COLORS.muted, marginTop: 40, fontSize: 13 },
  toast: { position: 'absolute', bottom: 100, alignSelf: 'center', backgroundColor: COLORS.obsidian, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 18 },
  toastTxt: { color: COLORS.white, fontSize: 12.5, fontWeight: '700' },
  tabOuter: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingBottom: 6 },
  tabBar: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 34, padding: 6 },
  tabBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 26, gap: 2 },
  tabBtnActive: { backgroundColor: COLORS.obsidian },
  tabLbl: { fontSize: 10, fontWeight: '600', color: COLORS.inkSoft },
  tabLblActive: { color: COLORS.white, fontWeight: '700' },
});
