import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CrochetArt from './CrochetArt';
import { COLORS, SHADOWS, formatINR } from '../theme';

const TAG_COLORS = {
  Bags: { bg: COLORS.lilacSoft, fg: COLORS.lilac },
  Flowers: { bg: COLORS.roseSoft, fg: COLORS.rose },
  Plushies: { bg: COLORS.peachSoft, fg: '#C77A48' },
  Wearables: { bg: COLORS.limeSoft, fg: '#5D7028' },
  'Home Decor': { bg: COLORS.mintSoft, fg: COLORS.mint },
  Keychains: { bg: COLORS.lilacSoft, fg: COLORS.lilac },
};

export default function ProductCard({
  product,
  isSaved,
  onPress,
  onToggleWishlist,
  onQuickAdd,
  width,
}) {
  const firstColor = product.colors?.[0];
  const tagTheme = TAG_COLORS[product.category] || { bg: COLORS.lilacSoft, fg: COLORS.lilac };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPress(product)}
      style={[styles.card, SHADOWS.card, width ? { width } : null]}
    >
      <View style={styles.artWrap}>
        <CrochetArt
          imageKey={product.image_key}
          imageUrl={product.image_url}
          tintColor={firstColor?.hex}
          borderRadius={20}
          style={styles.artBox}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onToggleWishlist(product.id)}
          style={styles.heartBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={16}
            color={isSaved ? COLORS.rose : COLORS.inkSoft}
          />
        </TouchableOpacity>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {product.made_to_order ? product.making_days : 'Ready'}
          </Text>
        </View>
      </View>

      <View style={styles.info}>
        <View style={styles.metaRow}>
          <View style={[styles.catPill, { backgroundColor: tagTheme.bg }]}>
            <Text style={[styles.category, { color: tagTheme.fg }]}>{product.category}</Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={11} color="#E6A93C" />
            <Text style={styles.ratingText}>{Number(product.rating).toFixed(1)}</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {product.name}
        </Text>

        {product.colors?.length > 0 && (
          <View style={styles.swatches}>
            {product.colors.slice(0, 4).map((c) => (
              <View
                key={c.name}
                style={[styles.swatchDot, { backgroundColor: c.hex }]}
              />
            ))}
          </View>
        )}

        <View style={styles.bottomRow}>
          <View style={styles.priceWrap}>
            <Text style={styles.price}>{formatINR(product.price)}</Text>
            {product.compare_price ? (
              <Text style={styles.comparePrice}>
                {formatINR(product.compare_price)}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onQuickAdd(product)}
            style={styles.addBtn}
          >
            <Ionicons name="add" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 9,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  artWrap: {
    position: 'relative',
  },
  artBox: {
    width: '100%',
    aspectRatio: 1,
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(28,26,30,0.82)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  info: {
    paddingTop: 9,
    paddingHorizontal: 3,
    paddingBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9,
  },
  category: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkSoft,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 5,
  },
  swatches: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 6,
  },
  swatchDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(28,26,30,0.14)',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
  },
  priceWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  comparePrice: {
    fontSize: 11,
    color: COLORS.muted,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: COLORS.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
