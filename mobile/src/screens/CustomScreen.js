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

const ITEM_TYPES = ['Bag', 'Bouquet', 'Plushie', 'Cardigan', 'Blanket', 'Home Decor', 'Keychain'];
const YARN_TYPES = ['Cotton', 'Milk Cotton', 'Velvet', 'Wool Blend'];
const YARN_PALETTE = [
  { name: 'Cream', hex: '#F1E8DC' },
  { name: 'Terracotta', hex: '#C86D51' },
  { name: 'Sage', hex: '#6B8068' },
  { name: 'Blush', hex: '#D89A91' },
  { name: 'Mustard', hex: '#D4A14E' },
  { name: 'Cocoa', hex: '#8B624B' },
  { name: 'Lavender', hex: '#B4A3C7' },
  { name: 'Slate Blue', hex: '#7C93AA' },
];

export default function CustomScreen({ customOrders, onSubmitCustom, onNotify }) {
  const [itemType, setItemType] = useState('Bouquet');
  const [yarnType, setYarnType] = useState('Milk Cotton');
  const [selectedColors, setSelectedColors] = useState(['#D89A91', '#F1E8DC']);
  const [sizeDetails, setSizeDetails] = useState('');
  const [budget, setBudget] = useState('1200');
  const [neededBy, setNeededBy] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleColor = (hex) => {
    setSelectedColors((prev) => {
      if (prev.includes(hex)) return prev.filter((c) => c !== hex);
      if (prev.length >= 3) {
        onNotify?.('Pick up to 3 yarn colors', 'info');
        return prev;
      }
      return [...prev, hex];
    });
  };

  const handleSubmit = async () => {
    if (!customerName.trim() || phone.trim().length < 8) {
      onNotify?.('Please enter your name and valid phone number', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitCustom({
        customer_name: customerName.trim(),
        phone: phone.trim(),
        item_type: itemType,
        yarn_type: yarnType,
        colors: selectedColors,
        size_details: sizeDetails.trim() || 'Standard handmade size',
        budget: Math.max(100, parseInt(budget, 10) || 1200),
        needed_by: neededBy.trim() || 'Flexible',
        notes: notes.trim(),
      });
      setSizeDetails('');
      setNeededBy('');
      setNotes('');
      setCustomerName('');
      setPhone('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={styles.pill}>
          <Ionicons name="color-wand" size={12} color={COLORS.secondary} />
          <Text style={styles.pillText}>BESPOKE STUDIO</Text>
        </View>
        <Text style={styles.title}>Custom Crosia Order</Text>
        <Text style={styles.subtitle}>
          Have a Pinterest idea or dream color combo? Tell us your details and we will handcraft it just for you.
        </Text>
      </View>

      <View style={[styles.card, SHADOWS.card]}>
        {/* Item Type */}
        <Text style={styles.label}>1. What should we stitch?</Text>
        <View style={styles.chipWrap}>
          {ITEM_TYPES.map((t) => {
            const active = itemType === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setItemType(t)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Yarn Feel */}
        <Text style={[styles.label, styles.mt]}>2. Preferred yarn</Text>
        <View style={styles.chipWrap}>
          {YARN_TYPES.map((y) => {
            const active = yarnType === y;
            return (
              <TouchableOpacity
                key={y}
                onPress={() => setYarnType(y)}
                style={[styles.chip, active && styles.chipSageActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{y}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Color Palette */}
        <Text style={[styles.label, styles.mt]}>
          3. Choose yarn colors ({selectedColors.length}/3)
        </Text>
        <View style={styles.paletteRow}>
          {YARN_PALETTE.map((c) => {
            const active = selectedColors.includes(c.hex);
            return (
              <TouchableOpacity
                key={c.hex}
                onPress={() => toggleColor(c.hex)}
                style={styles.swatchItem}
              >
                <View
                  style={[
                    styles.swatchCircle,
                    { backgroundColor: c.hex },
                    active && styles.swatchCircleActive,
                  ]}
                >
                  {active && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={c.hex === '#F1E8DC' ? COLORS.ink : COLORS.white}
                    />
                  )}
                </View>
                <Text style={styles.swatchName}>{c.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Size & Budget */}
        <View style={[styles.row, styles.mt]}>
          <View style={styles.flex}>
            <Text style={styles.label}>Size / Details</Text>
            <TextInput
              value={sizeDetails}
              onChangeText={setSizeDetails}
              placeholder="e.g. 7 stems or Medium"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
          </View>
          <View style={styles.budgetBox}>
            <Text style={styles.label}>Budget (₹)</Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
              placeholder="1200"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
          </View>
        </View>

        {/* Date */}
        <Text style={[styles.label, styles.mt]}>Needed by date (optional)</Text>
        <TextInput
          value={neededBy}
          onChangeText={setNeededBy}
          placeholder="e.g. 14 Feb 2027"
          placeholderTextColor={COLORS.muted}
          style={styles.input}
        />

        {/* Name & Phone */}
        <View style={[styles.row, styles.mt]}>
          <View style={styles.flex}>
            <Text style={styles.label}>Your Name *</Text>
            <TextInput
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Full name"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
          </View>
          <View style={styles.flex}>
            <Text style={styles.label}>Phone / WhatsApp *</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="9876543210"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
          </View>
        </View>

        {/* Notes */}
        <Text style={[styles.label, styles.mt]}>Design notes / gift message</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Describe pattern, ribbon, name tag, or inspiration..."
          placeholderTextColor={COLORS.muted}
          multiline
          style={[styles.input, styles.textArea]}
        />

        <TouchableOpacity
          activeOpacity={0.9}
          disabled={submitting}
          onPress={handleSubmit}
          style={styles.submitBtn}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="paper-plane" size={16} color={COLORS.white} />
              <Text style={styles.submitText}>Send Custom Request</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Recent Requests */}
      <Text style={styles.sectionTitle}>Recent Custom Requests ({customOrders.length})</Text>
      {customOrders.map((req) => (
        <View key={req.id} style={[styles.reqCard, SHADOWS.card]}>
          <View style={styles.reqTop}>
            <View>
              <Text style={styles.reqCode}>{req.request_code} · {req.item_type}</Text>
              <Text style={styles.reqName}>{req.customer_name}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{req.status}</Text>
            </View>
          </View>
          <Text style={styles.reqMeta}>
            {req.yarn_type} · {req.size_details} · Est. {formatINR(req.budget)}
          </Text>
          {req.colors?.length > 0 && (
            <View style={styles.reqColors}>
              {req.colors.map((hex, i) => (
                <View key={`${hex}-${i}`} style={[styles.miniDot, { backgroundColor: hex }]} />
              ))}
              <Text style={styles.neededText}>Needed: {req.needed_by}</Text>
            </View>
          )}
          {req.notes ? <Text style={styles.reqNotes}>"{req.notes}"</Text> : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingBottom: 112,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 14,
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.secondary,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.inkSoft,
    marginTop: 5,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 8,
  },
  mt: {
    marginTop: 15,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipSageActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  chipTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatchItem: {
    width: '21%',
    alignItems: 'center',
    gap: 4,
  },
  swatchCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: 'rgba(45,33,27,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchCircleActive: {
    borderWidth: 3,
    borderColor: COLORS.ink,
  },
  swatchName: {
    fontSize: 10,
    color: COLORS.inkSoft,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  budgetBox: {
    width: 104,
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.ink,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  submitBtn: {
    marginTop: 18,
    backgroundColor: COLORS.ink,
    height: 48,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 22,
    marginBottom: 10,
  },
  reqCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reqTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  reqCode: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  reqName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
  },
  reqMeta: {
    fontSize: 12,
    color: COLORS.inkSoft,
    marginTop: 6,
  },
  reqColors: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  miniDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(45,33,27,0.18)',
  },
  neededText: {
    fontSize: 11,
    color: COLORS.muted,
    marginLeft: 4,
  },
  reqNotes: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.muted,
    marginTop: 6,
  },
});
