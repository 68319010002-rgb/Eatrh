import { useContext, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { CATEGORIES, getCategoryLabel } from '../data/products';
import { COUPONS } from '../data/coupons';
import { ProductCard } from '../components/ProductCard';
import { Header } from '../components/Header';
import { CartButton } from '../components/CartButton';
import { ADMIN_EMAIL, AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, formatPrice } from '../theme';

export default function HomeScreen({ navigation }) {
  const {
    user,
    logout,
    catalog,
    coins,
    unreadNotificationsCount,
    wishlist,
    toggleWishlist,
    recentlyViewed,
    removeRecentlyViewed,
    clearRecentlyViewed,
  } = useContext(AuthContext);
  const { addItem } = useCart();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [promoOpen, setPromoOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [visualModalOpen, setVisualModalOpen] = useState(false);
  const [visualImageUri, setVisualImageUri] = useState(null);
  const [visualAnalyzing, setVisualAnalyzing] = useState(false);
  const [visualResults, setVisualResults] = useState([]);
  const [visualError, setVisualError] = useState('');
  const [visualAddedId, setVisualAddedId] = useState(null);

  const handleLogout = async () => {
    await logout();
    setConfirmLogout(false);
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const runVisualMatch = (uri) => {
    setVisualImageUri(uri);
    setVisualError('');
    setVisualAnalyzing(true);
    setVisualResults([]);
    setTimeout(() => {
      const shuffled = [...catalog].sort((a, b) => {
        const scoreA = (a.id.charCodeAt(a.id.length - 1) * 19 + uri.length) % 100;
        const scoreB = (b.id.charCodeAt(b.id.length - 1) * 19 + uri.length) % 100;
        return scoreB - scoreA;
      });
      setVisualResults(shuffled.slice(0, 4));
      setVisualAnalyzing(false);
    }, 1100);
  };

  const handleVisualPick = async (source) => {
    setVisualError('');
    try {
      if (Platform.OS !== 'web') {
        const permission =
          source === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setVisualError(
            source === 'camera'
              ? 'กรุณาอนุญาตการใช้กล้องเพื่อถ่ายภาพค้นหาสินค้า'
              : 'กรุณาอนุญาตการเข้าถึงอัลบั้มรูปภาพ'
          );
          return;
        }
      }

      const pickerFn =
        source === 'camera'
          ? ImagePicker.launchCameraAsync
          : ImagePicker.launchImageLibraryAsync;

      const result = await pickerFn({
        mediaTypes: ['images'],
        quality: 0.5,
      });

      if (result.canceled || !result.assets?.length) return;
      runVisualMatch(result.assets[0].uri);
    } catch {
      setVisualError(
        source === 'camera'
          ? 'ไม่สามารถเปิดกล้องได้บนอุปกรณ์นี้ ลองเลือกรูปจากอัลบั้มแทน'
          : 'ไม่สามารถเลือกรูปภาพได้ ลองอีกครั้ง'
      );
    }
  };

  const handleVisualAddToCart = (product) => {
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
    setVisualAddedId(product.id);
    setTimeout(() => setVisualAddedId((prev) => (prev === product.id ? null : prev)), 1400);
  };

  const recentProducts = useMemo(
    () =>
      (recentlyViewed || [])
        .map((id) => catalog.find((item) => item.id === id))
        .filter(Boolean),
    [recentlyViewed, catalog]
  );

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

  const isAdminSeller =
    Boolean(user) &&
    user.role === 'seller' &&
    user.email?.toLowerCase() === ADMIN_EMAIL;

  const displayName = user?.name || 'ผู้เยี่ยมชม';
  const roleLabel = isAdminSeller ? 'ผู้ขาย / Admin' : user ? 'ผู้ซื้อ' : 'Guest';

  return (
    <View style={styles.screen}>
      <Header
        brand
        title="BOUTIQUE"
        right={
          <View style={styles.headerRight}>
            <Pressable
              style={styles.bellBtn}
              onPress={() => navigation.navigate('Wishlist')}
              hitSlop={8}
            >
              <Ionicons name="heart-outline" size={20} color={colors.navy} />
              {wishlist.length > 0 ? (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {wishlist.length > 9 ? '9+' : wishlist.length}
                  </Text>
                </View>
              ) : null}
            </Pressable>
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
            <Pressable
              style={styles.bellBtn}
              onPress={() => navigation.navigate('AccountSettings')}
              hitSlop={8}
            >
              <Ionicons name="settings-outline" size={20} color={colors.navy} />
            </Pressable>
          </View>
        }
      />

      <View style={styles.userBar}>
        <Pressable style={styles.userInfo} onPress={() => navigation.navigate('Profile')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.userCopy}>
            <Text style={styles.welcomeLabel}>{roleLabel}</Text>
            <Text style={styles.userName} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
        </Pressable>
        <View style={styles.userActions}>
          <Pressable style={styles.trackBtn} onPress={() => navigation.navigate('Profile')}>
            <Ionicons name="person-outline" size={14} color={colors.navy} />
            <Text style={styles.trackText}>โปรไฟล์</Text>
          </Pressable>
          <Pressable style={styles.trackBtn} onPress={() => navigation.navigate('OrderTracking')}>
            <Ionicons name="cube-outline" size={14} color={colors.navy} />
            <Text style={styles.trackText}>ติดตามคำสั่งซื้อ</Text>
          </Pressable>
          {isAdminSeller ? (
            <Pressable style={styles.dashBtn} onPress={() => navigation.navigate('SellerDashboard')}>
              <Ionicons name="grid-outline" size={14} color={colors.navy} />
              <Text style={styles.dashText}>แดชบอร์ด</Text>
            </Pressable>
          ) : null}
          <Pressable
            style={styles.trackBtn}
            onPress={() => navigation.navigate('AccountSettings')}
          >
            <Ionicons name="settings-outline" size={14} color={colors.navy} />
            <Text style={styles.trackText}>ตั้งค่า</Text>
          </Pressable>
          {!user ? (
            <Pressable style={styles.logoutBtn} onPress={() => navigation.navigate('Login')}>
              <Ionicons name="log-in-outline" size={15} color={colors.accent} />
              <Text style={styles.logoutText}>เข้าสู่ระบบ</Text>
            </Pressable>
          ) : null}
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
            placeholder="ค้นหาสินค้า เสื้อผ้า ของแต่งบ้าน แกดเจ็ต..."
            placeholderTextColor={colors.faint}
            style={[styles.searchInput, Platform.OS === 'web' ? { outlineStyle: 'none' } : null]}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.faint} />
            </Pressable>
          ) : null}
          <Pressable
            style={styles.cameraBtn}
            onPress={() => setVisualModalOpen(true)}
            hitSlop={8}
          >
            <Ionicons name="camera-outline" size={20} color={colors.navy} />
          </Pressable>
        </View>

        {recentProducts.length > 0 ? (
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <View style={styles.recentTitleRow}>
                <Ionicons name="time-outline" size={16} color={colors.navy} />
                <Text style={styles.recentTitle}>สินค้าที่ดูล่าสุด</Text>
              </View>
              <Pressable style={styles.clearRecentBtn} onPress={clearRecentlyViewed}>
                <Text style={styles.clearRecentText}>ล้างประวัติทั้งหมด</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentList}
            >
              {recentProducts.map((item) => (
                <View key={item.id} style={styles.recentCard}>
                  <Pressable
                    onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                  >
                    <Image source={{ uri: item.image }} style={styles.recentImg} />
                    <View style={styles.recentBody}>
                      <Text style={styles.recentName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.recentPrice}>{formatPrice(item.price)}</Text>
                    </View>
                  </Pressable>
                  <Pressable
                    style={styles.recentRemoveBtn}
                    onPress={() => removeRecentlyViewed(item.id)}
                    hitSlop={6}
                  >
                    <Ionicons name="close" size={13} color={colors.navy} />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        ) : null}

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

      <Modal
        visible={visualModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setVisualModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setVisualModalOpen(false)}>
          <Pressable style={styles.visualModal} onPress={() => {}}>
            <View style={styles.visualHead}>
              <View style={styles.visualTitleRow}>
                <Ionicons name="camera-outline" size={20} color={colors.navy} />
                <Text style={styles.visualTitle}>ค้นหาสินค้าด้วยรูปถ่าย</Text>
              </View>
              <Pressable
                style={styles.visualClose}
                onPress={() => setVisualModalOpen(false)}
                hitSlop={8}
              >
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>

            <Text style={styles.visualSub}>
              ถ่ายรูปหรือเลือกรูปสินค้าที่ต้องการ เพื่อให้ AI แนะนำสินค้าใกล้เคียงในร้าน
            </Text>

            <View style={styles.visualPickRow}>
              <Pressable
                style={styles.visualPickBtn}
                onPress={() => handleVisualPick('camera')}
              >
                <Ionicons name="camera" size={18} color={colors.white} />
                <Text style={styles.visualPickBtnText}>ถ่ายรูปด้วยกล้อง</Text>
              </Pressable>
              <Pressable
                style={styles.visualPickBtnOutline}
                onPress={() => handleVisualPick('library')}
              >
                <Ionicons name="images-outline" size={18} color={colors.navy} />
                <Text style={styles.visualPickBtnOutlineText}>เลือกจากอัลบั้ม</Text>
              </Pressable>
            </View>

            {visualError ? (
              <View style={styles.visualErrorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.accent} />
                <Text style={styles.visualErrorText}>{visualError}</Text>
              </View>
            ) : null}

            {visualImageUri ? (
              <View style={styles.visualPreviewWrap}>
                <Image source={{ uri: visualImageUri }} style={styles.visualPreview} />
                {visualAnalyzing ? (
                  <View style={styles.analyzingBox}>
                    <ActivityIndicator color={colors.navy} size="small" />
                    <Text style={styles.analyzingText}>
                      กำลังวิเคราะห์รูปภาพด้วย AI Visual Search...
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {!visualAnalyzing && visualResults.length > 0 ? (
              <ScrollView style={styles.visualResultsScroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.visualResultHeading}>สินค้าใกล้เคียงที่แนะนำสำหรับคุณ</Text>
                {visualResults.map((item) => {
                  const isAdded = visualAddedId === item.id;
                  return (
                    <View key={item.id} style={styles.visualResultCard}>
                      <Pressable
                        style={styles.visualResultMain}
                        onPress={() => {
                          setVisualModalOpen(false);
                          navigation.navigate('ProductDetail', { productId: item.id });
                        }}
                      >
                        <Image source={{ uri: item.image }} style={styles.visualResultImg} />
                        <View style={styles.visualResultInfo}>
                          <Text style={styles.visualResultCat}>
                            {getCategoryLabel(item.category)}
                          </Text>
                          <Text style={styles.visualResultName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={styles.visualResultPrice}>{formatPrice(item.price)}</Text>
                        </View>
                      </Pressable>
                      <Pressable
                        style={[styles.visualAddBtn, isAdded && styles.visualAddBtnDone]}
                        onPress={() => handleVisualAddToCart(item)}
                      >
                        <Ionicons
                          name={isAdded ? 'checkmark' : 'bag-add-outline'}
                          size={16}
                          color={colors.white}
                        />
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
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
  cameraBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  visualModal: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 12,
  },
  visualHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  visualTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  visualTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  visualClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visualSub: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  visualPickRow: { flexDirection: 'row', gap: 8 },
  visualPickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    height: 44,
    borderRadius: 12,
  },
  visualPickBtnText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  visualPickBtnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    height: 44,
    borderRadius: 12,
  },
  visualPickBtnOutlineText: { color: colors.navy, fontSize: 13, fontWeight: '800' },
  visualErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentLight,
    borderRadius: 12,
    padding: 10,
  },
  visualErrorText: { flex: 1, fontSize: 12, fontWeight: '700', color: colors.accent },
  visualPreviewWrap: { alignItems: 'center', gap: 8 },
  visualPreview: { width: '100%', height: 150, borderRadius: 14, backgroundColor: '#E7EEF4' },
  analyzingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    width: '100%',
    justifyContent: 'center',
  },
  analyzingText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  visualResultsScroll: { maxHeight: 260 },
  visualResultHeading: { fontSize: 13, fontWeight: '800', color: colors.navy, marginBottom: 8 },
  visualResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 8,
    marginBottom: 8,
  },
  visualResultMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  visualResultImg: { width: 52, height: 52, borderRadius: 10, backgroundColor: '#E7EEF4' },
  visualResultInfo: { flex: 1 },
  visualResultCat: { fontSize: 10, color: colors.muted },
  visualResultName: { fontSize: 13, fontWeight: '700', color: colors.navy },
  visualResultPrice: { fontSize: 13, fontWeight: '800', color: colors.navy, marginTop: 2 },
  visualAddBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visualAddBtnDone: { backgroundColor: colors.success },
  recentSection: { marginTop: 14 },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 8,
  },
  recentTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  recentTitle: { fontSize: 14, fontWeight: '800', color: colors.navy },
  clearRecentBtn: {
    backgroundColor: colors.accentLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clearRecentText: { fontSize: 11, fontWeight: '700', color: colors.accent },
  recentList: { paddingHorizontal: 18, gap: 10 },
  recentCard: {
    width: 126,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  recentImg: { width: '100%', height: 104, backgroundColor: '#E7EEF4' },
  recentBody: { padding: 8, gap: 2 },
  recentName: { fontSize: 12, fontWeight: '700', color: colors.navy },
  recentPrice: { fontSize: 12, fontWeight: '800', color: colors.accent },
  recentRemoveBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
});
