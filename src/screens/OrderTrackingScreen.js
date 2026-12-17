import { useContext, useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext, ORDER_STATUSES } from '../context/AuthContext';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

const STEPS = [
  { key: 'รอตรวจสอบสลิป', label: 'รอตรวจสอบสลิป', icon: 'receipt-outline' },
  { key: 'กำลังเตรียมพัสดุ', label: 'กำลังเตรียมพัสดุ', icon: 'cube-outline' },
  { key: 'กำลังจัดส่ง', label: 'กำลังจัดส่ง', icon: 'car-outline' },
  { key: 'จัดส่งสำเร็จ', label: 'จัดส่งสำเร็จ', icon: 'checkmark-done-outline' },
];

function normalizeStatus(status) {
  if (status === 'สำเร็จ') return 'จัดส่งสำเร็จ';
  if (ORDER_STATUSES.includes(status)) return status;
  return 'รอตรวจสอบสลิป';
}

export default function OrderTrackingScreen({ navigation }) {
  const { user, orders } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [copiedId, setCopiedId] = useState(null);
  const [expandedSlipId, setExpandedSlipId] = useState(null);
  const [callNoticeId, setCallNoticeId] = useState(null);

  const myOrders = useMemo(() => {
    const email = user?.email || 'guest';
    return orders.filter((order) => (order.userEmail || 'guest') === email);
  }, [orders, user]);

  const handleCopyTracking = async (orderId, trackingNo) => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(trackingNo);
      } else {
        await Share.share({ message: trackingNo });
      }
    } catch {
      // Fallback: still show inline copied feedback since text is selectable
    }
    setCopiedId(orderId);
    setTimeout(() => {
      setCopiedId((prev) => (prev === orderId ? null : prev));
    }, 2000);
  };

  const handleCallCourier = (orderId, phoneNumber) => {
    if (Platform.OS === 'web') {
      setCallNoticeId((prev) => (prev === orderId ? null : orderId));
      return;
    }
    Linking.openURL(`tel:${phoneNumber.replace(/[^0-9]/g, '')}`).catch(() =>
      setCallNoticeId(orderId)
    );
  };

  return (
    <View style={styles.screen}>
      <Header title="ติดตามคำสั่งซื้อ" onBack={() => navigation.goBack()} />

      {myOrders.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cube-outline" size={40} color={colors.navy} />
          </View>
          <Text style={styles.emptyTitle}>ยังไม่มีคำสั่งซื้อ</Text>
          <Text style={styles.emptyText}>
            เมื่อคุณสั่งซื้อและแนบสลิปแล้ว สามารถติดตามสถานะพัสดุได้ที่นี่
          </Text>
          <Pressable style={styles.shopBtn} onPress={() => navigation.navigate('Home')}>
            <Ionicons name="bag-handle-outline" size={18} color={colors.white} />
            <Text style={styles.shopBtnText}>ไปเลือกสินค้า</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.summaryBanner}>
            <Ionicons name="navigate-circle-outline" size={22} color={colors.navy} />
            <Text style={styles.summaryBannerText}>
              คำสั่งซื้อของคุณทั้งหมด {myOrders.length} รายการ
            </Text>
          </View>

          {myOrders.map((order) => {
            const currentStatus = normalizeStatus(order.status);
            const currentIndex = Math.max(
              0,
              STEPS.findIndex((step) => step.key === currentStatus)
            );
            const trackingNo = order.trackingNumber || 'TH123456789';
            const showTracking = currentIndex >= 2;
            const isCopied = copiedId === order.id;
            const isSlipOpen = expandedSlipId === order.id;

            return (
              <View key={order.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.orderId}>{order.id}</Text>
                    <Text style={styles.orderDate}>{order.date}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      currentIndex === 3 && styles.statusBadgeDone,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        currentIndex === 3 && styles.statusBadgeTextDone,
                      ]}
                    >
                      {currentStatus}
                    </Text>
                  </View>
                </View>

                <View style={styles.timeline}>
                  {STEPS.map((step, index) => {
                    const done = index <= currentIndex;
                    const active = index === currentIndex;
                    const isLast = index === STEPS.length - 1;
                    return (
                      <View key={step.key} style={styles.stepRow}>
                        <View style={styles.stepIndicatorCol}>
                          <View
                            style={[
                              styles.stepCircle,
                              done && styles.stepCircleDone,
                              active && styles.stepCircleActive,
                            ]}
                          >
                            <Ionicons
                              name={done ? 'checkmark' : step.icon}
                              size={14}
                              color={done ? colors.white : colors.faint}
                            />
                          </View>
                          {!isLast ? (
                            <View
                              style={[
                                styles.stepLine,
                                index < currentIndex && styles.stepLineDone,
                              ]}
                            />
                          ) : null}
                        </View>
                        <View style={styles.stepBody}>
                          <Text
                            style={[
                              styles.stepTitle,
                              done && styles.stepTitleDone,
                              active && styles.stepTitleActive,
                            ]}
                          >
                            {index + 1}. {step.label}
                          </Text>
                          {active && index === 0 ? (
                            <Text style={styles.stepHint}>ร้านค้ากำลังตรวจสอบหลักฐานการโอนเงิน</Text>
                          ) : null}
                          {active && index === 1 ? (
                            <Text style={styles.stepHint}>กำลังแพ็กสินค้าและเตรียมส่งมอบให้ขนส่ง</Text>
                          ) : null}
                          {showTracking && index === 2 ? (
                            <View style={styles.trackingBox}>
                              <View style={styles.trackingLeft}>
                                <Text style={styles.trackingLabel}>เลขพัสดุ</Text>
                                <Text selectable style={styles.trackingCode}>
                                  {trackingNo}
                                </Text>
                              </View>
                              <Pressable
                                style={[styles.copyBtn, isCopied && styles.copyBtnDone]}
                                onPress={() => handleCopyTracking(order.id, trackingNo)}
                              >
                                <Ionicons
                                  name={isCopied ? 'checkmark' : 'copy-outline'}
                                  size={14}
                                  color={isCopied ? colors.white : colors.navy}
                                />
                                <Text style={[styles.copyText, isCopied && styles.copyTextDone]}>
                                  {isCopied ? 'คัดลอกแล้ว' : 'คัดลอก'}
                                </Text>
                              </Pressable>
                            </View>
                          ) : null}
                          {active && index === 3 ? (
                            <Text style={styles.stepHintDone}>พัสดุจัดส่งถึงผู้รับเรียบร้อยแล้ว</Text>
                          ) : null}
                        </View>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.divider} />

                <Text style={styles.subHeading}>รายการสินค้า</Text>
                {(order.items || []).map((item, idx) => (
                  <View key={item.id || `${order.id}-${idx}`} style={styles.itemRow}>
                    {item.product?.image ? (
                      <Image source={{ uri: item.product.image }} style={styles.itemThumb} />
                    ) : (
                      <View style={[styles.itemThumb, styles.itemThumbFallback]}>
                        <Ionicons name="shirt-outline" size={18} color={colors.faint} />
                      </View>
                    )}
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {item.product?.name || 'สินค้า'}
                      </Text>
                      <Text style={styles.itemMeta}>
                        ไซส์ {item.size || '-'}
                        {item.color ? ` · สี ${item.color}` : ''} × {item.quantity}
                      </Text>
                    </View>
                    <Text style={styles.itemPrice}>
                      {formatPrice((item.product?.price || 0) * (item.quantity || 1))}
                    </Text>
                  </View>
                ))}

                <View style={styles.totalBox}>
                  {order.discount > 0 ? (
                    <View style={styles.totalRow}>
                      <Text style={styles.totalMuted}>
                        ส่วนลด{order.coupon ? ` (${order.coupon})` : ''}
                      </Text>
                      <Text style={styles.discountText}>-{formatPrice(order.discount)}</Text>
                    </View>
                  ) : null}
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>ยอดชำระสุทธิ</Text>
                    <Text style={styles.totalValue}>{formatPrice(order.total)}</Text>
                  </View>
                  {order.paymentMethod === 'installment' ? (
                    <Text style={styles.installmentInfo}>
                      ผ่อน 0% × {order.installmentMonths || 3} เดือน (งวดละ {formatPrice(order.monthlyAmount || Math.ceil(order.total / (order.installmentMonths || 3)))}) · {order.installmentBank}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.addressBox}>
                  <View style={styles.addressRow}>
                    <Ionicons name="person-outline" size={15} color={colors.navy} />
                    <Text style={styles.addressText}>
                      {order.customerName || order.userName || '-'}
                    </Text>
                  </View>
                  <View style={styles.addressRow}>
                    <Ionicons name="call-outline" size={15} color={colors.navy} />
                    <Text style={styles.addressText}>{order.customerPhone || '-'}</Text>
                  </View>
                  <View style={styles.addressRow}>
                    <Ionicons name="location-outline" size={15} color={colors.navy} />
                    <Text style={styles.addressText}>
                      {order.mainAddress || order.customerAddress || '-'}
                      {order.addressDetails ? `\nรายละเอียดเพิ่มเติม: ${order.addressDetails}` : ''}
                    </Text>
                  </View>
                </View>

                <View style={styles.courierCard}>
                  <View style={styles.courierHead}>
                    <Ionicons name="car-sport-outline" size={17} color={colors.navy} />
                    <Text style={styles.courierTitle}>ข้อมูลติดต่อผู้ส่งสินค้า</Text>
                  </View>
                  <Text style={styles.courierMeta}>ขนส่ง: Flash Express Priority</Text>
                  <Text style={styles.courierMeta}>พนักงานจัดส่ง: คุณสมชาย ใจดี (สายด่วน 089-456-7890)</Text>
                  <Text style={styles.courierMeta}>เลขพัสดุ: {trackingNo}</Text>
                  <View style={styles.courierActions}>
                    <Pressable
                      style={styles.courierCallBtn}
                      onPress={() => handleCallCourier(order.id, '0894567890')}
                    >
                      <Ionicons name="call-outline" size={14} color={colors.navy} />
                      <Text style={styles.courierCallText}>โทรหาผู้ส่ง</Text>
                    </Pressable>
                    <Pressable
                      style={styles.courierChatBtn}
                      onPress={() =>
                        navigation.navigate('Chat', {
                          prefill: `สอบถามการจัดส่งคำสั่งซื้อ ${order.id} (เลขพัสดุ ${trackingNo})`,
                        })
                      }
                    >
                      <Ionicons name="chatbubble-ellipses-outline" size={14} color={colors.white} />
                      <Text style={styles.courierChatText}>ทักแชทสอบถาม</Text>
                    </Pressable>
                  </View>
                  {callNoticeId === order.id ? (
                    <Text style={styles.callNotice}>
                      โทรติดต่อพนักงานจัดส่งได้ที่เบอร์ 089-456-7890
                    </Text>
                  ) : null}
                </View>

                {order.slipUri ? (
                  <View style={styles.slipSection}>
                    <Pressable
                      style={styles.slipToggle}
                      onPress={() => setExpandedSlipId(isSlipOpen ? null : order.id)}
                    >
                      <View style={styles.slipToggleLeft}>
                        <Ionicons name="image-outline" size={16} color={colors.navy} />
                        <Text style={styles.slipToggleText}>สลิปโอนเงินที่แนบไว้</Text>
                      </View>
                      <Ionicons
                        name={isSlipOpen ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color={colors.muted}
                      />
                    </Pressable>
                    {isSlipOpen ? (
                      <Image source={{ uri: order.slipUri }} style={styles.slipImage} />
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 820, alignSelf: 'center' },
  summaryBanner: {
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
  summaryBannerText: { fontSize: 14, fontWeight: '700', color: colors.navy },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  orderId: { fontSize: 16, fontWeight: '800', color: colors.navy },
  orderDate: { marginTop: 2, fontSize: 12, color: colors.muted },
  statusBadge: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusBadgeDone: { backgroundColor: colors.successBg },
  statusBadgeText: { fontSize: 12, fontWeight: '800', color: colors.accent },
  statusBadgeTextDone: { color: colors.success },
  timeline: { marginTop: 16 },
  stepRow: { flexDirection: 'row', gap: 12 },
  stepIndicatorCol: { alignItems: 'center', width: 26 },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleDone: { backgroundColor: colors.navy, borderColor: colors.navy },
  stepCircleActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  stepLine: { width: 2, flex: 1, minHeight: 18, backgroundColor: colors.line, marginVertical: 2 },
  stepLineDone: { backgroundColor: colors.navy },
  stepBody: { flex: 1, paddingBottom: 14 },
  stepTitle: { fontSize: 13, fontWeight: '600', color: colors.faint, marginTop: 3 },
  stepTitleDone: { color: colors.navy, fontWeight: '700' },
  stepTitleActive: { color: colors.accent, fontWeight: '800' },
  stepHint: { marginTop: 3, fontSize: 12, color: colors.muted },
  stepHintDone: { marginTop: 3, fontSize: 12, color: colors.success, fontWeight: '600' },
  trackingBox: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  trackingLeft: { flex: 1 },
  trackingLabel: { fontSize: 11, color: colors.muted },
  trackingCode: { fontSize: 14, fontWeight: '800', color: colors.navy, letterSpacing: 0.6 },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  copyBtnDone: { backgroundColor: colors.success, borderColor: colors.success },
  copyText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  copyTextDone: { color: colors.white },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 12 },
  subHeading: { fontSize: 13, fontWeight: '800', color: colors.navy, marginBottom: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  itemThumb: { width: 46, height: 46, borderRadius: 10, backgroundColor: '#E7EEF4' },
  itemThumbFallback: { alignItems: 'center', justifyContent: 'center' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '700', color: colors.navy },
  itemMeta: { marginTop: 2, fontSize: 12, color: colors.muted },
  itemPrice: { fontSize: 13, fontWeight: '800', color: colors.navy },
  totalBox: {
    marginTop: 6,
    backgroundColor: colors.bg,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalMuted: { fontSize: 12, color: colors.muted },
  discountText: { fontSize: 12, fontWeight: '700', color: colors.accent },
  totalLabel: { fontSize: 14, fontWeight: '700', color: colors.navy },
  totalValue: { fontSize: 17, fontWeight: '800', color: colors.navy },
  installmentInfo: { fontSize: 12, color: colors.accent, fontWeight: '700', marginTop: 2 },
  addressBox: {
    marginTop: 10,
    backgroundColor: colors.bg,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  addressText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  courierCard: {
    marginTop: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  courierHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  courierTitle: { fontSize: 13, fontWeight: '800', color: colors.navy },
  courierMeta: { fontSize: 12, color: colors.muted },
  courierActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  courierCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingVertical: 8,
  },
  courierCallText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  courierChatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingVertical: 8,
  },
  courierChatText: { fontSize: 12, fontWeight: '800', color: colors.white },
  callNotice: { marginTop: 6, fontSize: 12, fontWeight: '700', color: colors.accent },
  slipSection: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    overflow: 'hidden',
  },
  slipToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.bg,
  },
  slipToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  slipToggleText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  slipImage: { width: '100%', height: 220, resizeMode: 'contain', backgroundColor: colors.white },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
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
    paddingHorizontal: 20,
    height: 46,
    borderRadius: 14,
  },
  shopBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
});
