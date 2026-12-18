import { useContext, useMemo, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { SIZES } from '../data/products';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

const FALLBACK_COLORS = [
  { name: 'กรมท่า', hex: '#0F2942' },
  { name: 'ไอวอรี', hex: '#F4F1EA' },
  { name: 'แดงอ่อน', hex: '#D95360' },
  { name: 'เบจ', hex: '#C4B7A6' },
];

export default function CartScreen({ navigation }) {
  const {
    items,
    selectedItems,
    selectedTotal,
    selectedCount,
    allSelected,
    changeQuantity,
    toggleSelectItem,
    toggleSelectAll,
    updateItemOptions,
    removeItem,
  } = useCart();
  const { findProduct } = useContext(AuthContext);
  const insets = useSafeAreaInsets();

  const [editingItem, setEditingItem] = useState(null);
  const [draftColor, setDraftColor] = useState('');
  const [draftSize, setDraftSize] = useState('');
  const [draftImage, setDraftImage] = useState('');

  const catalogProduct = useMemo(
    () => (editingItem ? findProduct(editingItem.product.id) || editingItem.product : null),
    [editingItem, findProduct]
  );

  const editColors = useMemo(() => {
    if (!catalogProduct) return [];
    if (Array.isArray(catalogProduct.colors) && catalogProduct.colors.length > 0) {
      return catalogProduct.colors;
    }
    return FALLBACK_COLORS.map((c) => ({ ...c, image: catalogProduct.image }));
  }, [catalogProduct]);

  const editSizes = useMemo(() => {
    if (!catalogProduct) return SIZES;
    if (Array.isArray(catalogProduct.sizes) && catalogProduct.sizes.length > 0) {
      return catalogProduct.sizes;
    }
    return SIZES;
  }, [catalogProduct]);

  const openEditor = (item) => {
    setEditingItem(item);
    setDraftSize(item.size || 'M');
    setDraftColor(item.color || '');
    setDraftImage(item.product.image || '');
  };

  const saveEdit = () => {
    if (!editingItem) return;
    updateItemOptions(editingItem.id, draftSize, draftColor, draftImage);
    setEditingItem(null);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) return;
    navigation.navigate('Checkout', {
      checkoutItems: selectedItems,
      checkoutTotal: selectedTotal,
    });
  };

  return (
    <View style={styles.screen}>
      <Header title="ตะกร้าสินค้า" onBack={() => navigation.goBack()} />
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={42} color={colors.faint} />
          <Text style={styles.emptyTitle}>ตะกร้าว่างอยู่</Text>
          <Text style={styles.emptyText}>เลือกสินค้าจากหน้าแรก แล้วกลับมาชำระเงินได้ที่นี่</Text>
          <Pressable style={styles.shopButton} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.shopText}>ไปเลือกสินค้า</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.selectAllBar}>
            <Pressable style={styles.selectAllBtn} onPress={toggleSelectAll}>
              <Ionicons
                name={allSelected ? 'checkbox' : 'square-outline'}
                size={22}
                color={allSelected ? colors.navy : colors.faint}
              />
              <Text style={styles.selectAllText}>
                {allSelected ? 'ยกเลิกทั้งหมด' : 'เลือกทั้งหมด'} ({items.length} รายการ)
              </Text>
            </Pressable>
            <Text style={styles.selectedHint}>เลือกสั่งซื้อ {selectedItems.length} รายการ</Text>
          </View>

          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {items.map((item) => {
              const isSelected = item.selected !== false;
              return (
                <View key={item.id} style={[styles.card, !isSelected && styles.cardDim]}>
                  <Pressable
                    style={styles.checkbox}
                    onPress={() => toggleSelectItem(item.id)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={isSelected ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={isSelected ? colors.navy : colors.faint}
                    />
                  </Pressable>

                  <Image source={{ uri: item.product.image }} style={styles.image} />

                  <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={2}>
                      {item.product.name}
                    </Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.meta}>
                        ไซส์ {item.size}
                        {item.color ? ` · สี ${item.color}` : ''}
                      </Text>
                      <Pressable style={styles.editOptBtn} onPress={() => openEditor(item)}>
                        <Ionicons name="create-outline" size={13} color={colors.navy} />
                        <Text style={styles.editOptText}>แก้ไขตัวเลือก</Text>
                      </Pressable>
                    </View>
                    <Text style={styles.price}>{formatPrice(item.product.price)}</Text>
                    <View style={styles.actions}>
                      <View style={styles.stepper}>
                        <Pressable
                          onPress={() => changeQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          style={[styles.step, item.quantity <= 1 && styles.stepDisabled]}
                        >
                          <Ionicons
                            name="remove"
                            size={16}
                            color={item.quantity <= 1 ? colors.faint : colors.navy}
                          />
                        </Pressable>
                        <Text style={styles.qty}>{item.quantity}</Text>
                        <Pressable onPress={() => changeQuantity(item.id, 1)} style={styles.step}>
                          <Ionicons name="add" size={16} color={colors.navy} />
                        </Pressable>
                      </View>
                      <Pressable onPress={() => removeItem(item.id)} hitSlop={8} style={styles.removeBtn}>
                        <Ionicons name="trash-outline" size={16} color={colors.accent} />
                        <Text style={styles.remove}>ลบ</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <View style={styles.summary}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>สินค้าที่เลือก</Text>
                <Text style={styles.totalMeta}>{selectedCount} ชิ้น</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>ยอดรวมที่เลือก</Text>
                <Text style={styles.totalValue}>{formatPrice(selectedTotal)}</Text>
              </View>
            </View>
            <Pressable
              style={[styles.checkout, selectedItems.length === 0 && styles.checkoutDisabled]}
              disabled={selectedItems.length === 0}
              onPress={handleCheckout}
            >
              <Ionicons name="card-outline" size={18} color={colors.white} />
              <Text style={styles.checkoutText}>
                {selectedItems.length === 0
                  ? 'กรุณาติ๊กเลือกสินค้าอย่างน้อย 1 ชิ้น'
                  : `ไปหน้าชำระเงิน (${selectedItems.length} รายการ)`}
              </Text>
            </Pressable>
          </View>
        </>
      )}

      <Modal
        visible={Boolean(editingItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingItem(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setEditingItem(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>แก้ไขสีและไซส์</Text>
              <Pressable onPress={() => setEditingItem(null)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>

            {catalogProduct ? (
              <>
                <Text style={styles.modalProductName}>{catalogProduct.name}</Text>

                <Text style={styles.modalSection}>เลือกสี</Text>
                <View style={styles.optionWrap}>
                  {editColors.map((c, idx) => {
                    const active = draftColor === c.name;
                    return (
                      <Pressable
                        key={`${c.name}-${idx}`}
                        style={[styles.colorChip, active && styles.colorChipActive]}
                        onPress={() => {
                          setDraftColor(c.name);
                          if (c.image) setDraftImage(c.image);
                        }}
                      >
                        <View style={[styles.swatch, { backgroundColor: c.hex }]} />
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>
                          {c.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.modalSection}>เลือกไซส์</Text>
                <View style={styles.optionWrap}>
                  {editSizes.map((s) => {
                    const active = draftSize === s;
                    return (
                      <Pressable
                        key={s}
                        style={[styles.sizeChip, active && styles.sizeChipActive]}
                        onPress={() => setDraftSize(s)}
                      >
                        <Text style={[styles.sizeChipText, active && styles.sizeChipTextActive]}>
                          {s}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable style={styles.saveEditBtn} onPress={saveEdit}>
                  <Text style={styles.saveEditText}>บันทึกการเปลี่ยนแปลง</Text>
                </Pressable>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  selectAllBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  selectAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  selectAllText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  selectedHint: { fontSize: 12, fontWeight: '700', color: colors.accent },
  list: { padding: 16, gap: 12, width: '100%', maxWidth: 760, alignSelf: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    padding: 12,
    gap: 10,
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardDim: { opacity: 0.72 },
  checkbox: { paddingRight: 2 },
  image: { width: 86, height: 106, borderRadius: 14, backgroundColor: '#E7EEF4' },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.navy },
  metaRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  meta: { fontSize: 12, color: colors.muted },
  editOptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  editOptText: { fontSize: 11, fontWeight: '700', color: colors.navy },
  price: { marginTop: 6, fontSize: 15, fontWeight: '800', color: colors.navy },
  actions: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    overflow: 'hidden',
  },
  step: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  stepDisabled: { backgroundColor: colors.bg },
  qty: { minWidth: 24, textAlign: 'center', fontSize: 14, fontWeight: '800', color: colors.navy },
  removeBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  remove: { fontSize: 13, color: colors.accent, fontWeight: '700' },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 16,
    paddingTop: 14,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  summary: {
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    gap: 6,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14, color: colors.muted },
  totalMeta: { fontSize: 14, fontWeight: '700', color: colors.navy },
  totalValue: { fontSize: 22, fontWeight: '800', color: colors.navy },
  checkout: {
    backgroundColor: colors.navy,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  checkoutDisabled: { backgroundColor: colors.faint },
  checkoutText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.navy },
  emptyText: { fontSize: 14, lineHeight: 21, textAlign: 'center', color: colors.muted },
  shopButton: {
    marginTop: 12,
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopText: { color: colors.white, fontWeight: '800' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalProductName: { fontSize: 14, fontWeight: '700', color: colors.muted },
  modalSection: { fontSize: 13, fontWeight: '800', color: colors.navy, marginTop: 4 },
  optionWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: colors.bg,
  },
  colorChipActive: { borderColor: colors.navy, backgroundColor: colors.surface, borderWidth: 1.5 },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipText: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  chipTextActive: { color: colors.navy, fontWeight: '800' },
  sizeChip: {
    minWidth: 48,
    paddingHorizontal: 12,
    height: 38,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  sizeChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  sizeChipText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  sizeChipTextActive: { color: colors.white },
  saveEditBtn: {
    marginTop: 8,
    backgroundColor: colors.navy,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveEditText: { color: colors.white, fontWeight: '800', fontSize: 14 },
});
