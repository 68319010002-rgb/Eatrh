import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  Platform,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { calculateDiscount, COUPONS } from '../data/coupons';
import { Header } from '../components/Header';
import { colors, formatPrice } from '../theme';

const EMPTY_DISCOUNT = { valid: false, amount: 0, message: '' };
const WEB_NO_OUTLINE = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

export default function SlipPaymentScreen({ route, navigation }) {
  const {
    subtotal = 0,
    items = [],
    customerName = '',
    customerPhone = '',
    mainAddress = '',
    addressDetails = '',
    customerAddress = '',
    deliveryLocation = null,
    paymentMethod = 'promptpay',
    paymentMethodLabel = 'พร้อมเพย์ QR / โอนผ่านบัญชีธนาคาร',
    cardLast4 = '',
    walletProvider = '',
    installmentMonths = 1,
    installmentBank = '',
  } = route.params || {};

  const { saveOrder, coins, redeemedCoupons } = useContext(AuthContext);
  const { removeItemsByIds } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [discountInfo, setDiscountInfo] = useState(EMPTY_DISCOUNT);
  const [useCoins, setUseCoins] = useState(false);
  const [slipUri, setSlipUri] = useState(null);
  const [notice, setNotice] = useState(null);
  const [successOrder, setSuccessOrder] = useState(null);
  const [saving, setSaving] = useState(false);

  const afterCoupon = Math.max(0, subtotal - discountInfo.amount);
  const coinsUsed = useCoins ? Math.min(coins, afterCoupon) : 0;
  const finalTotal = Math.max(0, afterCoupon - coinsUsed);
  const finalMonthly =
    paymentMethod === 'installment' && installmentMonths > 1
      ? Math.ceil(finalTotal / installmentMonths)
      : finalTotal;

  const allAvailableCoupons = [...COUPONS, ...(redeemedCoupons || [])];

  const applyCoupon = (rawCode) => {
    const next = String(rawCode ?? couponInput).trim().toUpperCase();
    setCouponInput(next);
    const result = calculateDiscount(subtotal, next, redeemedCoupons);
    setDiscountInfo(result);
  };

  const pickSlipImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setNotice({ type: 'error', text: 'กรุณาอนุญาตให้เข้าถึงรูปภาพเพื่อแนบสลิปโอนเงิน' });
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: Platform.OS !== 'web',
        quality: 0.5,
        base64: true,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const uri = asset.base64 && asset.base64.length < 450000
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
      setSlipUri(uri);
      setNotice({ type: 'ok', text: 'แนบสลิปแล้ว พร้อมยืนยันคำสั่งซื้อ' });
    } catch {
      setNotice({ type: 'error', text: 'เลือกรูปสลิปไม่สำเร็จ ลองอีกครั้ง' });
    }
  };

  const requiresSlip = paymentMethod === 'promptpay' || paymentMethod === 'full';

  const handleConfirmOrder = async () => {
    if (saving || successOrder) return;
    if (requiresSlip && !slipUri) {
      setNotice({ type: 'error', text: 'กรุณาอัปโหลดรูปสลิปยืนยันการโอนเงินก่อนยืนยันคำสั่งซื้อ' });
      return;
    }
    setSaving(true);
    try {
      const order = await saveOrder({
        customerName,
        customerPhone,
        mainAddress: mainAddress || customerAddress,
        addressDetails,
        customerAddress: customerAddress || mainAddress,
        deliveryLocation,
        paymentMethod,
        paymentMethodLabel,
        cardLast4,
        walletProvider,
        installmentMonths,
        installmentBank,
        monthlyAmount: finalMonthly,
        items,
        subtotal,
        discount: discountInfo.amount,
        coupon: discountInfo.valid ? discountInfo.code : '',
        coinsUsed,
        total: finalTotal,
        slipUri,
      });
      removeItemsByIds(items.map((item) => item.id));
      setNotice(null);
      setSuccessOrder(order);
    } catch {
      setNotice({ type: 'error', text: 'บันทึกคำสั่งซื้อไม่สำเร็จ ลองอีกครั้ง' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <Header title="แนบสลิป" onBack={() => navigation.goBack()} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>ชำระเงิน & แนบสลิป</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{paymentMethodLabel}</Text>
          {paymentMethod === 'installment' ? (
            <>
              <Text style={styles.bankInfo}>{installmentBank}</Text>
              <Text style={styles.accountNo}>
                {formatPrice(finalMonthly)} / เดือน × {installmentMonths} งวด
              </Text>
              <Text style={styles.muted}>ผ่อนชำระ 0% ไม่มีดอกเบี้ย (จำลอง)</Text>
            </>
          ) : paymentMethod === 'card' ? (
            <>
              <Text style={styles.bankInfo}>บัตรเครดิต / บัตรเดบิต (ลงท้าย {cardLast4 || '****'})</Text>
              <Text style={styles.muted}>ระบบตัดบัตรอัตโนมัติ (จำลอง) ไม่ต้องแนบสลิป</Text>
            </>
          ) : paymentMethod === 'ewallet' ? (
            <>
              <Text style={styles.bankInfo}>{walletProvider || 'E-Wallet'}</Text>
              <Text style={styles.muted}>ชำระผ่านกระเป๋าเงินอิเล็กทรอนิกส์ (จำลอง)</Text>
            </>
          ) : paymentMethod === 'cod' ? (
            <>
              <Text style={styles.bankInfo}>ชำระเงินปลายทางเมื่อรับพัสดุ (COD)</Text>
              <Text style={styles.muted}>เตรียมยอดชำระ {formatPrice(finalTotal)} ให้พนักงานจัดส่ง (ไม่ต้องแนบสลิป)</Text>
            </>
          ) : (
            <>
              <Text style={styles.bankInfo}>ธนาคารกสิกรไทย (KBANK)</Text>
              <Text style={styles.accountNo}>123-4-56789-0</Text>
              <Text style={styles.muted}>ชื่อบัญชี: บจก.แบเบาะ แฟชั่น</Text>
            </>
          )}
          <View style={styles.receiverBox}>
            <Text style={styles.muted}>ผู้รับ: {customerName || '-'}</Text>
            {customerPhone ? <Text style={styles.muted}>โทร: {customerPhone}</Text> : null}
            {mainAddress || customerAddress ? (
              <Text style={styles.muted}>ที่อยู่หลัก: {mainAddress || customerAddress}</Text>
            ) : null}
            {addressDetails ? (
              <Text style={styles.muted}>รายละเอียดเพิ่มเติม: {addressDetails}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>โค้ดส่วนลด</Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, WEB_NO_OUTLINE]}
              placeholder="กรอกโค้ด เช่น WELCOME100"
              placeholderTextColor={colors.faint}
              value={couponInput}
              onChangeText={(text) => {
                setCouponInput(text.toUpperCase());
                setDiscountInfo(EMPTY_DISCOUNT);
              }}
              autoCapitalize="characters"
            />
            <Pressable style={styles.applyBtn} onPress={() => applyCoupon()}>
              <Text style={styles.applyBtnText}>ใช้โค้ด</Text>
            </Pressable>
          </View>
          <View style={styles.chips}>
            {allAvailableCoupons.map((coupon) => {
              const active = couponInput.trim().toUpperCase() === coupon.code && discountInfo.valid;
              return (
                <Pressable
                  key={coupon.code}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => applyCoupon(coupon.code)}
                >
                  <Text style={[styles.chipCode, active && styles.chipCodeActive]}>{coupon.code}</Text>
                  <Text style={styles.chipLabel}>{coupon.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {discountInfo.message ? (
            <View style={[styles.notice, discountInfo.valid ? styles.noticeOk : styles.noticeBad]}>
              <Ionicons
                name={discountInfo.valid ? 'checkmark-circle' : 'alert-circle'}
                size={16}
                color={discountInfo.valid ? colors.success : colors.accent}
              />
              <Text style={[styles.noticeText, { color: discountInfo.valid ? colors.success : colors.accent }]}>
                {discountInfo.message}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.coinRow}>
            <View style={styles.coinInfo}>
              <View style={styles.coinTitleRow}>
                <Ionicons name="sparkles" size={16} color={colors.accent} />
                <Text style={styles.sectionTitleNoMargin}>ใช้ Smart Coins เป็นส่วนลด</Text>
              </View>
              <Text style={styles.muted}>
                คุณมี {coins.toLocaleString('en-US')} คอยน์ (1 คอยน์ = ฿1)
              </Text>
            </View>
            <Switch
              value={useCoins}
              onValueChange={setUseCoins}
              disabled={coins <= 0 || afterCoupon <= 0}
              trackColor={{ false: colors.line, true: colors.navy }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.muted}>ยอดรวมสินค้า</Text>
            <Text style={styles.val}>{formatPrice(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.muted}>ส่วนลดโค้ด</Text>
            <Text style={[styles.val, { color: colors.accent }]}>-{formatPrice(discountInfo.amount)}</Text>
          </View>
          {coinsUsed > 0 ? (
            <View style={styles.summaryRow}>
              <Text style={styles.muted}>ส่วนลด Smart Coins ({coinsUsed} คอยน์)</Text>
              <Text style={[styles.val, { color: colors.accent }]}>-{formatPrice(coinsUsed)}</Text>
            </View>
          ) : null}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>ยอดสุทธิ</Text>
            <Text style={styles.totalVal}>{formatPrice(finalTotal)}</Text>
          </View>
          {paymentMethod === 'installment' ? (
            <Text style={styles.installmentNote}>
              ผ่อน 0% นาน {installmentMonths} เดือน · งวดละ {formatPrice(finalMonthly)}
            </Text>
          ) : null}
        </View>

        {paymentMethod !== 'cod' && paymentMethod !== 'card' ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {requiresSlip ? 'แนบสลิปยืนยันการโอนเงิน *' : 'แนบหลักฐานการชำระเงิน (ไม่บังคับ)'}
            </Text>
            <Pressable style={styles.uploadBox} onPress={pickSlipImage}>
              {slipUri ? (
                <Image source={{ uri: slipUri }} style={styles.slipPreview} />
              ) : (
                <View style={styles.uploadEmpty}>
                  <Ionicons name="image-outline" size={28} color={colors.navy} />
                  <Text style={styles.uploadText}>กดเพื่อเลือกรูปสลิปจากเครื่อง</Text>
                </View>
              )}
            </Pressable>
          </View>
        ) : null}

        {notice ? (
          <View style={[styles.notice, notice.type === 'ok' ? styles.noticeOk : styles.noticeBad]}>
            <Ionicons
              name={notice.type === 'ok' ? 'checkmark-circle' : 'alert-circle'}
              size={16}
              color={notice.type === 'ok' ? colors.success : colors.accent}
            />
            <Text style={[styles.noticeText, { color: notice.type === 'ok' ? colors.success : colors.accent }]}>
              {notice.text}
            </Text>
          </View>
        ) : null}

        <Pressable style={styles.confirmBtn} onPress={handleConfirmOrder}>
          <Text style={styles.confirmText}>
            {saving ? 'กำลังบันทึก...' : `ยืนยันการชำระเงิน (${formatPrice(finalTotal)})`}
          </Text>
        </Pressable>
      </ScrollView>

      {successOrder ? (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Ionicons name="checkmark-circle" size={48} color={colors.success} />
            <Text style={styles.modalTitle}>สั่งซื้อสำเร็จ</Text>
            <Text style={styles.modalBody}>
              หมายเลขคำสั่งซื้อ {successOrder.id}
              {'\n'}
              ระบบบันทึกหลักฐานและคำสั่งซื้อแล้ว
            </Text>
            {successOrder.earnedCoins > 0 ? (
              <View style={styles.earnedBadge}>
                <Ionicons name="sparkles" size={14} color={colors.navy} />
                <Text style={styles.earnedBadgeText}>
                  ได้รับ +{successOrder.earnedCoins} Smart Coins!
                </Text>
              </View>
            ) : null}
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalBtnPrimary}
                onPress={() =>
                  navigation.reset({
                    index: 1,
                    routes: [{ name: 'Home' }, { name: 'OrderTracking' }],
                  })
                }
              >
                <Ionicons name="cube-outline" size={16} color={colors.white} />
                <Text style={styles.modalBtnText}>ติดตามคำสั่งซื้อ</Text>
              </Pressable>
              <Pressable
                style={styles.modalBtnSecondary}
                onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] })}
              >
                <Text style={styles.modalBtnSecondaryText}>กลับหน้าแรก</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40, width: '100%', maxWidth: 760, alignSelf: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy, marginBottom: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.navy, marginBottom: 8 },
  sectionTitleNoMargin: { fontSize: 15, fontWeight: '800', color: colors.navy },
  bankInfo: { fontSize: 15, fontWeight: '600', color: colors.text },
  accountNo: { fontSize: 20, fontWeight: '800', color: colors.accent, marginVertical: 4 },
  muted: { fontSize: 13, color: colors.muted, lineHeight: 20 },
  receiverBox: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.line, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    padding: 12,
    color: colors.text,
  },
  applyBtn: {
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 10,
  },
  applyBtnText: { color: colors.white, fontWeight: '800' },
  chips: { marginTop: 12, gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.bg,
  },
  chipActive: { borderColor: colors.success, backgroundColor: colors.successBg },
  chipCode: { fontSize: 13, fontWeight: '800', color: colors.navy },
  chipCodeActive: { color: colors.success },
  chipLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  coinRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  coinInfo: { flex: 1, gap: 4 },
  coinTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  notice: {
    marginTop: 10,
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noticeOk: { backgroundColor: colors.successBg },
  noticeBad: { backgroundColor: colors.accentLight },
  noticeText: { flex: 1, fontSize: 13, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  val: { fontSize: 14, fontWeight: '700', color: colors.text },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 10 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: colors.navy },
  totalVal: { fontSize: 18, fontWeight: '800', color: colors.navy },
  installmentNote: { marginTop: 6, fontSize: 12, fontWeight: '700', color: colors.accent, textAlign: 'right' },
  uploadBox: {
    height: 180,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.navy,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  uploadEmpty: { alignItems: 'center', gap: 8 },
  uploadText: { color: colors.navy, fontWeight: '700' },
  slipPreview: { width: '100%', height: '100%', resizeMode: 'contain' },
  confirmBtn: {
    backgroundColor: colors.navy,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  confirmText: { color: colors.white, fontSize: 16, fontWeight: '800' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 41, 66, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: { marginTop: 8, fontSize: 20, fontWeight: '800', color: colors.navy },
  modalBody: { marginTop: 8, textAlign: 'center', color: colors.muted, lineHeight: 22 },
  earnedBadge: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  earnedBadgeText: { fontSize: 13, fontWeight: '800', color: colors.navy },
  modalActions: {
    marginTop: 18,
    width: '100%',
    gap: 8,
  },
  modalBtnPrimary: {
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  modalBtnSecondary: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: { color: colors.white, fontWeight: '800' },
  modalBtnSecondaryText: { color: colors.navy, fontWeight: '800' },
});
