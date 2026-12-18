import { useContext, useMemo, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { calculateDiscount, COUPONS } from '../data/coupons';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

const FILTER_TABS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'percent', label: 'ลด %' },
  { id: 'flash', label: 'Flash Sale' },
  { id: 'bundle', label: 'ซื้อครบลดเพิ่ม' },
  { id: 'shipping', label: 'ส่งฟรี' },
  { id: 'category', label: 'เฉพาะหมวด' },
];

export default function PromotionsScreen({ navigation }) {
  const { catalog } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [filterType, setFilterType] = useState('all');
  const [selectedCoupon, setSelectedCoupon] = useState(COUPONS[1] || COUPONS[0]);
  const [copiedCode, setCopiedCode] = useState(null);

  const visibleCoupons = useMemo(() => {
    if (filterType === 'all') return COUPONS;
    return COUPONS.filter((c) => c.type === filterType);
  }, [filterType]);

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
          <Ionicons name="pricetags-outline" size={24} color={colors.white} />
          <View style={styles.bannerCopy}>
            <Text style={styles.bannerTitle}>ศูนย์รวมคูปองส่วนลดสุดคุ้ม ({COUPONS.length} โค้ด)</Text>
            <Text style={styles.bannerSub}>
              กดคัดลอก/เก็บโค้ดเพื่อนำไปใช้ในหน้าแนบสลิป หรือกดเลือกคูปองเพื่อคำนวณราคาสินค้าด้านล่าง
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_TABS.map((t) => {
            const active = filterType === t.id;
            return (
              <Pressable
                key={t.id}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilterType(t.id)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.couponList}>
          {visibleCoupons.map((coupon) => {
            const active = selectedCoupon.code === coupon.code;
            const isCopied = copiedCode === coupon.code;
            const isFlash = coupon.type === 'flash';
            return (
              <Pressable
                key={coupon.code}
                style={[styles.ticketCard, active && styles.ticketCardActive]}
                onPress={() => setSelectedCoupon(coupon)}
              >
                <View style={[styles.ticketStub, isFlash && styles.ticketStubFlash]}>
                  <Text style={styles.stubLabel}>ส่วนลด</Text>
                  <Text style={styles.stubValue}>{coupon.shortValue}</Text>
                </View>

                <View style={styles.ticketDivider}>
                  <View style={styles.notchTop} />
                  <View style={styles.dashedLine} />
                  <View style={styles.notchBottom} />
                </View>

                <View style={styles.ticketBody}>
                  <View style={styles.badgeRow}>
                    <Text style={styles.couponCode}>{coupon.code}</Text>
                    {coupon.badge ? (
                      <View style={[styles.badge, isFlash && styles.badgeFlash]}>
                        <Text style={[styles.badgeText, isFlash && styles.badgeTextFlash]}>
                          {coupon.badge}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.couponLabel}>{coupon.label}</Text>
                  <View style={styles.ticketFooter}>
                    <Text style={styles.minSpend}>
                      {coupon.minSpend > 0
                        ? `ขั้นต่ำ ${formatPrice(coupon.minSpend)}`
                        : 'ไม่มีขั้นต่ำ'}
                    </Text>
                    <Pressable
                      style={[styles.copyBtn, isCopied && styles.copyBtnDone]}
                      onPress={() => handleCopy(coupon)}
                    >
                      <Ionicons
                        name={isCopied ? 'checkmark' : 'copy-outline'}
                        size={14}
                        color={colors.white}
                      />
                      <Text style={styles.copyBtnText}>{isCopied ? 'เก็บโค้ดแล้ว' : 'เก็บโค้ด'}</Text>
                    </Pressable>
                  </View>
                </View>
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
  bannerTitle: { fontSize: 16, fontWeight: '800', color: colors.white },
  bannerSub: { fontSize: 12, color: '#DCE4EC', marginTop: 3, lineHeight: 18 },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  filterText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  filterTextActive: { color: colors.white },
  couponList: { gap: 10 },
  ticketCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    overflow: 'hidden',
    minHeight: 102,
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  ticketCardActive: { borderColor: colors.navy, borderWidth: 1.5 },
  ticketStub: {
    width: 84,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  ticketStubFlash: { backgroundColor: colors.accent },
  stubLabel: { fontSize: 10, color: '#DCE4EC', fontWeight: '700' },
  stubValue: { fontSize: 17, color: colors.white, fontWeight: '800', marginTop: 2, textAlign: 'center' },
  ticketDivider: {
    width: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    position: 'relative',
  },
  notchTop: {
    width: 12,
    height: 6,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: colors.bg,
  },
  dashedLine: {
    flex: 1,
    width: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    marginVertical: 4,
  },
  notchBottom: {
    width: 12,
    height: 6,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: colors.bg,
  },
  ticketBody: { flex: 1, padding: 12, justifyContent: 'space-between', gap: 6 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  couponCode: { fontSize: 15, fontWeight: '800', color: colors.navy, letterSpacing: 0.5 },
  badge: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeFlash: { backgroundColor: colors.accentLight, borderColor: colors.accentLight },
  badgeText: { fontSize: 10, fontWeight: '800', color: colors.navy },
  badgeTextFlash: { color: colors.accent },
  couponLabel: { fontSize: 13, fontWeight: '600', color: colors.text },
  ticketFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  minSpend: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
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
