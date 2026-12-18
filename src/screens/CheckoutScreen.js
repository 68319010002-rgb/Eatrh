import { useContext, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { FakeQr } from '../components/FakeQr';
import { InteractiveMap } from '../components/InteractiveMap';
import { colors, formatPrice } from '../theme';

const PAYMENT_METHODS = [
  {
    id: 'promptpay',
    title: 'พร้อมเพย์ QR / โอนผ่านบัญชีธนาคาร',
    sub: 'สแกน QR Code หรือโอนเงินแล้วแนบสลิปยืนยัน',
    icon: 'qr-code-outline',
  },
  {
    id: 'card',
    title: 'บัตรเครดิต / บัตรเดบิต',
    sub: 'ชำระผ่านบัตร Visa, Mastercard, JCB (จำลอง)',
    icon: 'card-outline',
  },
  {
    id: 'ewallet',
    title: 'E-Wallet (TrueMoney / ShopeePay / LINE Pay)',
    sub: 'เลือกกระเป๋าเงินอิเล็กทรอนิกส์ที่ต้องการชำระ',
    icon: 'wallet-outline',
  },
  {
    id: 'installment',
    title: 'ผ่อนชำระ 0% (3, 6, 10 เดือน)',
    sub: 'แบ่งจ่ายรายเดือน ดอกเบี้ย 0% ไม่มีค่าธรรมเนียม',
    icon: 'calendar-outline',
    badge: 'ดอกเบี้ย 0%',
  },
  {
    id: 'cod',
    title: 'เก็บเงินปลายทาง (COD)',
    sub: 'ชำระเงินสดหรือสแกนจ่ายกับพนักงานขนส่งเมื่อได้รับพัสดุ (ไม่ต้องแนบสลิป)',
    icon: 'cash-outline',
  },
];

const EWALLET_PROVIDERS = [
  { id: 'truemoney', label: 'TrueMoney Wallet' },
  { id: 'shopeepay', label: 'ShopeePay' },
  { id: 'linepay', label: 'LINE Pay' },
];

const INSTALLMENT_MONTHS = [3, 6, 10];
const INSTALLMENT_BANKS = [
  { id: 'kbank', label: 'บัตรเครดิตกสิกรไทย (KBank)' },
  { id: 'scb', label: 'บัตรเครดิตไทยพาณิชย์ (SCB)' },
  { id: 'ktc', label: 'บัตรเครดิต KTC' },
];

const WEB_NO_OUTLINE = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

export default function CheckoutScreen({ navigation, route }) {
  const { selectedItems, selectedTotal } = useCart();
  const items = route.params?.checkoutItems || selectedItems;
  const total = route.params?.checkoutTotal ?? selectedTotal;
  const { user, addresses } = useContext(AuthContext);
  const defaultAddr = useMemo(
    () => addresses.find((a) => a.isDefault) || addresses[0] || null,
    [addresses]
  );
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(defaultAddr?.name || user?.name || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || user?.phone || '');
  const [mainAddress, setMainAddress] = useState(defaultAddr?.mainAddress || '');
  const [addressDetails, setAddressDetails] = useState(defaultAddr?.addressDetails || '');
  const [focusedField, setFocusedField] = useState(null);

  const [deliveryLocation, setDeliveryLocation] = useState(
    defaultAddr?.deliveryLocation || {
      lat: 13.7563,
      lng: 100.5018,
      label: 'กรุงเทพมหานคร (ค่าเริ่มต้น)',
    }
  );
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('promptpay');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [walletProvider, setWalletProvider] = useState(EWALLET_PROVIDERS[0].label);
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

  const selectedMethodObj =
    PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];

  const handleUseGps = () => {
    setGpsStatus('กำลังค้นหาตำแหน่ง GPS...');
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          setDeliveryLocation({
            lat,
            lng,
            label: `ตำแหน่ง GPS ปัจจุบัน (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          });
          setGpsStatus('ดึงพิกัด GPS ปัจจุบันสำเร็จ');
        },
        () => {
          const lat = 13.7468;
          const lng = 100.5349;
          setDeliveryLocation({
            lat,
            lng,
            label: 'ปทุมวัน, กรุงเทพมหานคร (GPS จำลอง)',
          });
          setGpsStatus('ใช้พิกัด GPS จำลองเรียบร้อย');
        },
        { timeout: 5000 }
      );
    } else {
      const lat = 13.7468;
      const lng = 100.5349;
      setDeliveryLocation({
        lat,
        lng,
        label: 'ปทุมวัน, กรุงเทพมหานคร (GPS จำลอง)',
      });
      setGpsStatus('ใช้พิกัด GPS จำลองเรียบร้อย');
    }
  };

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
    if (paymentMethod === 'card') {
      const cardDigits = cardNumber.replace(/\D/g, '');
      if (cardDigits.length < 12) {
        setError('กรุณากรอกหมายเลขบัตรเครดิต/เดบิตอย่างน้อย 12 หลัก');
        return;
      }
      if (!cardExpiry.trim() || cardExpiry.trim().length < 4) {
        setError('กรุณากรอกวันหมดอายุบัตร (MM/YY)');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setError('กรุณากรอกรหัส CVV 3-4 หลัก');
        return;
      }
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
      deliveryLocation,
      paymentMethod,
      paymentMethodLabel: selectedMethodObj.title,
      cardLast4: paymentMethod === 'card' ? cardNumber.replace(/\D/g, '').slice(-4) : '',
      walletProvider: paymentMethod === 'ewallet' ? walletProvider : '',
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
            {addresses.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.savedAddrRow}
              >
                {addresses.map((addr) => (
                  <Pressable
                    key={addr.id}
                    style={styles.savedAddrChip}
                    onPress={() => {
                      setName(addr.name);
                      setPhone(addr.phone);
                      setMainAddress(addr.mainAddress);
                      setAddressDetails(addr.addressDetails || '');
                      if (addr.deliveryLocation) setDeliveryLocation(addr.deliveryLocation);
                      setError('');
                    }}
                  >
                    <Ionicons name="bookmark-outline" size={13} color={colors.navy} />
                    <Text style={styles.savedAddrText}>
                      {addr.label || 'ที่อยู่'} {addr.isDefault ? '(หลัก)' : ''}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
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

            <Text style={styles.fieldLabel}>3. ปักหมุดตำแหน่งจัดส่ง</Text>
            <View style={styles.pinSummaryBox}>
              <Ionicons name="location" size={18} color={colors.accent} />
              <View style={styles.pinSummaryCopy}>
                <Text style={styles.pinSummaryLabel}>{deliveryLocation.label}</Text>
                <Text style={styles.pinCoords}>
                  Lat: {deliveryLocation.lat.toFixed(5)} · Lng: {deliveryLocation.lng.toFixed(5)}
                </Text>
              </View>
            </View>
            <View style={styles.pinBtnRow}>
              <Pressable style={styles.pinMapBtn} onPress={() => setMapModalOpen(true)}>
                <Ionicons name="map-outline" size={16} color={colors.white} />
                <Text style={styles.pinMapBtnText}>เลือกตำแหน่งบนแผนที่</Text>
              </Pressable>
              <Pressable style={styles.pinGpsBtn} onPress={handleUseGps}>
                <Ionicons name="locate-outline" size={16} color={colors.navy} />
                <Text style={styles.pinGpsBtnText}>ใช้ตำแหน่งปัจจุบัน (GPS)</Text>
              </Pressable>
            </View>
            {gpsStatus ? <Text style={styles.gpsStatus}>{gpsStatus}</Text> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>ช่องทางการชำระเงิน</Text>
            <View style={styles.methodList}>
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method.id;
                return (
                  <Pressable
                    key={method.id}
                    style={[styles.methodCard, active && styles.methodCardActive]}
                    onPress={() => {
                      setPaymentMethod(method.id);
                      setError('');
                    }}
                  >
                    <View style={styles.methodHead}>
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={active ? colors.navy : colors.faint}
                      />
                      <Ionicons name={method.icon} size={17} color={colors.navy} />
                      <Text style={styles.methodTitle}>{method.title}</Text>
                      {method.badge ? (
                        <View style={styles.zeroBadge}>
                          <Text style={styles.zeroBadgeText}>{method.badge}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.methodSub}>{method.sub}</Text>
                  </Pressable>
                );
              })}
            </View>

            {paymentMethod === 'promptpay' ? (
              <View style={styles.subPanel}>
                <Text style={styles.qrHint}>สแกนเพื่อชำระ {formatPrice(total)} · จำลองเท่านั้น</Text>
                <View style={styles.qrWrap}>
                  <FakeQr value={qrValue} />
                </View>
                <Text style={styles.qrName}>SMART FASHION PAY</Text>
              </View>
            ) : null}

            {paymentMethod === 'card' ? (
              <View style={styles.subPanel}>
                <Text style={styles.subLabel}>ข้อมูลบัตรเครดิต / บัตรเดบิต (จำลอง)</Text>
                <TextInput
                  value={cardNumber}
                  onFocus={() => setFocusedField('cardNumber')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={(text) => {
                    setCardNumber(text);
                    setError('');
                  }}
                  placeholder="หมายเลขบัตร 16 หลัก (เช่น 4532 •••• •••• 1234)"
                  placeholderTextColor={colors.faint}
                  keyboardType="numeric"
                  style={inputStyle('cardNumber')}
                />
                <View style={styles.cardRow}>
                  <TextInput
                    value={cardExpiry}
                    onFocus={() => setFocusedField('cardExpiry')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(text) => {
                      setCardExpiry(text);
                      setError('');
                    }}
                    placeholder="MM/YY"
                    placeholderTextColor={colors.faint}
                    style={[inputStyle('cardExpiry'), styles.halfInput]}
                  />
                  <TextInput
                    value={cardCvv}
                    onFocus={() => setFocusedField('cardCvv')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(text) => {
                      setCardCvv(text);
                      setError('');
                    }}
                    placeholder="CVV"
                    placeholderTextColor={colors.faint}
                    keyboardType="numeric"
                    secureTextEntry
                    style={[inputStyle('cardCvv'), styles.halfInput]}
                  />
                </View>
              </View>
            ) : null}

            {paymentMethod === 'ewallet' ? (
              <View style={styles.subPanel}>
                <Text style={styles.subLabel}>เลือกผู้ให้บริการ E-Wallet</Text>
                <View style={styles.bankList}>
                  {EWALLET_PROVIDERS.map((wallet) => {
                    const active = walletProvider === wallet.label;
                    return (
                      <Pressable
                        key={wallet.id}
                        style={[styles.bankChip, active && styles.bankChipActive]}
                        onPress={() => setWalletProvider(wallet.label)}
                      >
                        <Ionicons
                          name="wallet-outline"
                          size={15}
                          color={active ? colors.white : colors.navy}
                        />
                        <Text style={[styles.bankText, active && styles.bankTextActive]}>
                          {wallet.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {paymentMethod === 'installment' ? (
              <View style={styles.subPanel}>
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

                <Text style={styles.subLabel}>บัตรเครดิตที่รองรับ (จำลอง)</Text>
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
                    ยอดผ่อนต่อเดือน:{' '}
                    <Text style={styles.installmentBold}>
                      {formatPrice(monthlyAmount)} × {installmentMonths} เดือน
                    </Text>
                  </Text>
                </View>
              </View>
            ) : null}

            {paymentMethod === 'cod' ? (
              <View style={styles.codBox}>
                <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
                <Text style={styles.codText}>
                  เก็บเงินปลายทาง (COD) ไม่ต้องแนบสลิป สามารถกดดำเนินการเพื่อใช้โค้ดส่วนลด/คอยน์ และยืนยันคำสั่งซื้อได้ทันที
                </Text>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.accent} />
                <Text style={styles.error}>{error}</Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable style={styles.confirm} onPress={confirm}>
            <Text style={styles.confirmText}>
              {paymentMethod === 'cod'
                ? 'ดำเนินการยืนยันคำสั่งซื้อ (COD)'
                : 'ดำเนินการชำระเงิน / ใช้โค้ดส่วนลด'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={mapModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMapModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMapModalOpen(false)}>
          <Pressable style={styles.mapModalCard} onPress={() => {}}>
            <View style={styles.mapModalHead}>
              <View style={styles.mapModalTitleRow}>
                <Ionicons name="location-outline" size={20} color={colors.navy} />
                <Text style={styles.mapModalTitle}>ปักหมุดตำแหน่งจัดส่ง</Text>
              </View>
              <Pressable onPress={() => setMapModalOpen(false)} style={styles.mapModalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>

            <Text style={styles.mapModalSub}>
              คลิกหรือลากหมุดบนแผนที่เพื่อเลือกจุดส่งสินค้าที่ต้องการ
            </Text>

            <InteractiveMap
              mode="picker"
              pin={deliveryLocation}
              onSelectPin={(nextPin) => setDeliveryLocation(nextPin)}
              height={270}
            />

            <View style={styles.mapCoordBar}>
              <Text style={styles.mapCoordText}>
                พิกัดที่เลือก: {deliveryLocation.lat.toFixed(5)}, {deliveryLocation.lng.toFixed(5)}
              </Text>
            </View>

            <Pressable style={styles.mapConfirmBtn} onPress={() => setMapModalOpen(false)}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.white} />
              <Text style={styles.mapConfirmText}>ยืนยันตำแหน่งนี้</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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
  savedAddrRow: { gap: 8, marginTop: 10 },
  savedAddrChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  savedAddrText: { fontSize: 12, fontWeight: '700', color: colors.navy },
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
  pinSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
  },
  pinSummaryCopy: { flex: 1 },
  pinSummaryLabel: { fontSize: 13, fontWeight: '700', color: colors.navy },
  pinCoords: { fontSize: 11, color: colors.muted, marginTop: 2 },
  pinBtnRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  pinMapBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  pinMapBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  pinGpsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  pinGpsBtnText: { color: colors.navy, fontSize: 12, fontWeight: '700' },
  gpsStatus: { marginTop: 6, fontSize: 12, color: colors.success, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  mapModalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  mapModalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mapModalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mapModalTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  mapModalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapModalSub: { fontSize: 12, color: colors.muted },
  mapCoordBar: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  mapCoordText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  mapConfirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.navy,
    height: 46,
    borderRadius: 12,
  },
  mapConfirmText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  errorBox: {
    marginTop: 12,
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
  subPanel: {
    marginTop: 12,
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  subLabel: { fontSize: 12, fontWeight: '700', color: colors.navy },
  cardRow: { flexDirection: 'row', gap: 8 },
  halfInput: { flex: 1 },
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
  qrHint: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  qrWrap: { marginTop: 6, alignItems: 'center' },
  qrName: {
    textAlign: 'center',
    letterSpacing: 1.6,
    fontSize: 12,
    fontWeight: '800',
    color: colors.navy,
  },
  codBox: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.successBg,
    borderRadius: 12,
    padding: 12,
  },
  codText: { flex: 1, fontSize: 12, color: colors.success, fontWeight: '700', lineHeight: 18 },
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
