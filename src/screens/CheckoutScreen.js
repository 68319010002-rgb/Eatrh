import { useContext, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { FakeQr } from '../components/FakeQr';
import { colors, formatPrice } from '../theme';

const INSTALLMENT_MONTHS = [3, 6, 10];
const INSTALLMENT_BANKS = [
  { id: 'kbank', label: 'บัตรเครดิตกสิกรไทย (KBank)' },
  { id: 'scb', label: 'บัตรเครดิตไทยพาณิชย์ (SCB)' },
  { id: 'ktc', label: 'บัตรเครดิต KTC' },
];

const WEB_NO_OUTLINE = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

export default function CheckoutScreen({ navigation }) {
  const { items, total } = useCart();
  const { user } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [mainAddress, setMainAddress] = useState('');
  const [addressDetails, setAddressDetails] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('full');
  const [installmentMonths, setInstallmentMonths] = useState(3);
  const [installmentBank, setInstallmentBank] = useState(INSTALLMENT_BANKS[0].label);
  const [error, setError] = useState('');

  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const monthlyAmount = useMemo(
    () => Math.ceil(total / installmentMonths),
    [total, installmentMonths]
  );

  const combinedAddress = useMemo(() => {
    const main = mainAddress.trim();
    const extra = addressDetails.trim();
    return extra ? `${main} (${extra})` : main;
  }, [mainAddress, addressDetails]);

  const qrValue = useMemo(
    () => `SMART-FASHION|${name.trim()}|${phone.trim()}|${combinedAddress}|${total}|${quantity}`,
    [name, phone, combinedAddress, total, quantity]
  );

  const inputStyle = (field, extra) => [
    styles.input,
    WEB_NO_OUTLINE,
    focusedField === field && styles.inputFocused,
    extra,
  ];

  const confirm = () => {
    const phoneDigits = phone.replace(/\D/g, '');
    if (!name.trim()) {
      setError('กรุณากรอกชื่อ-นามสกุลผู้รับสินค้า');
      return;
    }
    if (!phone.trim() || phoneDigits.length < 9 || phoneDigits.length > 10) {
      setError('กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (ตัวเลข 9-10 หลัก)');
      return;
    }
    if (!mainAddress.trim()) {
      setError('กรุณากรอกที่อยู่หลักให้ครบถ้วน');
      return;
    }
    if (items.length === 0) {
      setError('ตะกร้าว่าง ไม่มีรายการให้สั่งซื้อ');
      return;
    }
    setError('');
    navigation.navigate('SlipPayment', {
      subtotal: total,
      items,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      mainAddress: mainAddress.trim(),
      addressDetails: addressDetails.trim(),
      customerAddress: combinedAddress,
      paymentMethod,
      installmentMonths: paymentMethod === 'installment' ? installmentMonths : 1,
      installmentBank: paymentMethod === 'installment' ? installmentBank : '',
      monthlyAmount: paymentMethod === 'installment' ? monthlyAmount : total,
    });
  };

  return (
    <View style={styles.screen}>
      <Header title="ชำระเงิน" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.label}>สรุปคำสั่งซื้อ</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryMuted}>{quantity} ชิ้น</Text>
              <Text style={styles.summaryPrice}>{formatPrice(total)}</Text>
            </View>
            {items.map((item) => (
              <Text key={item.id} style={styles.line}>
                {item.product.name} · {item.size}
                {item.color ? ` · ${item.color}` : ''} × {item.quantity}
              </Text>
            ))}
            {items.length === 0 ? <Text style={styles.line}>ยังไม่มีสินค้าในตะกร้า</Text> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>ข้อมูลผู้รับและที่อยู่จัดส่ง</Text>
            <Text style={styles.fieldLabel}>ชื่อ-นามสกุลผู้รับ *</Text>
            <TextInput
              value={name}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              onChangeText={(text) => {
                setName(text);
                setError('');
              }}
              placeholder="ชื่อ-นามสกุล"
              placeholderTextColor={colors.faint}
              style={inputStyle('name')}
            />
            <Text style={styles.fieldLabel}>เบอร์โทรศัพท์ *</Text>
            <TextInput
              value={phone}
              onFocus={() => setFocusedField('phone')}
              onBlur={() => setFocusedField(null)}
              onChangeText={(text) => {
                setPhone(text);
                setError('');
              }}
              placeholder="เช่น 0812345678 (9-10 หลัก)"
              placeholderTextColor={colors.faint}
              keyboardType="phone-pad"
              style={inputStyle('phone')}
            />
            <Text style={styles.fieldLabel}>1. ที่อยู่หลัก (บังคับกรอก) *</Text>
            <TextInput
              value={mainAddress}
              onFocus={() => setFocusedField('mainAddress')}
              onBlur={() => setFocusedField(null)}
              onChangeText={(text) => {
                setMainAddress(text);
                setError('');
              }}
              placeholder="บ้านเลขที่, หมู่บ้าน/ซอย/ถนน, ตำบล/แขวง, อำเภอ/เขต, จังหวัด, รหัสไปรษณีย์"
              placeholderTextColor={colors.faint}
              style={inputStyle('mainAddress', styles.addressMain)}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <Text style={styles.fieldLabel}>2. รายละเอียดที่อยู่เพิ่มเติม (ไม่บังคับกรอก)</Text>
            <TextInput
              value={addressDetails}
              onFocus={() => setFocusedField('addressDetails')}
              onBlur={() => setFocusedField(null)}
              onChangeText={(text) => {
                setAddressDetails(text);
                setError('');
              }}
              placeholder="ชั้น/ห้อง, จุดสังเกตใกล้เคียง, คำแนะนำให้พนักงานส่งของ"
              placeholderTextColor={colors.faint}
              style={inputStyle('addressDetails', styles.addressExtra)}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
            />
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.accent} />
                <Text style={styles.error}>{error}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>วิธีการชำระเงิน</Text>
            <View style={styles.methodList}>
              <Pressable
                style={[styles.methodCard, paymentMethod === 'full' && styles.methodCardActive]}
                onPress={() => setPaymentMethod('full')}
              >
                <View style={styles.methodHead}>
                  <Ionicons
                    name={paymentMethod === 'full' ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={paymentMethod === 'full' ? colors.navy : colors.faint}
                  />
                  <Text style={styles.methodTitle}>ชำระเต็มจำนวน (QR / โอนเงิน)</Text>
                </View>
                <Text style={styles.methodSub}>สแกนจ่ายหรือแนบสลิปโอนเงินครั้งเดียว {formatPrice(total)}</Text>
              </Pressable>

              <Pressable
                style={[styles.methodCard, paymentMethod === 'installment' && styles.methodCardActive]}
                onPress={() => setPaymentMethod('installment')}
              >
                <View style={styles.methodHead}>
                  <Ionicons
                    name={paymentMethod === 'installment' ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={paymentMethod === 'installment' ? colors.navy : colors.faint}
                  />
                  <Text style={styles.methodTitle}>ผ่อนชำระ 0% (3, 6, 10 เดือน)</Text>
                  <View style={styles.zeroBadge}>
                    <Text style={styles.zeroBadgeText}>ดอกเบี้ย 0%</Text>
                  </View>
                </View>
                <Text style={styles.methodSub}>แบ่งจ่ายสบายๆ เริ่มต้น {formatPrice(Math.ceil(total / 10))}/เดือน</Text>
              </Pressable>
            </View>

            {paymentMethod === 'installment' ? (
              <View style={styles.installmentPanel}>
                <Text style={styles.subLabel}>เลือกจำนวนเดือน</Text>
                <View style={styles.monthRow}>
                  {INSTALLMENT_MONTHS.map((m) => {
                    const active = installmentMonths === m;
                    return (
                      <Pressable
                        key={m}
                        style={[styles.monthChip, active && styles.monthChipActive]}
                        onPress={() => setInstallmentMonths(m)}
                      >
                        <Text style={[styles.monthText, active && styles.monthTextActive]}>
                          {m} เดือน
                        </Text>
                        <Text style={[styles.monthPrice, active && styles.monthPriceActive]}>
                          {formatPrice(Math.ceil(total / m))}/ด.
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.subLabel}>บัตรเครดิต / ช่องทางที่รองรับ (จำลอง)</Text>
                <View style={styles.bankList}>
                  {INSTALLMENT_BANKS.map((bank) => {
                    const active = installmentBank === bank.label;
                    return (
                      <Pressable
                        key={bank.id}
                        style={[styles.bankChip, active && styles.bankChipActive]}
                        onPress={() => setInstallmentBank(bank.label)}
                      >
                        <Ionicons
                          name="card-outline"
                          size={15}
                          color={active ? colors.white : colors.navy}
                        />
                        <Text style={[styles.bankText, active && styles.bankTextActive]}>
                          {bank.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.installmentSummary}>
                  <Text style={styles.installmentSummaryText}>
                    ยอดผ่อนต่อเดือน: <Text style={styles.installmentBold}>{formatPrice(monthlyAmount)} × {installmentMonths} เดือน</Text>
                  </Text>
                </View>
              </View>
            ) : (
              <>
                <Text style={styles.qrHint}>สแกนเพื่อชำระ {formatPrice(total)} · จำลองเท่านั้น</Text>
                <View style={styles.qrWrap}>
                  <FakeQr value={qrValue} />
                </View>
                <Text style={styles.qrName}>SMART FASHION PAY</Text>
              </>
            )}
            <Text style={styles.keepCart}>ตะกร้าจะยังอยู่จนกว่าจะแนบสลิปและยืนยันคำสั่งซื้อสำเร็จ</Text>
          </View>
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable style={styles.confirm} onPress={confirm}>
            <Text style={styles.confirmText}>ดำเนินการแนบสลิป / ใช้โค้ดส่วนลด & คอยน์</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: { padding: 16, gap: 12, width: '100%', maxWidth: 760, alignSelf: 'center' },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
  },
  label: { fontSize: 15, fontWeight: '800', color: colors.navy },
  summaryRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  summaryMuted: { color: colors.muted, fontSize: 14 },
  summaryPrice: { fontSize: 20, fontWeight: '800', color: colors.navy },
  line: { marginTop: 8, fontSize: 13, color: colors.muted },
  fieldLabel: { marginTop: 14, marginBottom: 6, fontSize: 13, fontWeight: '600', color: colors.navy },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.white,
  },
  inputFocused: {
    borderColor: colors.navy,
    borderWidth: 1.5,
  },
  addressMain: { minHeight: 94, lineHeight: 22 },
  addressExtra: { minHeight: 72, lineHeight: 22 },
  errorBox: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentLight,
    borderRadius: 12,
    padding: 10,
  },
  error: { flex: 1, color: colors.accent, fontSize: 13, fontWeight: '700' },
  methodList: { marginTop: 12, gap: 10 },
  methodCard: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 12,
    backgroundColor: colors.bg,
  },
  methodCardActive: {
    borderColor: colors.navy,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
  },
  methodHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  methodTitle: { fontSize: 14, fontWeight: '800', color: colors.navy, flex: 1 },
  methodSub: { marginTop: 4, marginLeft: 26, fontSize: 12, color: colors.muted },
  zeroBadge: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  zeroBadgeText: { fontSize: 11, fontWeight: '800', color: colors.accent },
  installmentPanel: {
    marginTop: 12,
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  subLabel: { fontSize: 12, fontWeight: '700', color: colors.navy },
  monthRow: { flexDirection: 'row', gap: 8 },
  monthChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    alignItems: 'center',
  },
  monthChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  monthText: { fontSize: 13, fontWeight: '800', color: colors.navy },
  monthTextActive: { color: colors.white },
  monthPrice: { marginTop: 2, fontSize: 11, color: colors.muted, fontWeight: '600' },
  monthPriceActive: { color: '#DCE4EC' },
  bankList: { gap: 6 },
  bankChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: colors.surface,
  },
  bankChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  bankText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  bankTextActive: { color: colors.white },
  installmentSummary: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  installmentSummaryText: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  installmentBold: { color: colors.navy, fontWeight: '800' },
  qrHint: { marginTop: 14, fontSize: 13, color: colors.muted },
  qrWrap: { marginTop: 14, alignItems: 'center' },
  qrName: {
    marginTop: 12,
    textAlign: 'center',
    letterSpacing: 1.6,
    fontSize: 12,
    fontWeight: '800',
    color: colors.navy,
  },
  keepCart: { marginTop: 12, textAlign: 'center', fontSize: 12, color: colors.muted },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  confirm: {
    backgroundColor: colors.navy,
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  confirmText: { color: colors.white, fontSize: 15, fontWeight: '800' },
});
