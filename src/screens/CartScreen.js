import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

export default function CartScreen({ navigation }) {
  const { items, changeQuantity, removeItem, total, count } = useCart();
  const insets = useSafeAreaInsets();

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
          <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {items.map((item) => (
              <View key={item.id} style={styles.card}>
                <Image source={{ uri: item.product.image }} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.meta}>
                    ไซส์ {item.size}
                    {item.color ? ` · สี ${item.color}` : ''}
                  </Text>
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
            ))}
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <View style={styles.summary}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>จำนวน</Text>
                <Text style={styles.totalMeta}>{count} ชิ้น</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>ราคารวม</Text>
                <Text style={styles.totalValue}>{formatPrice(total)}</Text>
              </View>
            </View>
            <Pressable style={styles.checkout} onPress={() => navigation.navigate('Checkout')}>
              <Ionicons name="card-outline" size={18} color={colors.white} />
              <Text style={styles.checkoutText}>ไปหน้าชำระเงิน</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, gap: 12, width: '100%', maxWidth: 760, alignSelf: 'center' },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    padding: 12,
    gap: 12,
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  image: { width: 96, height: 116, borderRadius: 14, backgroundColor: '#E7EEF4' },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.navy },
  meta: { marginTop: 4, fontSize: 13, color: colors.muted },
  price: { marginTop: 6, fontSize: 15, fontWeight: '800', color: colors.navy },
  actions: {
    marginTop: 12,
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
  step: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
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
});
