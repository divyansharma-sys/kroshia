import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import { COLORS, SHADOWS, formatINR } from '../theme';

const STEPS = ['Placed', 'Stitching', 'Quality Check', 'Shipped', 'Delivered'];

export default function OrdersScreen({
  orders,
  products,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
  onNavigate,
}) {
  const [section, setSection] = useState('orders'); // 'orders' | 'wishlist'
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          {section === 'orders' ? 'My Orders' : 'Saved Items'}
        </Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>
            {section === 'orders' ? orders.length : savedProducts.length}
          </Text>
        </View>
      </View>

      {/* Buyer-only Switch */}
      <View style={styles.switcher}>
        <TouchableOpacity
          onPress={() => setSection('orders')}
          style={[styles.switchBtn, section === 'orders' && styles.switchActive]}
        >
          <Ionicons
            name="cube-outline"
            size={15}
            color={section === 'orders' ? COLORS.white : COLORS.inkSoft}
          />
          <Text style={[styles.switchText, section === 'orders' && styles.switchTextActive]}>
            Track Orders
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSection('wishlist')}
          style={[styles.switchBtn, section === 'wishlist' && styles.switchActive]}
        >
          <Ionicons
            name="heart-outline"
            size={15}
            color={section === 'wishlist' ? COLORS.white : COLORS.inkSoft}
          />
          <Text style={[styles.switchText, section === 'wishlist' && styles.switchTextActive]}>
            Wishlist ({savedProducts.length})
          </Text>
        </TouchableOpacity>
      </View>

      {section === 'orders' ? (
        orders.length === 0 ? (
          <View style={[styles.emptyCard, SHADOWS.card]}>
            <View style={styles.emptyIcon}>
              <Ionicons name="bag-handle-outline" size={30} color={COLORS.lilac} />
            </View>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptySub}>
              Explore handmade crosia bags, bouquets & plushies to place your first order!
            </Text>
            <TouchableOpacity onPress={() => onNavigate('Shop')} style={styles.ctaBtn}>
              <Text style={styles.ctaText}>Browse Collection</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((order) => {
            const currentIdx = Math.max(0, STEPS.indexOf(order.status));
            return (
              <View key={order.id} style={[styles.orderCard, SHADOWS.card]}>
                <View style={styles.orderTop}>
                  <View>
                    <View style={styles.codePill}>
                      <Text style={styles.orderCode}>{order.order_code}</Text>
                    </View>
                    <Text style={styles.orderStatusTitle}>{order.status}</Text>
                  </View>
                  <Text style={styles.orderTotal}>{formatINR(order.total)}</Text>
                </View>

                {/* Cute pastel progress timeline */}
                <View style={styles.timeline}>
                  {STEPS.map((step, idx) => {
                    const done = idx <= currentIdx;
                    return (
                      <View key={step} style={styles.stepCol}>
                        <View style={[styles.stepDot, done && styles.stepDotDone]} />
                        <Text
                          style={[styles.stepLabel, done && styles.stepLabelDone]}
                          numberOfLines={1}
                        >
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

                <View style={styles.footerRow}>
                  <Ionicons name="location-outline" size={13} color={COLORS.muted} />
                  <Text style={styles.addrLine} numberOfLines={1}>
                    {order.address}, {order.city} - {order.pincode}
                  </Text>
                </View>
              </View>
            );
          })
        )
      ) : savedProducts.length === 0 ? (
        <View style={[styles.emptyCard, SHADOWS.card]}>
          <View style={[styles.emptyIcon, { backgroundColor: COLORS.roseSoft }]}>
            <Ionicons name="heart-outline" size={30} color={COLORS.rose} />
          </View>
          <Text style={styles.emptyTitle}>No saved items yet</Text>
          <Text style={styles.emptySub}>
            Tap the heart icon on any crosia piece to save it here for later.
          </Text>
          <TouchableOpacity onPress={() => onNavigate('Shop')} style={styles.ctaBtn}>
            <Text style={styles.ctaText}>Explore Shop</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.wishList}>
          {savedProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              isSaved
              onPress={onOpenProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
              width="48%"
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingBottom: 118,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.5,
  },
  countPill: {
    backgroundColor: COLORS.lime,
    minWidth: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 9,
  },
  countText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 22,
    padding: 5,
    marginBottom: 16,
    gap: 6,
  },
  switchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 18,
  },
  switchActive: {
    backgroundColor: COLORS.obsidian,
  },
  switchText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.inkSoft,
  },
  switchTextActive: {
    color: COLORS.white,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  codePill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.lilacSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9,
  },
  orderCode: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.lilac,
  },
  orderStatusTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 5,
  },
  orderTotal: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.obsidian,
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
    gap: 5,
  },
  stepDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceAlt,
  },
  stepDotDone: {
    backgroundColor: COLORS.lime,
    borderWidth: 2,
    borderColor: COLORS.obsidian,
  },
  stepLabel: {
    fontSize: 9.5,
    color: COLORS.muted,
    fontWeight: '600',
  },
  stepLabelDone: {
    color: COLORS.obsidian,
    fontWeight: '700',
  },
  orderItems: {
    marginTop: 12,
    gap: 3,
  },
  itemLine: {
    fontSize: 12.5,
    color: COLORS.inkSoft,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
  },
  addrLine: {
    flex: 1,
    fontSize: 11.5,
    color: COLORS.muted,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 26,
    padding: 28,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: COLORS.lilacSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 14,
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
  },
  ctaBtn: {
    marginTop: 16,
    backgroundColor: COLORS.obsidian,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 16,
  },
  ctaText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13.5,
  },
  wishList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
});
