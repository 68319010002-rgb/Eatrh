import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Linking,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ADMIN_EMAIL, AuthContext, ORDER_STATUSES } from '../context/AuthContext';
import { CATEGORIES } from '../data/products';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

const SELL_CATEGORIES = CATEGORIES.filter((item) => item.id !== 'all');

function normalizeStatus(status) {
  if (status === 'สำเร็จ') return 'จัดส่งสำเร็จ';
  return ORDER_STATUSES.includes(status) ? status : 'รอตรวจสอบสลิป';
}

export default function SellerDashboardScreen({ navigation }) {
  const { user, logout, orders, extraProducts, addProduct, removeProduct, updateOrderStatus } =
    useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const [ordersSectionY, setOrdersSectionY] = useState(0);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('shirts');
  const [image, setImage] = useState('');
  const [formMessage, setFormMessage] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [trackingDrafts, setTrackingDrafts] = useState({});
  const [savedOrderId, setSavedOrderId] = useState(null);

  // ตัวกรองจากกล่องสถิติ 3 อัน: 'all' | 'completed' | 'waiting'
  const [orderFilter, setOrderFilter] = useState('all');

  const stats = useMemo(() => {
    const completed = orders.filter(
      (order) => order.status === 'จัดส่งสำเร็จ' || order.status === 'สำเร็จ'
    );
    const waiting = orders.filter(
      (order) => (order.status || 'รอตรวจสอบสลิป') === 'รอตรวจสอบสลิป'
    );
    const sales = completed.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    return { sales, count: orders.length, waiting: waiting.length };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'completed') {
      return orders.filter(
        (order) => order.status === 'จัดส่งสำเร็จ' || order.status === 'สำเร็จ'
      );
    }
    if (orderFilter === 'waiting') {
      return orders.filter(
        (order) => (order.status || 'รอตรวจสอบสลิป') === 'รอตรวจสอบสลิป'
      );
    }
    return orders;
  }, [orders, orderFilter]);

  const filterTitle = useMemo(() => {
    if (orderFilter === 'completed') return `ออเดอร์ที่จัดส่งสำเร็จ (${filteredOrders.length})`;
    if (orderFilter === 'waiting') return `ออเดอร์รอตรวจสลิป (${filteredOrders.length})`;
    return `คำสั่งซื้อทั้งหมด (${filteredOrders.length})`;
  }, [orderFilter, filteredOrders.length]);

  const handleSelectFilter = (nextFilter) => {
    setOrderFilter((prev) => (prev === nextFilter && nextFilter !== 'all' ? 'all' : nextFilter));
    if (ordersSectionY > 0 && scrollRef.current) {
      scrollRef.current.scrollTo({ y: Math.max(0, ordersSectionY - 12), animated: true });
    }
  };

  const isAdminSeller =
    Boolean(user) &&
    user.role === 'seller' &&
    user.email?.toLowerCase() === ADMIN_EMAIL;

  useEffect(() => {
    if (!isAdminSeller) {
      navigation.replace('Home');
    }
  }, [isAdminSeller, navigation]);

  if (!isAdminSeller) {
    return (
      <View style={styles.screen}>
        <Header title="แดชบอร์ดผู้ขาย" onBack={() => navigation.replace('Home')} />
        <View style={styles.locked}>
          <Ionicons name="lock-closed-outline" size={36} color={colors.faint} />
          <Text style={styles.lockedTitle}>หน้านี้สงวนสิทธิ์เฉพาะผู้ดูแลระบบ</Text>
          <Pressable style={styles.primary} onPress={() => navigation.replace('Home')}>
            <Text style={styles.primaryText}>กลับหน้าหลักร้านค้า</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const pickImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setFormMessage({ type: 'error', text: 'ต้องอนุญาตคลังรูปก่อนเลือกรูปสินค้า' });
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        base64: true,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const uri =
        asset.base64 && asset.base64.length < 450000
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
      setImage(uri);
    } catch (error) {
      setFormMessage({ type: 'error', text: 'เลือกรูปสินค้าไม่สำเร็จ' });
    }
  };

  const submitProduct = async () => {
    const result = await addProduct({ name, price, category, description, image });
    setFormMessage({
      type: result.ok ? 'ok' : 'error',
      text: result.ok ? `เพิ่ม “${result.product.name}” เข้าร้านแล้ว` : result.message,
    });
    if (result.ok) {
      setName('');
      setPrice('');
      setDescription('');
      setImage('');
    }
  };

  const confirmRemove = async (productId) => {
    const result = await removeProduct(productId);
    setPendingDelete(null);
    setFormMessage({
      type: result.ok ? 'ok' : 'error',
      text: result.ok ? 'ลบสินค้าออกจากร้านแล้ว' : result.message,
    });
  };

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <View style={styles.screen}>
      <Header
        title="ผู้ขาย"
        right={
          <Pressable style={styles.shopLink} onPress={() => navigation.navigate('Home')}>
            <Ionicons name="storefront-outline" size={16} color={colors.navy} />
            <Text style={styles.shopLinkText}>ดูร้าน</Text>
          </Pressable>
        }
      />
      <View style={styles.userBar}>
        <View>
          <Text style={styles.hello}>สวัสดี, {user.name}</Text>
          <Text style={styles.role}>บัญชีผู้ขาย</Text>
        </View>
        <Pressable style={styles.logoutBtn} onPress={() => setConfirmLogout(true)}>
          <Ionicons name="log-out-outline" size={15} color={colors.accent} />
          <Text style={styles.logoutText}>ออกจากระบบ</Text>
        </Pressable>
      </View>
      {confirmLogout ? (
        <View style={styles.confirmBar}>
          <Text style={styles.confirmText}>ยืนยันออกจากระบบใช่หรือไม่?</Text>
          <View style={styles.confirmActions}>
            <Pressable style={styles.ghostBtn} onPress={() => setConfirmLogout(false)}>
              <Text style={styles.ghostText}>ยกเลิก</Text>
            </Pressable>
            <Pressable style={styles.dangerBtn} onPress={handleLogout}>
              <Text style={styles.dangerBtnText}>ออกจากระบบ</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* กล่องสถิติ 3 อันที่กดกรองดูออเดอร์ได้จริง */}
        <View style={styles.stats}>
          <Pressable
            style={[
              styles.statCard,
              orderFilter === 'completed' && styles.statCardActive,
            ]}
            onPress={() => handleSelectFilter('completed')}
          >
            <View style={styles.statTopRow}>
              <Ionicons name="cash-outline" size={18} color={colors.accent} />
              {orderFilter === 'completed' ? (
                <Ionicons name="checkmark-circle" size={15} color={colors.navy} />
              ) : null}
            </View>
            <Text style={styles.statLabel}>ยอดขายสำเร็จ</Text>
            <Text style={styles.statValue}>{formatPrice(stats.sales)}</Text>
            <Text style={styles.statHint}>กดเพื่อดูรายการ</Text>
          </Pressable>

          <Pressable
            style={[
              styles.statCard,
              orderFilter === 'all' && styles.statCardActive,
            ]}
            onPress={() => handleSelectFilter('all')}
          >
            <View style={styles.statTopRow}>
              <Ionicons name="receipt-outline" size={18} color={colors.navy} />
              {orderFilter === 'all' ? (
                <Ionicons name="checkmark-circle" size={15} color={colors.navy} />
              ) : null}
            </View>
            <Text style={styles.statLabel}>ออเดอร์ทั้งหมด</Text>
            <Text style={styles.statValue}>{stats.count}</Text>
            <Text style={styles.statHint}>กดเพื่อดูทั้งหมด</Text>
          </Pressable>

          <Pressable
            style={[
              styles.statCard,
              orderFilter === 'waiting' && styles.statCardActive,
            ]}
            onPress={() => handleSelectFilter('waiting')}
          >
            <View style={styles.statTopRow}>
              <Ionicons name="time-outline" size={18} color={colors.navy} />
              {orderFilter === 'waiting' ? (
                <Ionicons name="checkmark-circle" size={15} color={colors.navy} />
              ) : null}
            </View>
            <Text style={styles.statLabel}>รอตรวจสลิป</Text>
            <Text style={styles.statValue}>{stats.waiting}</Text>
            <Text style={styles.statHint}>กดเพื่อตรวจสลิป</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>เพิ่มสินค้าใหม่</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="ชื่อสินค้า"
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
          <TextInput
            value={price}
            onChangeText={setPrice}
            placeholder="ราคา (บาท)"
            placeholderTextColor={colors.faint}
            keyboardType="numeric"
            style={styles.input}
          />
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="คำอธิบาย"
            placeholderTextColor={colors.faint}
            style={[styles.input, styles.area]}
            multiline
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {SELL_CATEGORIES.map((item) => {
              const active = category === item.id;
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
          <View style={styles.imageRow}>
            <TextInput
              value={image.startsWith('data:') ? 'เลือกรูปจากเครื่องแล้ว' : image}
              onChangeText={setImage}
              editable={!image.startsWith('data:')}
              placeholder="ลิงก์รูป หรือกดเลือกจากเครื่อง"
              placeholderTextColor={colors.faint}
              style={[styles.input, styles.imageInput]}
              autoCapitalize="none"
            />
            <Pressable style={styles.iconBtn} onPress={pickImage}>
              <Ionicons name="image-outline" size={18} color={colors.white} />
            </Pressable>
          </View>
          {image ? <Image source={{ uri: image }} style={styles.preview} /> : null}
          {formMessage ? (
            <View style={[styles.notice, formMessage.type === 'ok' ? styles.noticeOk : styles.noticeBad]}>
              <Text style={{ color: formMessage.type === 'ok' ? colors.success : colors.accent, fontWeight: '700' }}>
                {formMessage.text}
              </Text>
            </View>
          ) : null}
          <Pressable style={styles.primary} onPress={submitProduct}>
            <Ionicons name="add-circle-outline" size={18} color={colors.white} />
            <Text style={styles.primaryText}>เพิ่มสินค้าเข้าร้าน</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionPad}>สินค้าที่ผู้ขายเพิ่ม ({extraProducts.length})</Text>
        {extraProducts.length === 0 ? (
          <Text style={styles.empty}>ยังไม่มีสินค้าที่เพิ่มเอง</Text>
        ) : (
          extraProducts.map((product) => (
            <View key={product.id} style={styles.productRow}>
              <Image source={{ uri: product.image }} style={styles.thumb} />
              <View style={styles.productCopy}>
                <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                <Text style={styles.productMeta}>{formatPrice(product.price)}</Text>
              </View>
              {pendingDelete === product.id ? (
                <View style={styles.inlineConfirm}>
                  <Pressable onPress={() => setPendingDelete(null)}>
                    <Text style={styles.ghostText}>ยกเลิก</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmRemove(product.id)}>
                    <Text style={styles.dangerText}>ลบ</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable onPress={() => setPendingDelete(product.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={colors.accent} />
                </Pressable>
              )}
            </View>
          ))
        )}

        {/* ส่วนรายการคำสั่งซื้อที่ถูกกรองตามกล่องสถิติ */}
        <View
          onLayout={(event) => setOrdersSectionY(event.nativeEvent.layout.y)}
          style={styles.ordersHeaderRow}
        >
          <Text style={styles.sectionPad}>{filterTitle}</Text>
          {orderFilter !== 'all' ? (
            <Pressable style={styles.clearFilterBtn} onPress={() => setOrderFilter('all')}>
              <Text style={styles.clearFilterText}>แสดงทั้งหมด</Text>
            </Pressable>
          ) : null}
        </View>

        {filteredOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={24} color={colors.faint} />
            <Text style={styles.emptyCardText}>
              {orderFilter === 'completed'
                ? 'ยังไม่มีออเดอร์ที่จัดส่งสำเร็จ'
                : orderFilter === 'waiting'
                  ? 'ไม่มีออเดอร์ที่รอตรวจสอบสลิป'
                  : 'ยังไม่มีคำสั่งซื้อ'}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const status = normalizeStatus(order.status);
            const trackingValue =
              trackingDrafts[order.id] !== undefined
                ? trackingDrafts[order.id]
                : order.trackingNumber || '';
            const isSaved = savedOrderId === order.id;

            const handleSaveOrderUpdate = async (nextStatus) => {
              await updateOrderStatus(order.id, nextStatus, trackingValue);
              setSavedOrderId(order.id);
              setTimeout(() => {
                setSavedOrderId((prev) => (prev === order.id ? null : prev));
              }, 1600);
            };

            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHead}>
                  <Text style={styles.orderId}>{order.id}</Text>
                  <View
                    style={[
                      styles.statusPill,
                      status === 'จัดส่งสำเร็จ' && styles.statusPillDone,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        status === 'จัดส่งสำเร็จ' && styles.statusTextDone,
                      ]}
                    >
                      {status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.orderMeta}>{order.date}</Text>
                <Text style={styles.orderMeta}>
                  ผู้รับ: {order.customerName || order.userName || 'ลูกค้า'}
                  {order.customerPhone ? ` · โทร ${order.customerPhone}` : ''}
                </Text>
                <Text style={styles.orderMeta}>ที่อยู่: {order.customerAddress || '-'}</Text>
                {order.deliveryLocation?.lat ? (
                  <Pressable
                    style={styles.mapLinkRow}
                    onPress={() =>
                      Linking.openURL(
                        `https://www.google.com/maps/search/?api=1&query=${order.deliveryLocation.lat},${order.deliveryLocation.lng}`
                      ).catch(() => {})
                    }
                  >
                    <Ionicons name="location-outline" size={14} color={colors.navy} />
                    <Text style={styles.mapLinkText}>
                      ดูพิกัดหมุด ({order.deliveryLocation.lat.toFixed(4)}, {order.deliveryLocation.lng.toFixed(4)})
                    </Text>
                  </Pressable>
                ) : null}
                {(order.items || []).map((item, idx) => (
                  <Text key={item.id || `${order.id}-${idx}`} style={styles.orderLine}>
                    {item.product?.name || 'สินค้า'} · {item.size || '-'}
                    {item.color ? ` · ${item.color}` : ''} × {item.quantity}
                  </Text>
                ))}
                <Text style={styles.orderTotal}>ยอดสุทธิ {formatPrice(order.total)}</Text>
                <Text style={styles.orderMeta}>
                  ชำระเงิน: {order.paymentMethodLabel || 'โอนเงิน / QR'}
                  {order.paymentMethod === 'card' && order.cardLast4
                    ? ` (ลงท้าย ${order.cardLast4})`
                    : ''}
                  {order.paymentMethod === 'ewallet' && order.walletProvider
                    ? ` · ${order.walletProvider}`
                    : ''}
                  {order.paymentMethod === 'installment'
                    ? ` (${order.installmentMonths || 3} เดือน)`
                    : ''}
                </Text>
                {order.slipUri ? (
                  <Image source={{ uri: order.slipUri }} style={styles.slip} />
                ) : (
                  <Text style={styles.orderMeta}>ไม่มีรูปสลิป</Text>
                )}

                <Text style={styles.orderControlLabel}>เลขพัสดุ (Tracking Number)</Text>
                <View style={styles.trackingInputRow}>
                  <TextInput
                    value={trackingValue}
                    onChangeText={(text) =>
                      setTrackingDrafts((prev) => ({ ...prev, [order.id]: text }))
                    }
                    placeholder="เช่น TH123456789"
                    placeholderTextColor={colors.faint}
                    style={styles.trackingInput}
                    autoCapitalize="characters"
                  />
                  <Pressable
                    style={styles.saveTrackingBtn}
                    onPress={() => handleSaveOrderUpdate(status)}
                  >
                    <Ionicons
                      name={isSaved ? 'checkmark' : 'save-outline'}
                      size={16}
                      color={colors.white}
                    />
                    <Text style={styles.saveTrackingText}>
                      {isSaved ? 'บันทึกแล้ว' : 'บันทึก'}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.orderControlLabel}>อัปเดตสถานะจัดส่ง (4 ขั้นตอน)</Text>
                <View style={styles.statusGrid}>
                  {ORDER_STATUSES.map((stepStatus, stepIdx) => {
                    const active = status === stepStatus;
                    return (
                      <Pressable
                        key={stepStatus}
                        style={[styles.statusOption, active && styles.statusOptionActive]}
                        onPress={() => handleSaveOrderUpdate(stepStatus)}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            active && styles.statusOptionTextActive,
                          ]}
                        >
                          {stepIdx + 1}. {stepStatus}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  shopLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.bg,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  shopLinkText: { color: colors.navy, fontWeight: '800', fontSize: 12 },
  userBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  hello: { fontSize: 15, fontWeight: '800', color: colors.navy },
  role: { fontSize: 12, color: colors.muted },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  logoutText: { color: colors.accent, fontWeight: '800', fontSize: 12 },
  confirmBar: { backgroundColor: colors.accentLight, padding: 12, gap: 8 },
  confirmText: { color: colors.navy, fontWeight: '700' },
  confirmActions: { flexDirection: 'row', gap: 8 },
  content: { padding: 16, width: '100%', maxWidth: 860, alignSelf: 'center' },
  stats: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 12,
    gap: 4,
  },
  statCardActive: {
    borderColor: colors.navy,
    backgroundColor: '#EEF3F8',
  },
  statTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: { fontSize: 11, color: colors.muted, fontWeight: '700' },
  statValue: { fontSize: 16, fontWeight: '800', color: colors.navy },
  statHint: { fontSize: 10, color: colors.faint, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 16,
  },
  section: { fontSize: 16, fontWeight: '800', color: colors.navy, marginBottom: 10 },
  sectionPad: { fontSize: 16, fontWeight: '800', color: colors.navy, marginBottom: 10, marginTop: 6 },
  ordersHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearFilterBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: colors.accentLight,
  },
  clearFilterText: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
  },
  emptyCardText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    color: colors.text,
  },
  area: { minHeight: 72, textAlignVertical: 'top' },
  chips: { gap: 8, paddingBottom: 10 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.bg,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { color: colors.navy, fontWeight: '700', fontSize: 12 },
  chipTextActive: { color: colors.white },
  imageRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  imageInput: { flex: 1 },
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  preview: { width: '100%', height: 140, borderRadius: 12, marginBottom: 10, backgroundColor: '#E7EEF4' },
  notice: { borderRadius: 12, padding: 10, marginBottom: 10 },
  noticeOk: { backgroundColor: colors.successBg },
  noticeBad: { backgroundColor: colors.accentLight },
  primary: {
    backgroundColor: colors.navy,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
  },
  primaryText: { color: colors.white, fontWeight: '800' },
  empty: { color: colors.muted, marginBottom: 16 },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 10,
    marginBottom: 8,
  },
  thumb: { width: 52, height: 52, borderRadius: 10, backgroundColor: '#E7EEF4' },
  productCopy: { flex: 1 },
  productName: { fontWeight: '800', color: colors.navy },
  productMeta: { color: colors.muted, marginTop: 2 },
  inlineConfirm: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  ghostBtn: { backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  ghostText: { color: colors.navy, fontWeight: '700' },
  dangerBtn: { backgroundColor: colors.accent, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  dangerBtnText: { color: colors.white, fontWeight: '800' },
  dangerText: { color: colors.accent, fontWeight: '800' },
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginBottom: 12,
    gap: 4,
  },
  orderHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  orderId: { fontWeight: '800', color: colors.navy, fontSize: 15 },
  statusPill: { backgroundColor: colors.accentLight, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 },
  statusPillDone: { backgroundColor: colors.successBg },
  statusText: { color: colors.accent, fontSize: 11, fontWeight: '800' },
  statusTextDone: { color: colors.success },
  orderMeta: { color: colors.muted, fontSize: 12 },
  mapLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  mapLinkText: { fontSize: 11, fontWeight: '700', color: colors.navy },
  orderLine: { color: colors.text, fontSize: 13 },
  orderTotal: { marginTop: 4, fontWeight: '800', color: colors.navy },
  slip: { width: '100%', height: 180, borderRadius: 12, marginTop: 8, backgroundColor: '#E7EEF4' },
  orderControlLabel: { marginTop: 10, fontSize: 12, fontWeight: '700', color: colors.navy },
  trackingInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 },
  trackingInput: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.text,
  },
  saveTrackingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  saveTrackingText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  statusOption: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusOptionActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  statusOptionText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  statusOptionTextActive: { color: colors.white },
  locked: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  lockedTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
});