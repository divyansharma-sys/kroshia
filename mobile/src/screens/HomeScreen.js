import React from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CuteTeddyHeroArt } from '../components/CrochetArt';
import ProductCard from '../components/ProductCard';
import { COLORS, SHADOWS } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

export default function HomeScreen({
  products,
  categories,
  wishlistIds,
  connected,
  refreshing,
  onRefresh,
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
  onSelectCategory,
  onNavigate,
}) {
  const featured = products.filter((p) => p.is_featured);
  const gridItems = products.slice(0, 6);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.obsidian} />
      }
    >
      {/* Cute Greeting Header (Matches reference layout) */}
      <View style={styles.header}>
        <View style={styles.avatarRow}>
          <View style={styles.avatarCircle}>
            <Ionicons name="sparkles" size={18} color={COLORS.lilac} />
          </View>
          <View>
            <View style={styles.brandRow}>
              <Text style={styles.greeting}>Good Morning</Text>
              <View style={[styles.liveDot, { backgroundColor: connected ? COLORS.mint : COLORS.lime }]} />
            </View>
            <Text style={styles.subBrand}>Kroshia Studio</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onNavigate('Custom')}
            style={[styles.darkCircleBtn, SHADOWS.card]}
          >
            <Ionicons name="add" size={21} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onNavigate('Shop')}
            style={[styles.whiteCircleBtn, SHADOWS.card]}
          >
            <Ionicons name="search-outline" size={19} color={COLORS.ink} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Big Friendly Headline */}
      <Text style={styles.headline}>
        Handmade Crosia,{'\n'}Made With Love
      </Text>

      {/* Signature Obsidian Hero Card with Cute Teddy & Flowers */}
      <View style={[styles.heroCard, SHADOWS.soft]}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroBadgeRow}>
            <Ionicons name="flower" size={14} color={COLORS.lime} />
            <Text style={styles.heroLabel}>Kroshia Craft Studio</Text>
          </View>
          <View style={styles.heroCodePill}>
            <Text style={styles.heroCodeText}>STITCH10</Text>
          </View>
        </View>

        <View style={styles.heroMainRow}>
          <View style={styles.heroLeftInfo}>
            <Text style={styles.heroCardTitle}>Cute, cozy &{'\n'}100% handmade</Text>
            <View style={styles.heroMiniStats}>
              <View style={styles.miniStatPill}>
                <Ionicons name="sparkles" size={11} color={COLORS.lime} />
                <Text style={styles.miniStatText}>{products.length} items</Text>
              </View>
              <View style={styles.miniStatPill}>
                <Ionicons name="star" size={11} color="#F2C86B" />
                <Text style={styles.miniStatText}>4.9</Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => onNavigate('Shop')}
              style={styles.heroShopBtn}
            >
              <Text style={styles.heroShopText}>Shop Now</Text>
              <Ionicons name="arrow-forward" size={14} color={COLORS.obsidian} />
            </TouchableOpacity>
          </View>

          <View style={styles.teddyWrap}>
            <CuteTeddyHeroArt width={142} height={142} />
          </View>
        </View>
      </View>

      {/* Cute Category Filter Pills (matches lime / white pill style) */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Collections</Text>
        <TouchableOpacity onPress={() => onNavigate('Shop')}>
          <Text style={styles.seeAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catScroll}
      >
        {categories.map((cat, idx) => {
          const isFirst = idx === 0;
          const count =
            cat === 'All'
              ? products.length
              : products.filter((p) => p.category === cat).length;
          return (
            <TouchableOpacity
              key={cat}
              activeOpacity={0.85}
              onPress={() => {
                onSelectCategory(cat);
                onNavigate('Shop');
              }}
              style={[
                styles.catPill,
                SHADOWS.card,
                isFirst && styles.catPillLime,
              ]}
            >
              <View style={[styles.catCountCircle, isFirst && styles.catCountCircleDark]}>
                <Text style={[styles.catCountText, isFirst && { color: COLORS.white }]}>
                  {count}
                </Text>
              </View>
              <Text style={[styles.catText, isFirst && styles.catTextDark]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Featured Carousel */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Signature Stitches</Text>
        <TouchableOpacity onPress={() => onNavigate('Shop')}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
      >
        {featured.map((item) => (
          <ProductCard
            key={item.id}
            product={item}
            isSaved={wishlistIds.includes(item.id)}
            onPress={onOpenProduct}
            onToggleWishlist={onToggleWishlist}
            onQuickAdd={onQuickAdd}
            width={176}
          />
        ))}
      </ScrollView>

      {/* Cute Custom Order White Card with Lilac Pill */}
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => onNavigate('Custom')}
        style={[styles.customBanner, SHADOWS.card]}
      >
        <View style={styles.customLeft}>
          <View style={styles.customTagPill}>
            <Text style={styles.customTagText}>• Custom Order</Text>
          </View>
          <Text style={styles.customTitle}>Design your dream crosia piece</Text>
          <Text style={styles.customSub}>
            Pick yarn colors, size & budget — made just for you!
          </Text>
        </View>
        <View style={styles.customArrowBtn}>
          <Ionicons name="arrow-up-outline" size={18} color={COLORS.ink} style={{ transform: [{ rotate: '45deg' }] }} />
        </View>
      </TouchableOpacity>

      {/* Curated Grid */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Handmade For You</Text>
        <TouchableOpacity onPress={() => onNavigate('Shop')}>
          <Text style={styles.seeAll}>Browse {products.length}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {gridItems.map((item) => (
          <ProductCard
            key={item.id}
            product={item}
            isSaved={wishlistIds.includes(item.id)}
            onPress={onOpenProduct}
            onToggleWishlist={onToggleWishlist}
            onQuickAdd={onQuickAdd}
            width={GRID_CARD_WIDTH}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 118,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 8,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.lilacSoft,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greeting: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  subBrand: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  darkCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whiteCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.7,
    paddingHorizontal: 18,
    marginTop: 10,
    marginBottom: 16,
  },
  heroCard: {
    marginHorizontal: 18,
    borderRadius: 28,
    backgroundColor: COLORS.obsidian,
    padding: 18,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '700',
  },
  heroCodePill: {
    backgroundColor: 'rgba(201,218,130,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  heroCodeText: {
    color: COLORS.lime,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeftInfo: {
    flex: 1,
    paddingRight: 4,
  },
  heroCardTitle: {
    color: COLORS.white,
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroMiniStats: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 11,
  },
  miniStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  miniStatText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  heroShopBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    backgroundColor: COLORS.lime,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 16,
  },
  heroShopText: {
    color: COLORS.obsidian,
    fontSize: 12.5,
    fontWeight: '800',
  },
  teddyWrap: {
    marginRight: -8,
    marginBottom: -10,
    marginTop: -6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 22,
    marginBottom: 11,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkSoft,
  },
  catScroll: {
    paddingHorizontal: 18,
    paddingBottom: 4,
    gap: 9,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 6,
    paddingRight: 15,
    paddingVertical: 6,
    borderRadius: 24,
    backgroundColor: COLORS.white,
  },
  catPillLime: {
    backgroundColor: COLORS.lime,
  },
  catCountCircle: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  catCountCircleDark: {
    backgroundColor: COLORS.obsidian,
  },
  catCountText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  catText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.inkSoft,
  },
  catTextDark: {
    color: COLORS.obsidian,
  },
  carousel: {
    paddingHorizontal: 18,
    gap: 12,
  },
  customBanner: {
    marginHorizontal: 18,
    marginTop: 22,
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customLeft: {
    flex: 1,
  },
  customTagPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.lilacSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 7,
  },
  customTagText: {
    color: COLORS.lilac,
    fontSize: 10.5,
    fontWeight: '800',
  },
  customTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  customSub: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.muted,
    marginTop: 3,
  },
  customArrowBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 18,
    gap: 12,
  },
});
