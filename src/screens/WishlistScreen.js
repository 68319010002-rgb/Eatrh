import { useContext, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getCategoryLabel } from '../data/products';
import { Header } from '../components/Header';
import { CartButton } from '../components/CartButton';
import { colors, formatPrice } from '../theme';

export default function WishlistScreen({ navigation }) {
  const { wishlist, catalog, removeFromWishlist } = useContext(AuthContext);
  const { addItem } = useCart();
  const insets = useSafeAreaInsets();
  const [toastText, setToastText] = useState('');

  const favoriteProducts = useMemo(
    () =>
      wishlist
        .map((id) => catalog.find((item) => item.id === id))
        .filter(Boolean),
    [wishlist, catalog]
  );

  const handleAddToCart = async (product) => {
    const defaultSize =
      Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.sizes.includes('M')
          ? 'M'
          : product.sizes[0]
        : 'M';
    const defaultColor =
      Array.isArray(product.colors) && product.colors.length > 0
        ? product.colors[0].name
        : '';
    addItem(product, defaultSize, defaultColor);
    await removeFromWishlist(product.id);
    setToastText(`เพิ่ม “${product.name}” ลงตะกร้าและนำออกจากรายการถูกใจแล้ว`);
    setTimeout(() => setToastText(''), 2400);
  };

  return (
    <View style={styles.screen}>
      <Header
        title="สินค้าที่ถูกใจ"
        onBack={() => navigation.goBack()}
        right={<CartButton onPress={() => navigation.navigate('Cart')} />}
      />

      {toastText ? (
        <View style={styles.toastBar}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={styles.toastText}>{toastText}</Text>
        </View>
      ) : null}

      {favoriteProducts.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart-outline" size={40} color={colors.accent} />
          </View>
          <Text style={styles.emptyTitle}>ยังไม่มีสินค้าที่ถูกใจ</Text>
          <Text style={styles.emptyText}>
            กดไอคอนหัวใจบนสินค้าที่ชอบ เพื่อบันทึกไว้กลับมาดูหรือสั่งซื้อภายหลัง
          </Text>
          <Pressable style={styles.shopBtn} onPress={() => navigation.navigate('Home')}>
            <Ionicons name="storefront-outline" size={18} color={colors.white} />
            <Text style={styles.shopBtnText}>ไปเลือกดูสินค้า</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.summaryBar}>
            <Ionicons name="heart" size={18} color={colors.accent} />
            <Text style={styles.summaryText}>
              รายการที่บันทึกไว้ทั้งหมด {favoriteProducts.length} ชิ้น
            </Text>
          </View>

          {favoriteProducts.map((product) => (
            <View key={product.id} style={styles.card}>
              <Pressable
                style={styles.cardMain}
                onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
              >
                <Image source={{ uri: product.image }} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.category}>{getCategoryLabel(product.category)}</Text>
                  <Text style={styles.name} numberOfLines={2}>
                    {product.name}
                  </Text>
                  <Text style={styles.price}>{formatPrice(product.price)}</Text>
                </View>
              </Pressable>

              <View style={styles.actions}>
                <Pressable
                  style={styles.addBtn}
                  onPress={() => handleAddToCart(product)}
                >
                  <Ionicons name="bag-add-outline" size={16} color={colors.white} />
                  <Text style={styles.addBtnText}>เพิ่มลงตะกร้า</Text>
                </Pressable>
                <Pressable
                  style={styles.removeBtn}
                  onPress={() => removeFromWishlist(product.id)}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.accent} />
                  <Text style={styles.removeText}>ลบ</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  toastBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.successBg,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  toastText: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.success },
  content: { padding: 16, gap: 12, width: '100%', maxWidth: 820, alignSelf: 'center' },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  summaryText: { fontSize: 14, fontWeight: '700', color: colors.navy },
  card: {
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
  cardMain: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  image: { width: 88, height: 104, borderRadius: 14, backgroundColor: '#E7EEF4' },
  info: { flex: 1, gap: 4 },
  category: { fontSize: 11, color: colors.muted, letterSpacing: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.navy },
  price: { fontSize: 16, fontWeight: '800', color: colors.navy, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    height: 42,
    borderRadius: 12,
  },
  addBtnDone: { backgroundColor: colors.success },
  addBtnText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 14,
    height: 42,
    borderRadius: 12,
  },
  removeText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.navy },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21 },
  shopBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.navy,
    paddingHorizontal: 22,
    height: 46,
    borderRadius: 14,
  },
  shopBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
});
