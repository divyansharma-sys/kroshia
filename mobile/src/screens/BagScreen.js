import React, { useMemo, useState } from 'react';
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
import CrochetArt from '../components/CrochetArt';
import { COLORS, SHADOWS, formatINR } from '../theme';

const FREE_DELIVERY = 999;
const DELIVERY_FEE = 79;
const VALID_PROMOS = { STITCH10: 0.1, CROSIA15: 0.15 };
const PAYMENTS = ['UPI', 'Cash on Delivery', 'Card'];

export default function BagScreen({
  cart,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onNavigate,
  onNotify,
}) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, i) => sum + i.line_total, 0);
    const rate = VALID_PROMOS[appliedPromo] || 0;
    const discount = Math.round(subtotal * rate);
    const afterDiscount = Math.max(0, subtotal - discount);
    const deliveryFee = afterDiscount >= FREE_DELIVERY || subtotal === 0 ? 0 : DELIVERY_FEE;
    return {
      subtotal,
      discount,
      deliveryFee,
      total: afterDiscount + deliveryFee,
      remainingForFree: Math.max(0, FREE_DELIVERY - afterDiscount),
    };
  }, [cart, appliedPromo]);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (VALID_PROMOS[code]) {
      setAppliedPromo(code);
      onNotify?.(`Promo ${code} applied!`, 'success');
    } else {
      onNotify?.('Try STITCH10 (10% off) or CROSIA15 (15% off)', 'info');
    }
  };

  const handleCheckout = async () => {
    if (!name.trim() || phone.trim().length < 8 || !address.trim() || !city.trim() || !pincode.trim()) {
      onNotify?.('Please fill all delivery details', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        customer_name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        payment_method: paymentMethod,
        promo_code: appliedPromo || null,
        notes: notes.trim(),
      });
      setPlacedOrder(order);
      setShowCheckout(false);
      setAppliedPromo('');
      setPromoInput('');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <View style={styles.successWrap}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark" size={40} color={COLORS.white} />
        </View>
        <Text style={styles.successTitle}>Order Confirmed!</Text>
        <Text style={styles.successCode}>Order {placedOrder.order_code}</Text>
        <Text style={styles.successSub}>
          Thank you, {placedOrder.customer_name}! Your handmade crosia pieces are queued for stitching.
        </Text>
        <View style={styles.successCard}>
          <Text style={styles.successRow}>Total Paid: {formatINR(placedOrder.total)}</Text>
          <Text style={styles.successRow}>Payment: {placedOrder.payment_method}</Text>
          <Text style={styles.successRow}>Status: {placedOrder.status}</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setPlacedOrder(null);
            onNavigate('Studio');
          }}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>Track Order</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            setPlacedOrder(null);
            onNavigate('Shop');
          }}
          style={styles.ghostBtn}
        >
          <Text style={styles.ghostBtnText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (cart.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyCircle}>
          <Ionicons name="bag-handle-outline" size={42} color={COLORS.primary} />
        </View>
        <Text style={styles.emptyTitle}>Your bag is feeling light</Text>
        <Text style={styles.emptySub}>
          Explore handmade crosia bags, everlasting roses & cute plushies.
        </Text>
        <TouchableOpacity onPress={() => onNavigate('Shop')} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Browse Collection</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progress = Math.min(100, Math.round(((totals.subtotal - totals.discount) / FREE_DELIVERY) * 100));

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>Your Bag</Text>
        <Text style={styles.count}>{cart.reduce((s, i) => s + i.quantity, 0)} items</Text>
      </View>

      {/* Free Delivery Bar */}
      <View style={styles.freeShipCard}>
        <View style={styles.freeShipRow}>
          <Ionicons name="gift-outline" size={16} color={COLORS.secondary} />
          <Text style={styles.freeShipText}>
            {totals.remainingForFree === 0
              ? 'You unlocked Free Gift-Wrapped Delivery!'
              : `Add ${formatINR(totals.remainingForFree)} more for free delivery`}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* Cart items */}
      {cart.map((item) => (
        <View key={item.id} style={[styles.itemCard, SHADOWS.card]}>
          <CrochetArt
            imageKey={item.image_key}
            imageUrl={item.image_url}
            borderRadius={14}
            style={styles.thumb}
          />
          <View style={styles.itemInfo}>
            <View style={styles.itemTop}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.product_name}
              </Text>
              <TouchableOpacity onPress={() => onRemoveItem(item.id)}>
                <Ionicons name="trash-outline" size={17} color={COLORS.muted} />
              </TouchableOpacity>
            </View>
            <Text style={styles.itemMeta}>
              {item.selected_color} · {item.selected_size}
            </Text>
            <View style={styles.itemBottom}>
              <Text style={styles.itemPrice}>{formatINR(item.line_total)}</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  onPress={() =>
                    item.quantity <= 1
                      ? onRemoveItem(item.id)
                      : onUpdateQty(item.id, item.quantity - 1)
                  }
                  style={styles.stepBtn}
                >
                  <Ionicons name="remove" size={14} color={COLORS.ink} />
                </TouchableOpacity>
                <Text style={styles.qty}>{item.quantity}</Text>
                <TouchableOpacity
                  onPress={() => onUpdateQty(item.id, item.quantity + 1)}
                  style={styles.stepBtn}
                >
                  <Ionicons name="add" size={14} color={COLORS.ink} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      ))}

      {/* Promo Code */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.sectionLabel}>Promo Code (Try STITCH10)</Text>
        <View style={styles.promoRow}>
          <TextInput
            value={promoInput}
            onChangeText={setPromoInput}
            placeholder="Enter code"
            autoCapitalize="characters"
            placeholderTextColor={COLORS.muted}
            style={[styles.input, { flex: 1 }]}
          />
          <TouchableOpacity onPress={handleApplyPromo} style={styles.applyBtn}>
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Price Summary */}
      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Subtotal</Text>
          <Text style={styles.sumVal}>{formatINR(totals.subtotal)}</Text>
        </View>
        {totals.discount > 0 && (
          <View style={styles.sumRow}>
            <Text style={[styles.sumLabel, { color: COLORS.secondary }]}>
              Discount ({appliedPromo})
            </Text>
            <Text style={[styles.sumVal, { color: COLORS.secondary }]}>
              -{formatINR(totals.discount)}
            </Text>
          </View>
        )}
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Delivery</Text>
          <Text style={styles.sumVal}>
            {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.sumRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalVal}>{formatINR(totals.total)}</Text>
        </View>
      </View>

      {!showCheckout ? (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setShowCheckout(true)}
          style={[styles.checkoutBtn, SHADOWS.floating]}
        >
          <Text style={styles.checkoutBtnText}>
            Proceed to Checkout · {formatINR(totals.total)}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
        </TouchableOpacity>
      ) : (
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={styles.checkoutTitle}>Delivery & Payment</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Full Name *"
            placeholderTextColor={COLORS.muted}
            style={[styles.input, styles.mb]}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="Phone / WhatsApp Number *"
            placeholderTextColor={COLORS.muted}
            style={[styles.input, styles.mb]}
          />
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="House No, Street, Landmark *"
            placeholderTextColor={COLORS.muted}
            style={[styles.input, styles.mb]}
          />
          <View style={[styles.row, styles.mb]}>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City *"
              placeholderTextColor={COLORS.muted}
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              keyboardType="numeric"
              placeholder="PIN Code *"
              placeholderTextColor={COLORS.muted}
              style={[styles.input, { width: 110 }]}
            />
          </View>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Gift note or delivery instruction (optional)"
            placeholderTextColor={COLORS.muted}
            style={[styles.input, styles.mb]}
          />

          <Text style={styles.sectionLabel}>Payment Method (Demo Checkout)</Text>
          <View style={styles.payRow}>
            {PAYMENTS.map((pm) => {
              const active = paymentMethod === pm;
              return (
                <TouchableOpacity
                  key={pm}
                  onPress={() => setPaymentMethod(pm)}
                  style={[styles.payChip, active && styles.payChipActive]}
                >
                  <Text style={[styles.payText, active && styles.payTextActive]}>{pm}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            disabled={submitting}
            onPress={handleCheckout}
            style={[styles.checkoutBtn, { marginTop: 16 }]}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Ionicons name="lock-closed" size={16} color={COLORS.white} />
                <Text style={styles.checkoutBtnText}>
                  Place Order · {formatINR(totals.total)}
                </Text>
              </>
            )}
          </TouchableOpacity>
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
    alignItems: 'baseline',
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
  count: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
  },
  freeShipCard: {
    backgroundColor: COLORS.secondarySoft,
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  freeShipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  freeShipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(107,128,104,0.2)',
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: 3,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  thumb: {
    width: 78,
    height: 78,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  itemMeta: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 11,
    padding: 3,
    gap: 6,
  },
  stepBtn: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
    minWidth: 16,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkSoft,
    marginBottom: 8,
  },
  promoRow: {
    flexDirection: 'row',
    gap: 8,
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
  applyBtn: {
    backgroundColor: COLORS.ink,
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  applyText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13,
  },
  sumRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  sumLabel: {
    fontSize: 13,
    color: COLORS.inkSoft,
  },
  sumVal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  checkoutTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 12,
  },
  payRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  payChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  payChipActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  payText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  payTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  checkoutBtn: {
    marginTop: 14,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 90,
  },
  emptyCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 16,
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
  },
  primaryBtn: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 16,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14,
  },
  ghostBtn: {
    marginTop: 12,
    paddingVertical: 10,
  },
  ghostBtnText: {
    color: COLORS.inkSoft,
    fontWeight: '700',
    fontSize: 14,
  },
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingBottom: 80,
  },
  successIcon: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 16,
  },
  successCode: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 4,
  },
  successSub: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSoft,
    textAlign: 'center',
    marginTop: 8,
  },
  successCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  successRow: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
    textAlign: 'center',
  },
});
