import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CrochetArt from './CrochetArt';
import PastelBackground from './PastelBackground';
import { COLORS, SHADOWS, formatINR } from '../theme';

export default function ProductDetailModal({
  visible,
  product,
  isSaved,
  onClose,
  onToggleWishlist,
  onAddToBag,
}) {
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState('Standard');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors?.[0] || { name: 'Cream', hex: '#C86D51' });
      setSelectedSize(product.sizes?.[0] || 'Standard');
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const discountPct = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <PastelBackground />
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Ionicons name="chevron-down" size={22} color={COLORS.ink} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Handmade Detail</Text>
          <TouchableOpacity onPress={() => onToggleWishlist(product.id)} style={styles.iconBtn}>
            <Ionicons
              name={isSaved ? 'heart' : 'heart-outline'}
              size={21}
              color={isSaved ? COLORS.primary : COLORS.ink}
            />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Art Hero */}
          <View style={styles.artContainer}>
            <CrochetArt
              imageKey={product.image_key}
              imageUrl={product.image_url}
              tintColor={selectedColor?.hex}
              borderRadius={26}
              style={styles.art}
            />
            <View style={styles.makerPill}>
              <Ionicons name="sparkles" size={12} color={COLORS.primary} />
              <Text style={styles.makerPillText}>
                {product.made_to_order
                  ? `Made to order · ${product.making_days}`
                  : 'Ready to ship today'}
              </Text>
            </View>
          </View>

          {/* Header info */}
          <View style={styles.section}>
            <View style={styles.catRow}>
              <Text style={styles.category}>{product.category}</Text>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={12} color={COLORS.accent} />
                <Text style={styles.ratingText}>
                  {Number(product.rating).toFixed(1)} ({product.review_count} reviews)
                </Text>
              </View>
            </View>

            <Text style={styles.title}>{product.name}</Text>

            <View style={styles.priceRow}>
              <Text style={styles.price}>{formatINR(product.price)}</Text>
              {product.compare_price ? (
                <Text style={styles.comparePrice}>{formatINR(product.compare_price)}</Text>
              ) : null}
              {discountPct > 0 ? (
                <View style={styles.offPill}>
                  <Text style={styles.offText}>{discountPct}% OFF</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.desc}>{product.description}</Text>
          </View>

          {/* Yarn Color Selector */}
          {product.colors?.length > 0 && (
            <View style={styles.section}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Yarn Color</Text>
                <Text style={styles.selectedVal}>{selectedColor?.name}</Text>
              </View>
              <View style={styles.colorRow}>
                {product.colors.map((c) => {
                  const active = selectedColor?.name === c.name;
                  return (
                    <TouchableOpacity
                      key={c.name}
                      onPress={() => setSelectedColor(c)}
                      style={[styles.colorChip, active && styles.colorChipActive]}
                    >
                      <View style={[styles.colorDot, { backgroundColor: c.hex }]} />
                      <Text style={[styles.colorText, active && styles.colorTextActive]}>
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.label}>Size / Option</Text>
              <View style={styles.sizeRow}>
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <TouchableOpacity
                      key={size}
                      onPress={() => setSelectedSize(size)}
                      style={[styles.sizeChip, active && styles.sizeChipActive]}
                    >
                      <Text style={[styles.sizeText, active && styles.sizeTextActive]}>
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Craft Info Cards */}
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <Ionicons name="leaf-outline" size={18} color={COLORS.secondary} />
              <Text style={styles.infoCardTitle}>Yarn</Text>
              <Text style={styles.infoCardBody}>{product.yarn_type}</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons name="water-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoCardTitle}>Care</Text>
              <Text style={styles.infoCardBody}>{product.care_note}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Sticky Bottom Bar */}
        <View style={[styles.footer, SHADOWS.floating]}>
          <View style={styles.stepper}>
            <TouchableOpacity
              onPress={() => setQty((q) => Math.max(1, q - 1))}
              style={styles.stepBtn}
            >
              <Ionicons name="remove" size={18} color={COLORS.ink} />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{qty}</Text>
            <TouchableOpacity
              onPress={() => setQty((q) => Math.min(10, q + 1))}
              style={styles.stepBtn}
            >
              <Ionicons name="add" size={18} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              onAddToBag({
                product_id: product.id,
                quantity: qty,
                selected_color: selectedColor?.name || 'Cream',
                selected_size: selectedSize || 'Standard',
              });
              onClose();
            }}
            style={styles.ctaBtn}
          >
            <Ionicons name="bag-handle" size={18} color={COLORS.white} />
            <Text style={styles.ctaText}>
              Add to Bag · {formatINR(product.price * qty)}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    backgroundColor: '#F4EEF6',
  },
  safe: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  topTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  artContainer: {
    position: 'relative',
    marginTop: 6,
  },
  art: {
    width: '100%',
    aspectRatio: 1.08,
  },
  makerPill: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  makerPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  section: {
    marginTop: 18,
  },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 6,
    letterSpacing: -0.3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 8,
  },
  price: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
  },
  comparePrice: {
    fontSize: 15,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
  },
  offPill: {
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  offText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  desc: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.inkSoft,
    marginTop: 10,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 9,
  },
  selectedVal: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
    marginBottom: 9,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  colorChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(45,33,27,0.18)',
  },
  colorText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  colorTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  sizeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizeChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sizeChipActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  sizeText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  sizeTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  infoCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  infoCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 2,
  },
  infoCardBody: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.inkSoft,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 16,
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 6,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  ctaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 16,
  },
  ctaText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
