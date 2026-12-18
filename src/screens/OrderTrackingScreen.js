import { useContext, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext, ORDER_STATUSES } from '../context/AuthContext';
import { Header } from '../components/Header';
import { InteractiveMap, STORE_LOCATION } from '../components/InteractiveMap';
import { colors, formatPrice } from '../theme';

const STEPS = [
  { key: 'รอตรวจสอบสลิป', label: 'รอตรวจสอบสลิป', icon: 'receipt-outline' },
  { key: 'กำลังเตรียมพัสดุ', label: 'กำลังเตรียมพัสดุ', icon: 'cube-outline' },
  { key: 'กำลังจัดส่ง', label: 'กำลังจัดส่ง', icon: 'car-outline' },
  { key: 'จัดส่งสำเร็จ', label: 'จัดส่งสำเร็จ', icon: 'checkmark-done-outline' },
];

const DEFAULT_DEST = {
  lat: 13.7563,
  lng: 100.5018,
  label: 'ปลายทางจัดส่ง',
};

function normalizeStatus(status) {
  if (status === 'สำเร็จ') return 'จัดส่งสำเร็จ';
  if (ORDER_STATUSES.includes(status)) return status;
  return 'รอตรวจสอบสลิป';
}

function calcDistanceKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.max(0.4, R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s)));
}

export default function OrderTrackingScreen({ navigation, route }) {
  const { user, orders, reviews, addOrderReview } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [statusFilter, setStatusFilter] = useState(route?.params?.initialStatus || 'all');
  const [detailOrder, setDetailOrder] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedSlipId, setExpandedSlipId] = useState(null);
  const [callNoticeId, setCallNoticeId] = useState(null);
  const [courierStep, setCourierStep] = useState(0.35);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImageUri, setReviewImageUri] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (route?.params?.initialStatus) {
      setStatusFilter(route.params.initialStatus);
    }
  }, [route?.params?.initialStatus]);

  const myOrders = useMemo(() => {
    const email = user?.email || 'guest';
    return orders.filter((order) => (order.userEmail || 'guest') === email);
  }, [orders, user]);

  const statusCounts = useMemo(() => {
    const counts = {
      all: myOrders.length,
      รอตรวจสอบสลิป: 0,
      กำลังเตรียมพัสดุ: 0,
      กำลังจัดส่ง: 0,
      จัดส่งสำเร็จ: 0,
    };
    myOrders.forEach((o) => {
      const s = normalizeStatus(o.status);
      if (counts[s] !== undefined) counts[s] += 1;
    });
    return counts;
  }, [myOrders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return myOrders;
    return myOrders.filter((o) => normalizeStatus(o.status) === statusFilter);
  }, [myOrders, statusFilter]);

  const hasShippingOrder = useMemo(
    () => myOrders.some((o) => normalizeStatus(o.status) === 'กำลังจัดส่ง'),
    [myOrders]
  );

  useEffect(() => {
    if (!hasShippingOrder) return undefined;
    const timer = setInterval(() => {
      setCourierStep((prev) => (prev >= 0.9 ? 0.25 : Number((prev + 0.12).toFixed(2))));
    }, 2500);
    return () => clearInterval(timer);
  }, [hasShippingOrder]);

  const handleCopyTracking = async (orderId, trackingNo) => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(trackingNo);
      } else {
        await Share.share({ message: trackingNo });
      }
    } catch {
      // Fallback: inline copied feedback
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

  const openGoogleMapsDirections = (dest) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`;
    Linking.openURL(url).catch(() => {});
  };

  const openReviewModal = (orderId, item) => {
    setReviewTarget({ orderId, item });
    setReviewRating(5);
    setReviewComment('');
    setReviewImageUri('');
    setReviewError('');
  };

  const pickReviewImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setReviewError('กรุณาอนุญาตการเข้าถึงรูปภาพ');
          return;
        }
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.4,
        base64: true,
      });
      if (res.canceled || !res.assets?.length) return;
      const asset = res.assets[0];
      const uri =
        asset.base64 && asset.base64.length < 400000
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
      setReviewImageUri(uri);
    } catch {
      setReviewError('เลือกรูปไม่สำเร็จ ลองอีกครั้ง');
    }
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    if (!reviewComment.trim()) {
      setReviewError('กรุณาพิมพ์ข้อความรีวิวสินค้าสักเล็กน้อย');
      return;
    }
    await addOrderReview({
      orderId: reviewTarget.orderId,
      productId: reviewTarget.item.product?.id,
      rating: reviewRating,
      comment: reviewComment.trim(),
      imageUri: reviewImageUri,
    });
    setReviewTarget(null);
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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterBar}
          >
            <Pressable
              style={[styles.filterPill, statusFilter === 'all' && styles.filterPillActive]}
              onPress={() => setStatusFilter('all')}
            >
              <Text style={[styles.filterPillText, statusFilter === 'all' && styles.filterPillTextActive]}>
                ทั้งหมด ({statusCounts.all})
              </Text>
            </Pressable>
            {STEPS.map((st) => {
              const active = statusFilter === st.key;
              const cnt = statusCounts[st.key] || 0;
              return (
                <Pressable
                  key={st.key}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setStatusFilter(st.key)}
                >
                  <Ionicons
                    name={st.icon}
                    size={14}
                    color={active ? colors.white : colors.navy}
                  />
                  <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                    {st.label}
                  </Text>
                  {cnt > 0 ? (
                    <View style={[styles.filterBadge, active && styles.filterBadgeActive]}>
                      <Text style={[styles.filterBadgeText, active && styles.filterBadgeTextActive]}>
                        {cnt}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>

          {filteredOrders.length === 0 ? (
            <View style={styles.emptyFilter}>
              <Ionicons name="cube-outline" size={32} color={colors.faint} />
              <Text style={styles.emptyFilterText}>
                ไม่มีคำสั่งซื้อในสถานะ “{statusFilter}”
              </Text>
            </View>
          ) : null}

          {filteredOrders.map((order) => {
            const currentStatus = normalizeStatus(order.status);
            const currentIndex = Math.max(
              0,
              STEPS.findIndex((step) => step.key === currentStatus)
            );
            const trackingNo = order.trackingNumber || 'TH123456789';
            const showTracking = currentIndex >= 2;
            const isCopied = copiedId === order.id;
            const isSlipOpen = expandedSlipId === order.id;

            const destPin = order.deliveryLocation?.lat
              ? order.deliveryLocation
              : DEFAULT_DEST;
            const progressRatio =
              currentIndex === 3 ? 1 : currentIndex === 2 ? courierStep : 0;
            const courierPin =
              currentIndex >= 2
                ? {
                    lat:
                      STORE_LOCATION.lat +
                      (destPin.lat - STORE_LOCATION.lat) * progressRatio,
                    lng:
                      STORE_LOCATION.lng +
                      (destPin.lng - STORE_LOCATION.lng) * progressRatio,
                  }
                : null;
            const totalKm = calcDistanceKm(STORE_LOCATION, destPin);
            const remainingKm = Math.max(0, totalKm * (1 - progressRatio));
            const etaMins = Math.max(3, Math.round(remainingKm * 4.5));

            return (
              <View key={order.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Pressable style={styles.cardHeaderLeft} onPress={() => setDetailOrder(order)}>
                    <Text style={styles.orderId}>{order.id}</Text>
                    <Text style={styles.orderDate}>{order.date}</Text>
                  </Pressable>
                  <View style={styles.cardHeaderRight}>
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
                    <Pressable style={styles.detailChip} onPress={() => setDetailOrder(order)}>
                      <Ionicons name="document-text-outline" size={13} color={colors.navy} />
                      <Text style={styles.detailChipText}>รายละเอียด</Text>
                    </Pressable>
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

                <View style={styles.mapSection}>
                  <View style={styles.mapHeader}>
                    <View style={styles.mapTitleRow}>
                      <Ionicons name="map-outline" size={17} color={colors.navy} />
                      <Text style={styles.mapTitle}>แผนที่ติดตามพัสดุแบบเรียลไทม์</Text>
                    </View>
                    {currentIndex === 2 ? (
                      <View style={styles.liveBadge}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveText}>LIVE</Text>
                      </View>
                    ) : null}
                  </View>

                  <InteractiveMap
                    mode="tracking"
                    storePin={STORE_LOCATION}
                    destPin={destPin}
                    courierPin={courierPin}
                    height={210}
                  />

                  <View style={styles.etaRow}>
                    <Text style={styles.etaText}>
                      {currentIndex === 3
                        ? 'ถึงปลายทางเรียบร้อยแล้ว'
                        : currentIndex === 2
                          ? `ระยะทางคงเหลือ ~${remainingKm.toFixed(1)} กม. · ถึงใน ~${etaMins} นาที`
                          : `ระยะทางจัดส่ง ~${totalKm.toFixed(1)} กม.`}
                    </Text>
                    <Pressable
                      style={styles.gmapBtn}
                      onPress={() => openGoogleMapsDirections(destPin)}
                    >
                      <Ionicons name="navigate-outline" size={14} color={colors.white} />
                      <Text style={styles.gmapBtnText}>เปิดเส้นทางใน Google Maps</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.divider} />

                <Text style={styles.subHeading}>รายการสินค้า</Text>
                {(order.items || []).map((item, idx) => {
                  const alreadyReviewed = reviews.some(
                    (r) => r.orderId === order.id && r.productId === item.product?.id
                  );
                  return (
                    <View key={item.id || `${order.id}-${idx}`} style={styles.itemWrap}>
                      <View style={styles.itemRow}>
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

                      {currentIndex === 3 && item.product?.id ? (
                        alreadyReviewed ? (
                          <View style={styles.reviewedPill}>
                            <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                            <Text style={styles.reviewedText}>ให้คะแนนและรีวิวสินค้านี้แล้ว</Text>
                          </View>
                        ) : (
                          <Pressable
                            style={styles.reviewBtn}
                            onPress={() => openReviewModal(order.id, item)}
                          >
                            <Ionicons name="star-outline" size={15} color={colors.navy} />
                            <Text style={styles.reviewBtnText}>ให้คะแนนและรีวิวสินค้า</Text>
                          </Pressable>
                        )
                      ) : null}
                    </View>
                  );
                })}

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
                  <Text style={styles.paymentMeta}>
                    วิธีชำระเงิน: {order.paymentMethodLabel || 'พร้อมเพย์ QR / โอนผ่านบัญชีธนาคาร'}
                    {order.paymentMethod === 'card' && order.cardLast4
                      ? ` (ลงท้าย ${order.cardLast4})`
                      : ''}
                    {order.paymentMethod === 'ewallet' && order.walletProvider
                      ? ` · ${order.walletProvider}`
                      : ''}
                  </Text>
                  {order.paymentMethod === 'installment' ? (
                    <Text style={styles.installmentInfo}>
                      ผ่อน 0% × {order.installmentMonths || 3} เดือน (งวดละ{' '}
                      {formatPrice(
                        order.monthlyAmount || Math.ceil(order.total / (order.installmentMonths || 3))
                      )}
                      ) · {order.installmentBank}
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
                      {order.deliveryLocation?.lat
                        ? `\nพิกัดหมุด: ${order.deliveryLocation.lat.toFixed(4)}, ${order.deliveryLocation.lng.toFixed(4)}`
                        : ''}
                    </Text>
                  </View>
                </View>

                <View style={styles.courierCard}>
                  <View style={styles.courierHead}>
                    <Ionicons name="car-sport-outline" size={17} color={colors.navy} />
                    <Text style={styles.courierTitle}>ข้อมูลติดต่อผู้ส่งสินค้า</Text>
                  </View>
                  <Text style={styles.courierMeta}>ขนส่ง: Flash Express Priority</Text>
                  <Text style={styles.courierMeta}>
                    พนักงานจัดส่ง: คุณสมชาย ใจดี (สายด่วน 089-456-7890)
                  </Text>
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

      <Modal
        visible={Boolean(reviewTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setReviewTarget(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setReviewTarget(null)}>
          <Pressable style={styles.reviewModalCard} onPress={() => {}}>
            <View style={styles.reviewModalHead}>
              <Text style={styles.reviewModalTitle}>ให้คะแนนและรีวิวสินค้า</Text>
              <Pressable onPress={() => setReviewTarget(null)} style={styles.reviewModalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>

            {reviewTarget ? (
              <>
                <Text style={styles.reviewProductName}>
                  {reviewTarget.item.product?.name}
                </Text>

                <View style={styles.starPickerRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Pressable key={star} onPress={() => setReviewRating(star)} hitSlop={6}>
                      <Ionicons
                        name={star <= reviewRating ? 'star' : 'star-outline'}
                        size={30}
                        color={star <= reviewRating ? colors.accent : colors.faint}
                      />
                    </Pressable>
                  ))}
                </View>

                <TextInput
                  value={reviewComment}
                  onChangeText={(text) => {
                    setReviewComment(text);
                    setReviewError('');
                  }}
                  placeholder="แชร์ความประทับใจ คุณภาพสินค้า หรือไซส์ที่ใส่..."
                  placeholderTextColor={colors.faint}
                  style={[
                    styles.reviewInput,
                    Platform.OS === 'web' ? { outlineStyle: 'none' } : null,
                  ]}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />

                <Pressable style={styles.attachBtn} onPress={pickReviewImage}>
                  <Ionicons name="image-outline" size={16} color={colors.navy} />
                  <Text style={styles.attachBtnText}>
                    {reviewImageUri ? 'เปลี่ยนรูปภาพรีวิว' : 'แนบรูปภาพรีวิว (ไม่บังคับ)'}
                  </Text>
                </Pressable>

                {reviewImageUri ? (
                  <Image source={{ uri: reviewImageUri }} style={styles.reviewPreviewImg} />
                ) : null}

                {reviewError ? <Text style={styles.reviewError}>{reviewError}</Text> : null}

                <Pressable style={styles.submitReviewBtn} onPress={submitReview}>
                  <Text style={styles.submitReviewText}>ส่งรีวิวสินค้า</Text>
                </Pressable>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={Boolean(detailOrder)}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailOrder(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setDetailOrder(null)}>
          <Pressable style={styles.detailModalCard} onPress={() => {}}>
            <View style={styles.reviewModalHead}>
              <Text style={styles.reviewModalTitle}>รายละเอียดคำสั่งซื้อ</Text>
              <Pressable onPress={() => setDetailOrder(null)} style={styles.reviewModalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            {detailOrder ? (
              <ScrollView showsVerticalScrollIndicator={false} style={styles.detailScroll}>
                <Text style={styles.orderId}>{detailOrder.id}</Text>
                <Text style={styles.orderDate}>{detailOrder.date}</Text>
                <Text style={styles.detailStatus}>
                  สถานะปัจจุบัน: {normalizeStatus(detailOrder.status)}
                </Text>
                {detailOrder.trackingNumber ? (
                  <Text style={styles.detailMeta}>เลขพัสดุ: {detailOrder.trackingNumber}</Text>
                ) : null}
                <View style={styles.addressBox}>
                  <Text style={styles.subHeading}>ข้อมูลผู้รับ & ที่อยู่จัดส่ง</Text>
                  <Text style={styles.detailMeta}>
                    ผู้รับ: {detailOrder.customerName || detailOrder.userName || '-'}
                  </Text>
                  <Text style={styles.detailMeta}>โทร: {detailOrder.customerPhone || '-'}</Text>
                  <Text style={styles.detailMeta}>
                    ที่อยู่: {detailOrder.mainAddress || detailOrder.customerAddress || '-'}
                    {detailOrder.addressDetails ? ` (${detailOrder.addressDetails})` : ''}
                  </Text>
                  {detailOrder.deliveryLocation?.lat ? (
                    <Pressable
                      style={styles.gmapBtn}
                      onPress={() => openGoogleMapsDirections(detailOrder.deliveryLocation)}
                    >
                      <Ionicons name="navigate-outline" size={14} color={colors.white} />
                      <Text style={styles.gmapBtnText}>เปิดพิกัดใน Google Maps</Text>
                    </Pressable>
                  ) : null}
                </View>

                <Text style={[styles.subHeading, { marginTop: 12 }]}>รายการสินค้าในออเดอร์</Text>
                {(detailOrder.items || []).map((item, idx) => (
                  <View key={item.id || `${detailOrder.id}-d-${idx}`} style={styles.itemRow}>
                    {item.product?.image ? (
                      <Image source={{ uri: item.product.image }} style={styles.itemThumb} />
                    ) : null}
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.product?.name || 'สินค้า'}</Text>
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
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>ยอดชำระสุทธิ</Text>
                    <Text style={styles.totalValue}>{formatPrice(detailOrder.total)}</Text>
                  </View>
                </View>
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
  mapSection: {
    marginTop: 8,
    backgroundColor: colors.bg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    gap: 10,
  },
  mapHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mapTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mapTitle: { fontSize: 13, fontWeight: '800', color: colors.navy },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  liveText: { fontSize: 10, fontWeight: '800', color: colors.accent },
  etaRow: { gap: 8 },
  etaText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  gmapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingVertical: 9,
  },
  gmapBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 12 },
  subHeading: { fontSize: 13, fontWeight: '800', color: colors.navy, marginBottom: 8 },
  itemWrap: { marginBottom: 10, gap: 6 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemThumb: { width: 46, height: 46, borderRadius: 10, backgroundColor: '#E7EEF4' },
  itemThumbFallback: { alignItems: 'center', justifyContent: 'center' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: '700', color: colors.navy },
  itemMeta: { marginTop: 2, fontSize: 12, color: colors.muted },
  itemPrice: { fontSize: 13, fontWeight: '800', color: colors.navy },
  reviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: 10,
    paddingVertical: 7,
  },
  reviewBtnText: { fontSize: 12, fontWeight: '800', color: colors.navy },
  reviewedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.successBg,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  reviewedText: { fontSize: 11, fontWeight: '700', color: colors.success },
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
  paymentMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  reviewModalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  reviewModalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reviewModalTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  reviewModalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewProductName: { fontSize: 14, fontWeight: '700', color: colors.muted },
  starPickerRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 4 },
  reviewInput: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
    minHeight: 84,
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  attachBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingVertical: 10,
  },
  attachBtnText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  reviewPreviewImg: { width: '100%', height: 130, borderRadius: 12, backgroundColor: '#E7EEF4' },
  reviewError: { fontSize: 12, fontWeight: '700', color: colors.accent },
  submitReviewBtn: {
    backgroundColor: colors.navy,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitReviewText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  filterBar: { gap: 8, paddingVertical: 2 },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterPillActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  filterPillText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  filterPillTextActive: { color: colors.white },
  filterBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  filterBadgeActive: { backgroundColor: colors.accent },
  filterBadgeText: { fontSize: 10, fontWeight: '800', color: colors.accent },
  filterBadgeTextActive: { color: colors.white },
  emptyFilter: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyFilterText: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  cardHeaderLeft: { flex: 1 },
  cardHeaderRight: { alignItems: 'flex-end', gap: 6 },
  detailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  detailChipText: { fontSize: 11, fontWeight: '700', color: colors.navy },
  detailModalCard: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  detailScroll: { maxHeight: 460 },
  detailStatus: { marginTop: 8, fontSize: 13, fontWeight: '800', color: colors.accent },
  detailMeta: { fontSize: 13, color: colors.text, lineHeight: 20 },
});
