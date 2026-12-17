import { useContext, useMemo, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { calculateDiscount, COUPONS } from '../data/coupons';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

export default function PromotionsScreen({ navigation }) {
  const { catalog } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [selectedCoupon, setSelectedCoupon] = useState(COUPONS[1] || COUPONS[0]);
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopy = async (coupon) => {
    setSelectedCoupon(coupon);
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(coupon.code);
      } else {
        await Share.share({ message: coupon.code });
      }
    } catch {
      // Fallback handled by inline feedback
    }
    setCopiedCode(coupon.code);
    setTimeout(() => setCopiedCode((prev) => (prev === coupon.code ? null : prev)), 1800);
  };

  const bestDeals = useMemo(() => {
    return catalog
      .map((product) => {
        const result = calculateDiscount(product.price, selectedCoupon.code);
        return {
          product,
          discountAmount: result.valid ? result.amount : 0,
          finalPrice: Math.max(0, product.price - (result.valid ? result.amount : 0)),
          eligible: result.valid,
        };
      })
      .filter((entry) => entry.eligible)
      .sort((a, b) => b.discountAmount - a.discountAmount)
      .slice(0, 6);
  }, [catalog, selectedCoupon]);

  return (
    <View style={styles.screen}>
      <Header title="โค้ดส่วนลด & โปรโมชัน" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.banner}>
          <Ionicons name="pricetags-outline" size={22} color={colors.white} />
          <View style={styles.bannerCopy}>
            <Text style={styles.bannerTitle}>เก็บโค้ดส่วนลดสุดคุ้ม</Text>
            <Text style={styles.bannerSub}>กดเลือกโค้ดเพื่อคำนวณราคาสินค้าที่คุ้มที่สุดแบบเรียลไทม์</Text>
          </View>
        </View>

        <View style={styles.couponList}>
          {COUPONS.map((coupon) => {
            const active = selectedCoupon.code === coupon.code;
            const isCopied = copiedCode === coupon.code;
            return (
              <Pressable
                key={coupon.code}
                style={[styles.couponCard, active && styles.couponCardActive]}
                onPress={() => setSelectedCoupon(coupon)}
              >
                <View style={styles.couponLeft}>
                  <View style={styles.badgeRow}>
                    <Text style={styles.couponCode}>{coupon.code}</Text>
                    {coupon.badge ? (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{coupon.badge}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.couponLabel}>{coupon.label}</Text>
                  <Text style={styles.minSpend}>
                    {coupon.minSpend > 0
                      ? `ยอดสั่งซื้อขั้นต่ำ ${formatPrice(coupon.minSpend)}`
                      : 'ไม่มีขั้นต่ำในการสั่งซื้อ'}
                  </Text>
                </View>
                <Pressable
                  style={[styles.copyBtn, isCopied && styles.copyBtnDone]}
                  onPress={() => handleCopy(coupon)}
                >
                  <Ionicons
                    name={isCopied ? 'checkmark' : 'copy-outline'}
                    size={15}
                    color={colors.white}
                  />
                  <Text style={styles.copyBtnText}>{isCopied ? 'เก็บแล้ว' : 'เก็บโค้ด'}</Text>
                </Pressable>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            สินค้าแนะนำที่คุ้มสุดเมื่อใช้โค้ด {selectedCoupon.code}
          </Text>
          <Text style={styles.sectionSub}>คำนวณราคาหลังหักส่วนลดอัตโนมัติ</Text>
        </View>

        {bestDeals.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              รวมสินค้าในตะกร้าให้ครบ {formatPrice(selectedCoupon.minSpend)} เพื่อรับสิทธิ์ส่วนลดนี้
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {bestDeals.map(({ product, discountAmount, finalPrice }) => (
              <Pressable
                key={product.id}
                style={styles.dealCard}
                onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
              >
                <Image source={{ uri: product.image }} style={styles.dealImage} />
                <View style={styles.saveTag}>
                  <Text style={styles.saveTagText}>ประหยัด {formatPrice(discountAmount)}</Text>
                </View>
                <View style={styles.dealBody}>
                  <Text style={styles.dealName} numberOfLines={2}>
                    {product.name}
                  </Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.oldPrice}>{formatPrice(product.price)}</Text>
                    <Text style={styles.newPrice}>{formatPrice(finalPrice)}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 880, alignSelf: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.navy,
    borderRadius: 18,
    padding: 16,
  },
  bannerCopy: { flex: 1 },
  bannerTitle: { fontSize: 17, fontWeight: '800', color: colors.white },
  bannerSub: { fontSize: 12, color: '#DCE4EC', marginTop: 2 },
  couponList: { gap: 10 },
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
  },
  couponCardActive: { borderColor: colors.navy, borderWidth: 1.5 },
  couponLeft: { flex: 1, gap: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  couponCode: { fontSize: 16, fontWeight: '800', color: colors.accent },
  badge: {
    backgroundColor: colors.accentLight,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 10, fontWeight: '800', color: colors.accent },
  couponLabel: { fontSize: 13, fontWeight: '700', color: colors.navy },
  minSpend: { fontSize: 12, color: colors.muted },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  copyBtnDone: { backgroundColor: colors.success },
  copyBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  sectionHeader: { marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
  sectionSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  dealCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  dealImage: { width: '100%', aspectRatio: 1, backgroundColor: '#E7EEF4' },
  saveTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  saveTagText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  dealBody: { padding: 10, gap: 6 },
  dealName: { fontSize: 13, fontWeight: '700', color: colors.navy, minHeight: 36 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  oldPrice: { fontSize: 12, color: colors.faint, textDecorationLine: 'line-through' },
  newPrice: { fontSize: 15, fontWeight: '800', color: colors.accent },
});
