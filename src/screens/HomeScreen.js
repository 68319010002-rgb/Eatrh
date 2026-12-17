import { useContext, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES } from '../data/products';
import { COUPONS } from '../data/coupons';
import { ProductCard } from '../components/ProductCard';
import { Header } from '../components/Header';
import { CartButton } from '../components/CartButton';
import { AuthContext } from '../context/AuthContext';
import { colors } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user, logout, catalog, coins, unreadNotificationsCount } = useContext(AuthContext);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [wishlist, setWishlist] = useState([]);
  const [promoOpen, setPromoOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = async () => {
    await logout();
    setConfirmLogout(false);
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const products = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const filtered = catalog.filter((product) => {
      const inCategory = category === 'all' || product.category === category;
      const inSearch = keyword.length === 0 || product.name.toLowerCase().includes(keyword);
      return inCategory && inSearch;
    });
    if (sortBy === 'low') return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === 'high') return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [catalog, query, category, sortBy]);

  const displayName = user?.name || 'ผู้เยี่ยมชม';
  const roleLabel = user?.role === 'seller' ? 'ผู้ขาย' : user ? 'ผู้ซื้อ' : 'Guest';

  return (
    <View style={styles.screen}>
      <Header
        brand
        title="BOUTIQUE"
        right={
          <View style={styles.headerRight}>
            <Pressable
              style={styles.bellBtn}
              onPress={() => navigation.navigate('Notifications')}
              hitSlop={8}
            >
              <Ionicons name="notifications-outline" size={20} color={colors.navy} />
              {unreadNotificationsCount > 0 ? (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
            <CartButton onPress={() => navigation.navigate('Cart')} />
          </View>
        }
      />

      <View style={styles.userBar}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.userCopy}>
            <Text style={styles.welcomeLabel}>{roleLabel}</Text>
            <Text style={styles.userName} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
        </View>
        <View style={styles.userActions}>
          <Pressable style={styles.trackBtn} onPress={() => navigation.navigate('OrderTracking')}>
            <Ionicons name="cube-outline" size={14} color={colors.navy} />
            <Text style={styles.trackText}>ติดตามคำสั่งซื้อ</Text>
          </Pressable>
          {user?.role === 'seller' ? (
            <Pressable style={styles.dashBtn} onPress={() => navigation.navigate('SellerDashboard')}>
              <Ionicons name="grid-outline" size={14} color={colors.navy} />
              <Text style={styles.dashText}>แดชบอร์ด</Text>
            </Pressable>
          ) : null}
          {user ? (
            <Pressable style={styles.logoutBtn} onPress={() => setConfirmLogout(true)}>
              <Ionicons name="log-out-outline" size={15} color={colors.accent} />
              <Text style={styles.logoutText}>ออกจากระบบ</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.logoutBtn} onPress={() => navigation.navigate('Login')}>
              <Ionicons name="log-in-outline" size={15} color={colors.accent} />
              <Text style={styles.logoutText}>เข้าสู่ระบบ</Text>
            </Pressable>
          )}
        </View>
      </View>

      {confirmLogout ? (
        <View style={styles.confirmBar}>
          <Text style={styles.confirmText}>ยืนยันออกจากระบบใช่หรือไม่?</Text>
          <View style={styles.confirmActions}>
            <Pressable style={styles.confirmCancel} onPress={() => setConfirmLogout(false)}>
              <Text style={styles.confirmCancelText}>ยกเลิก</Text>
            </Pressable>
            <Pressable style={styles.confirmOk} onPress={handleLogout}>
              <Text style={styles.confirmOkText}>ออกจากระบบ</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.banner} onPress={() => setPromoOpen((open) => !open)}>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>NEW COLLECTION 2026</Text>
          </View>
          <Text style={styles.bannerTitle}>Minimal Luxury</Text>
          <Text style={styles.bannerSubtitle}>
            ลดเพิ่ม 20% ด้วยโค้ด <Text style={styles.codeHighlight}>LUXE20</Text>
          </Text>
          <View style={styles.bannerCta}>
            <Text style={styles.bannerCtaText}>{promoOpen ? 'ซ่อนโค้ดส่วนลด' : 'กดดูโค้ดส่วนลด'}</Text>
            <Ionicons name={promoOpen ? 'chevron-up' : 'arrow-forward'} size={14} color={colors.navy} />
          </View>
        </Pressable>

        {promoOpen ? (
          <View style={styles.promoBox}>
            <Text style={styles.promoTitle}>โค้ดที่ใช้ได้ในหน้าแนบสลิป</Text>
            {COUPONS.map((coupon) => (
              <View key={coupon.code} style={styles.promoRow}>
                <Text style={styles.promoCode}>{coupon.code}</Text>
                <Text style={styles.promoLabel}>{coupon.label}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.quickMenu}>
          <Pressable style={styles.quickItem} onPress={() => navigation.navigate('Promotions')}>
            <View style={[styles.quickIcon, { backgroundColor: colors.accentLight }]}>
              <Ionicons name="pricetags-outline" size={20} color={colors.accent} />
            </View>
            <Text style={styles.quickLabel}>โค้ดส่วนลด</Text>
          </Pressable>
          <Pressable style={styles.quickItem} onPress={() => navigation.navigate('Rewards')}>
            <View style={styles.quickIcon}>
              <Ionicons name="sparkles-outline" size={20} color={colors.navy} />
            </View>
            <Text style={styles.quickLabel}>เก็บคอยน์ ({coins})</Text>
          </Pressable>
          <Pressable style={styles.quickItem} onPress={() => navigation.navigate('OrderTracking')}>
            <View style={styles.quickIcon}>
              <Ionicons name="cube-outline" size={20} color={colors.navy} />
            </View>
            <Text style={styles.quickLabel}>ติดตามพัสดุ</Text>
          </Pressable>
          <Pressable style={styles.quickItem} onPress={() => navigation.navigate('Chat')}>
            <View style={styles.quickIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.navy} />
            </View>
            <Text style={styles.quickLabel}>แชทกับร้าน</Text>
          </Pressable>
          <Pressable style={styles.quickItem} onPress={() => navigation.navigate('HelpCenter')}>
            <View style={styles.quickIcon}>
              <Ionicons name="help-circle-outline" size={20} color={colors.navy} />
            </View>
            <Text style={styles.quickLabel}>ศูนย์ช่วยเหลือ</Text>
          </Pressable>
        </View>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={20} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="ค้นหาเสื้อผ้า กระเป๋า รองเท้า..."
            placeholderTextColor={colors.faint}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.faint} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((item) => {
            const active = item.id === category;
            return (
              <Pressable
                key={item.id}
                onPress={() => setCategory(item.id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.filterRow}>
          <Text style={styles.resultCount}>พบ {products.length} รายการ</Text>
          <View style={styles.sortGroup}>
            <Pressable
              style={[styles.sortBtn, sortBy === 'low' && styles.sortBtnActive]}
              onPress={() => setSortBy(sortBy === 'low' ? 'default' : 'low')}
            >
              <Text style={[styles.sortText, sortBy === 'low' && styles.sortTextActive]}>ราคาต่ำ→สูง</Text>
            </Pressable>
            <Pressable
              style={[styles.sortBtn, sortBy === 'high' && styles.sortBtnActive]}
              onPress={() => setSortBy(sortBy === 'high' ? 'default' : 'high')}
            >
              <Text style={[styles.sortText, sortBy === 'high' && styles.sortTextActive]}>ราคาสูง→ต่ำ</Text>
            </Pressable>
          </View>
        </View>

        {products.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="shirt-outline" size={36} color={colors.faint} />
            <Text style={styles.emptyTitle}>ไม่พบสินค้าที่ค้นหา</Text>
            <Text style={styles.emptyText}>ลองเปลี่ยนคำค้น หรือเลือกหมวดหมู่ทั้งหมด</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {products.map((product) => {
              const isFav = wishlist.includes(product.id);
              return (
                <View key={product.id} style={styles.cardWrap}>
                  <ProductCard
                    product={product}
                    onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
                  />
                  <Pressable style={styles.favBtn} onPress={() => toggleWishlist(product.id)}>
                    <Ionicons
                      name={isFav ? 'heart' : 'heart-outline'}
                      size={18}
                      color={isFav ? colors.accent : colors.muted}
                    />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: { color: colors.white, fontSize: 9, fontWeight: '800' },
  quickMenu: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginHorizontal: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    gap: 4,
  },
  quickItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.navy,
    textAlign: 'center',
  },
  userBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: 8,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  userCopy: { flex: 1 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  welcomeLabel: { fontSize: 11, color: colors.faint },
  userName: { fontSize: 14, fontWeight: '700', color: colors.navy },
  userActions: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  trackText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  dashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.bg,
  },
  dashText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.accentLight,
  },
  logoutText: { fontSize: 12, fontWeight: '700', color: colors.accent },
  confirmBar: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  confirmText: { color: colors.navy, fontWeight: '700', fontSize: 13 },
  confirmActions: { flexDirection: 'row', gap: 8 },
  confirmCancel: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  confirmCancelText: { color: colors.navy, fontWeight: '700', fontSize: 12 },
  confirmOk: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.accent,
  },
  confirmOkText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  content: { paddingBottom: 32, width: '100%', maxWidth: 980, alignSelf: 'center' },
  banner: {
    marginTop: 16,
    marginHorizontal: 18,
    padding: 20,
    borderRadius: 22,
    backgroundColor: colors.navy,
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
  bannerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
  },
  bannerBadgeText: { color: colors.white, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  bannerTitle: { color: colors.white, fontSize: 26, fontWeight: '800' },
  bannerSubtitle: { color: '#DCE4EC', fontSize: 13, marginTop: 4 },
  codeHighlight: { color: '#FFD6DA', fontWeight: '800' },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 14,
  },
  bannerCtaText: { color: colors.navy, fontSize: 12, fontWeight: '700' },
  promoBox: {
    marginTop: 10,
    marginHorizontal: 18,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 8,
  },
  promoTitle: { fontSize: 13, fontWeight: '800', color: colors.navy },
  promoRow: { gap: 2 },
  promoCode: { fontSize: 13, fontWeight: '800', color: colors.accent },
  promoLabel: { fontSize: 12, color: colors.muted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    marginHorizontal: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, height: 48, fontSize: 15, color: colors.text },
  chips: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 4, gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontSize: 13, color: colors.text, fontWeight: '500' },
  chipTextActive: { color: colors.white, fontWeight: '700' },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 8,
  },
  resultCount: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  sortGroup: { flexDirection: 'row', gap: 6 },
  sortBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sortBtnActive: { backgroundColor: colors.accentLight, borderColor: colors.accent },
  sortText: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  sortTextActive: { color: colors.accent },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12 },
  cardWrap: { width: '50%', position: 'relative' },
  favBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    elevation: 3,
  },
  empty: {
    marginHorizontal: 18,
    marginTop: 12,
    padding: 32,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.navy },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: 'center' },
});
