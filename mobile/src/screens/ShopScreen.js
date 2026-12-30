import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import { COLORS, SHADOWS } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

const SORTS = [
  { key: 'popular', label: 'Popular' },
  { key: 'price_asc', label: 'Price: Low' },
  { key: 'price_desc', label: 'Price: High' },
  { key: 'newest', label: 'Newest' },
];

export default function ShopScreen({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onQuickAdd,
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory && selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') list.sort((a, b) => b.id - a.id);
    else list.sort((a, b) => b.rating * b.review_count - a.rating * a.review_count);
    return list;
  }, [products, selectedCategory, search, sort]);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>Shop Crosia</Text>
        <Text style={styles.count}>{filtered.length} items</Text>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchBox, SHADOWS.card]}>
        <Ionicons name="search" size={18} color={COLORS.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search bags, roses, plushies, hats..."
          placeholderTextColor={COLORS.muted}
          style={styles.input}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipScroll}
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => onSelectCategory(cat)}
              style={[styles.catChip, active && styles.catChipActive]}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Sort Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortScroll}
      >
        {SORTS.map((s) => {
          const active = sort === s.key;
          return (
            <TouchableOpacity
              key={s.key}
              onPress={() => setSort(s.key)}
              style={[styles.sortChip, active && styles.sortChipActive]}
            >
              <Text style={[styles.sortText, active && styles.sortTextActive]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Grid */}
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={40} color={COLORS.muted} />
          <Text style={styles.emptyTitle}>No crosia pieces found</Text>
          <Text style={styles.emptySub}>Try another keyword or clear your filter.</Text>
          <TouchableOpacity
            onPress={() => {
              setSearch('');
              onSelectCategory('All');
            }}
            style={styles.resetBtn}
          >
            <Text style={styles.resetText}>Show All Items</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.grid}>
          {filtered.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              isSaved={wishlistIds.includes(item.id)}
              onPress={onOpenProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
              width={CARD_WIDTH}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 112,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginHorizontal: 18,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
  },
  chipScroll: {
    paddingHorizontal: 18,
    paddingTop: 14,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  catText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  catTextActive: {
    color: COLORS.white,
  },
  sortScroll: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceWarm,
  },
  sortChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: '#E5BFB1',
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
  },
  sortTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 18,
    gap: 12,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  resetText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 13,
  },
});
