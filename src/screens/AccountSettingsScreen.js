import { useContext, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ADMIN_EMAIL, AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { InteractiveMap } from '../components/InteractiveMap';
import { colors } from '../theme';

const BANKS = ['กสิกรไทย (KBANK)', 'ไทยพาณิชย์ (SCB)', 'กรุงไทย (KTB)', 'กรุงเทพ (BBL)', 'กรุงศรี (BAY)'];
const CARD_TYPES = ['Visa', 'Mastercard', 'JCB'];
const ADDRESS_LABELS = ['บ้าน', 'ที่ทำงาน'];
const WEB_NO_OUTLINE = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

function maskBankAccount(num) {
  const clean = String(num || '').replace(/\s+/g, '');
  if (clean.length <= 4) return clean || '-';
  return `xxx-x-x${clean.slice(-4)}`;
}

export default function AccountSettingsScreen({ navigation }) {
  const {
    user,
    switchAccount,
    changePassword,
    securityPrefs,
    updateSecurityPref,
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    paymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    savedAccounts,
  } = useContext(AuthContext);
  const insets = useSafeAreaInsets();

  const [notice, setNotice] = useState(null);

  // Password modal
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');

  // Address modal
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLabel, setAddrLabel] = useState('บ้าน');
  const [addrMain, setAddrMain] = useState('');
  const [addrDetails, setAddrDetails] = useState('');
  const [addrPin, setAddrPin] = useState(null);
  const [addrDefault, setAddrDefault] = useState(false);
  const [addrError, setAddrError] = useState('');

  // Payment method modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payKind, setPayKind] = useState('bank');
  const [bankName, setBankName] = useState(BANKS[0]);
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [cardType, setCardType] = useState(CARD_TYPES[0]);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [payDefault, setPayDefault] = useState(false);
  const [payError, setPayError] = useState('');
  const [revealedBankId, setRevealedBankId] = useState(null);

  // Switch account modal
  const [switchModalOpen, setSwitchModalOpen] = useState(false);

  const isAdmin =
    Boolean(user) &&
    user.role === 'seller' &&
    user.email?.toLowerCase() === ADMIN_EMAIL;

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 2800);
  };

  const handleChangePassword = async () => {
    if (!oldPw || !newPw || !confirmPw) {
      setPwError('กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    const res = await changePassword(oldPw, newPw);
    if (!res.ok) {
      setPwError(res.message);
      return;
    }
    setPwModalOpen(false);
    setOldPw('');
    setNewPw('');
    setConfirmPw('');
    setPwError('');
    showNotice('ok', res.message);
  };

  const openAddAddress = () => {
    setEditingAddrId(null);
    setAddrName(user?.name || '');
    setAddrPhone(user?.phone || '');
    setAddrLabel('บ้าน');
    setAddrMain('');
    setAddrDetails('');
    setAddrPin(null);
    setAddrDefault(addresses.length === 0);
    setAddrError('');
    setAddrModalOpen(true);
  };

  const openEditAddress = (item) => {
    setEditingAddrId(item.id);
    setAddrName(item.name);
    setAddrPhone(item.phone);
    setAddrLabel(item.label || 'บ้าน');
    setAddrMain(item.mainAddress);
    setAddrDetails(item.addressDetails || '');
    setAddrPin(item.deliveryLocation || null);
    setAddrDefault(Boolean(item.isDefault));
    setAddrError('');
    setAddrModalOpen(true);
  };

  const handleSaveAddress = async () => {
    if (!addrName.trim() || !addrPhone.trim() || !addrMain.trim()) {
      setAddrError('กรุณากรอกชื่อผู้รับ เบอร์โทร และที่อยู่หลักให้ครบ');
      return;
    }
    const payload = {
      name: addrName,
      phone: addrPhone,
      label: addrLabel,
      mainAddress: addrMain,
      addressDetails: addrDetails,
      deliveryLocation: addrPin,
      isDefault: addrDefault,
    };
    if (editingAddrId) {
      await updateAddress(editingAddrId, payload);
      showNotice('ok', 'อัปเดตที่อยู่เรียบร้อยแล้ว');
    } else {
      await addAddress(payload);
      showNotice('ok', 'เพิ่มที่อยู่ใหม่เรียบร้อยแล้ว');
    }
    setAddrModalOpen(false);
  };

  const handleSavePayment = async () => {
    if (payKind === 'bank') {
      if (!accountName.trim() || accountNumber.replace(/\D/g, '').length < 6) {
        setPayError('กรุณากรอกชื่อบัญชีและเลขที่บัญชีให้ถูกต้อง');
        return;
      }
      await addPaymentMethod({
        kind: 'bank',
        bankName,
        accountName,
        accountNumber,
        isDefault: payDefault,
      });
    } else {
      if (
        !accountName.trim() ||
        cardNumber.replace(/\D/g, '').length < 12 ||
        !cardExpiry.trim() ||
        cardCvv.replace(/\D/g, '').length < 3
      ) {
        setPayError('กรุณากรอกข้อมูลบัตรเครดิต/เดบิตและ CVV ให้ครบถ้วน');
        return;
      }
      await addPaymentMethod({
        kind: 'card',
        cardType,
        accountName,
        cardNumber,
        expiry: cardExpiry,
        isDefault: payDefault,
      });
    }
    setPayModalOpen(false);
    setAccountName('');
    setAccountNumber('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setPayError('');
    showNotice('ok', 'บันทึกช่องทางการเงินเรียบร้อยแล้ว');
  };

  const handleSwitchAccount = async (email) => {
    const res = await switchAccount(email);
    setSwitchModalOpen(false);
    if (res.ok) {
      const targetAdmin =
        res.user?.role === 'seller' && res.user?.email?.toLowerCase() === ADMIN_EMAIL;
      navigation.reset({
        index: 0,
        routes: [{ name: targetAdmin ? 'SellerDashboard' : 'Home' }],
      });
    }
  };

  return (
    <View style={styles.screen}>
      <Header title="ตั้งค่าบัญชีผู้ใช้" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 28) }]}
        showsVerticalScrollIndicator={false}
      >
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

        {/* 1. บัญชีและความปลอดภัย */}
        <View style={styles.card}>
          <View style={styles.catHead}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.navy} />
            <Text style={styles.catTitle}>1. บัญชีและความปลอดภัย</Text>
          </View>
          {user ? (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>อีเมลบัญชี</Text>
                <Text style={styles.infoVal}>{user.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>บทบาท</Text>
                <Text style={styles.infoVal}>{isAdmin ? 'ผู้ดูแลระบบ / ผู้ขาย' : 'ผู้ซื้อ'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>สถานะยืนยัน</Text>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={13} color={colors.success} />
                  <Text style={styles.verifiedText}>ยืนยันบัญชีแล้ว</Text>
                </View>
              </View>

              <Pressable
                style={styles.actionRowBtn}
                onPress={() => {
                  setPwError('');
                  setPwModalOpen(true);
                }}
              >
                <View style={styles.actionRowLeft}>
                  <Ionicons name="key-outline" size={18} color={colors.navy} />
                  <Text style={styles.actionRowText}>เปลี่ยนรหัสผ่าน</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>

              <View style={styles.toggleRow}>
                <View style={styles.toggleCopy}>
                  <Text style={styles.toggleTitle}>ยืนยันตัวตน 2 ชั้น (2FA จำลอง)</Text>
                  <Text style={styles.toggleSub}>เพิ่มความปลอดภัยเมื่อเข้าสู่ระบบจากอุปกรณ์ใหม่</Text>
                </View>
                <Switch
                  value={securityPrefs.twoFactor}
                  onValueChange={(v) => updateSecurityPref('twoFactor', v)}
                  trackColor={{ false: colors.line, true: colors.navy }}
                  thumbColor={colors.white}
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleCopy}>
                  <Text style={styles.toggleTitle}>แจ้งเตือนเมื่อมีการเข้าสู่ระบบใหม่</Text>
                  <Text style={styles.toggleSub}>รับการแจ้งเตือนทันทีเมื่อบัญชีถูกใช้งาน</Text>
                </View>
                <Switch
                  value={securityPrefs.loginAlert}
                  onValueChange={(v) => updateSecurityPref('loginAlert', v)}
                  trackColor={{ false: colors.line, true: colors.navy }}
                  thumbColor={colors.white}
                />
              </View>
            </>
          ) : (
            <Text style={styles.emptyText}>กรุณาเข้าสู่ระบบเพื่อจัดการความปลอดภัยบัญชี</Text>
          )}
        </View>

        {/* 2. ที่อยู่ของฉัน */}
        <View style={styles.card}>
          <View style={styles.catHeadBetween}>
            <View style={styles.catHead}>
              <Ionicons name="location-outline" size={20} color={colors.navy} />
              <Text style={styles.catTitle}>2. ที่อยู่ของฉัน ({addresses.length})</Text>
            </View>
            <Pressable style={styles.addSmallBtn} onPress={openAddAddress}>
              <Ionicons name="add" size={15} color={colors.white} />
              <Text style={styles.addSmallText}>เพิ่มที่อยู่</Text>
            </Pressable>
          </View>

          {addresses.length === 0 ? (
            <Text style={styles.emptyText}>ยังไม่มีที่อยู่ที่บันทึกไว้ กด “เพิ่มที่อยู่” เพื่อใช้งานอัตโนมัติในหน้าชำระเงิน</Text>
          ) : (
            addresses.map((addr) => (
              <View key={addr.id} style={styles.subCard}>
                <View style={styles.subCardHead}>
                  <View style={styles.badgeGroup}>
                    <View style={styles.typePill}>
                      <Text style={styles.typePillText}>{addr.label || 'บ้าน'}</Text>
                    </View>
                    {addr.isDefault ? (
                      <View style={styles.defaultPill}>
                        <Text style={styles.defaultPillText}>ค่าเริ่มต้น</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.subCardActions}>
                    <Pressable onPress={() => openEditAddress(addr)} hitSlop={6}>
                      <Ionicons name="create-outline" size={17} color={colors.navy} />
                    </Pressable>
                    <Pressable onPress={() => deleteAddress(addr.id)} hitSlop={6}>
                      <Ionicons name="trash-outline" size={17} color={colors.accent} />
                    </Pressable>
                  </View>
                </View>
                <Text style={styles.subCardTitle}>
                  {addr.name} · {addr.phone}
                </Text>
                <Text style={styles.subCardBody}>
                  {addr.mainAddress}
                  {addr.addressDetails ? ` (${addr.addressDetails})` : ''}
                </Text>
                {!addr.isDefault ? (
                  <Pressable
                    style={styles.setDefaultBtn}
                    onPress={() => setDefaultAddress(addr.id)}
                  >
                    <Text style={styles.setDefaultText}>ตั้งเป็นที่อยู่หลัก</Text>
                  </Pressable>
                ) : null}
              </View>
            ))
          )}
        </View>

        {/* 3. ข้อมูลบัญชีธนาคาร / บัตรเครดิต */}
        <View style={styles.card}>
          <View style={styles.catHeadBetween}>
            <View style={styles.catHead}>
              <Ionicons name="card-outline" size={20} color={colors.navy} />
              <Text style={styles.catTitle}>3. บัญชีธนาคาร / บัตร ({paymentMethods.length})</Text>
            </View>
            <Pressable
              style={styles.addSmallBtn}
              onPress={() => {
                setPayError('');
                setPayModalOpen(true);
              }}
            >
              <Ionicons name="add" size={15} color={colors.white} />
              <Text style={styles.addSmallText}>เพิ่มช่องทาง</Text>
            </Pressable>
          </View>

          {paymentMethods.length === 0 ? (
            <Text style={styles.emptyText}>ยังไม่มีบัญชีธนาคารหรือบัตรที่บันทึกไว้</Text>
          ) : (
            paymentMethods.map((pm) => {
              const isCard = pm.kind === 'card';
              const revealed = revealedBankId === pm.id;
              return (
                <View key={pm.id} style={styles.subCard}>
                  <View style={styles.subCardHead}>
                    <View style={styles.badgeGroup}>
                      <Ionicons
                        name={isCard ? 'card-outline' : 'business-outline'}
                        size={16}
                        color={colors.navy}
                      />
                      <Text style={styles.subCardTitle}>
                        {isCard ? `${pm.cardType} •••• ${pm.cardLast4}` : pm.bankName}
                      </Text>
                      {pm.isDefault ? (
                        <View style={styles.defaultPill}>
                          <Text style={styles.defaultPillText}>หลัก</Text>
                        </View>
                      ) : null}
                    </View>
                    <Pressable onPress={() => deletePaymentMethod(pm.id)} hitSlop={6}>
                      <Ionicons name="trash-outline" size={17} color={colors.accent} />
                    </Pressable>
                  </View>
                  <Text style={styles.subCardBody}>ชื่อ: {pm.accountName}</Text>
                  {isCard ? (
                    <Text style={styles.subCardBody}>วันหมดอายุ: {pm.expiry}</Text>
                  ) : (
                    <View style={styles.bankNumRow}>
                      <Text style={styles.subCardBody}>
                        เลขบัญชี: {revealed ? pm.accountNumber : maskBankAccount(pm.accountNumber)}
                      </Text>
                      <Pressable onPress={() => setRevealedBankId(revealed ? null : pm.id)}>
                        <Text style={styles.revealLink}>{revealed ? 'ซ่อน' : 'ดูเลขเต็ม'}</Text>
                      </Pressable>
                    </View>
                  )}
                  {!pm.isDefault ? (
                    <Pressable
                      style={styles.setDefaultBtn}
                      onPress={() => setDefaultPaymentMethod(pm.id)}
                    >
                      <Text style={styles.setDefaultText}>ตั้งเป็นช่องทางหลัก</Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            })
          )}
        </View>

        {/* 4. การจัดการบัญชี */}
        <View style={styles.card}>
          <View style={styles.catHead}>
            <Ionicons name="people-outline" size={20} color={colors.navy} />
            <Text style={styles.catTitle}>4. การจัดการบัญชี</Text>
          </View>

          <Pressable style={styles.actionRowBtn} onPress={() => setSwitchModalOpen(true)}>
            <View style={styles.actionRowLeft}>
              <Ionicons name="swap-horizontal-outline" size={18} color={colors.navy} />
              <Text style={styles.actionRowText}>
                สลับบัญชี / เปลี่ยนบัญชีผู้ใช้ ({savedAccounts.length})
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>

          {!user ? (
            <Pressable
              style={styles.loginBtn}
              onPress={() => navigation.navigate('Login')}
            >
              <Ionicons name="log-in-outline" size={18} color={colors.white} />
              <Text style={styles.logoutBtnText}>เข้าสู่ระบบ / สมัครสมาชิก</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      {/* Modal เปลี่ยนรหัสผ่าน */}
      <Modal visible={pwModalOpen} transparent animationType="fade" onRequestClose={() => setPwModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPwModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>เปลี่ยนรหัสผ่าน</Text>
              <Pressable onPress={() => setPwModalOpen(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            <TextInput
              value={oldPw}
              onChangeText={(t) => {
                setOldPw(t);
                setPwError('');
              }}
              placeholder="รหัสผ่านเดิม"
              placeholderTextColor={colors.faint}
              secureTextEntry
              style={[styles.input, WEB_NO_OUTLINE]}
            />
            <TextInput
              value={newPw}
              onChangeText={(t) => {
                setNewPw(t);
                setPwError('');
              }}
              placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
              placeholderTextColor={colors.faint}
              secureTextEntry
              style={[styles.input, WEB_NO_OUTLINE]}
            />
            <TextInput
              value={confirmPw}
              onChangeText={(t) => {
                setConfirmPw(t);
                setPwError('');
              }}
              placeholder="ยืนยันรหัสผ่านใหม่"
              placeholderTextColor={colors.faint}
              secureTextEntry
              style={[styles.input, WEB_NO_OUTLINE]}
            />
            {pwError ? <Text style={styles.modalError}>{pwError}</Text> : null}
            <Pressable style={styles.modalSubmitBtn} onPress={handleChangePassword}>
              <Text style={styles.modalSubmitText}>บันทึกรหัสผ่านใหม่</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal เพิ่ม / แก้ไขที่อยู่ */}
      <Modal visible={addrModalOpen} transparent animationType="fade" onRequestClose={() => setAddrModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setAddrModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>{editingAddrId ? 'แก้ไขที่อยู่' : 'เพิ่มที่อยู่ใหม่'}</Text>
              <Pressable onPress={() => setAddrModalOpen(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {ADDRESS_LABELS.map((lbl) => (
                  <Pressable
                    key={lbl}
                    style={[styles.choiceChip, addrLabel === lbl && styles.choiceChipActive]}
                    onPress={() => setAddrLabel(lbl)}
                  >
                    <Text style={[styles.choiceText, addrLabel === lbl && styles.choiceTextActive]}>
                      {lbl}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                value={addrName}
                onChangeText={setAddrName}
                placeholder="ชื่อผู้รับ *"
                placeholderTextColor={colors.faint}
                style={[styles.input, WEB_NO_OUTLINE]}
              />
              <TextInput
                value={addrPhone}
                onChangeText={setAddrPhone}
                placeholder="เบอร์โทรศัพท์ *"
                placeholderTextColor={colors.faint}
                keyboardType="phone-pad"
                style={[styles.input, WEB_NO_OUTLINE]}
              />
              <TextInput
                value={addrMain}
                onChangeText={setAddrMain}
                placeholder="ที่อยู่หลัก (บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์) *"
                placeholderTextColor={colors.faint}
                multiline
                style={[styles.input, styles.textArea, WEB_NO_OUTLINE]}
              />
              <TextInput
                value={addrDetails}
                onChangeText={setAddrDetails}
                placeholder="รายละเอียดเพิ่มเติม (ชั้น/ห้อง/จุดสังเกต)"
                placeholderTextColor={colors.faint}
                style={[styles.input, WEB_NO_OUTLINE]}
              />
              <Text style={styles.pinLabel}>ปักหมุดพิกัด (แตะเพื่อปักหมุดถ้าต้องการ)</Text>
              <InteractiveMap
                mode="picker"
                pin={addrPin || { lat: 13.7563, lng: 100.5018, label: 'กรุงเทพมหานคร' }}
                onSelectPin={setAddrPin}
                height={150}
              />
              <Pressable
                style={styles.checkRow}
                onPress={() => setAddrDefault((v) => !v)}
              >
                <Ionicons
                  name={addrDefault ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={addrDefault ? colors.navy : colors.faint}
                />
                <Text style={styles.checkText}>ตั้งเป็นที่อยู่หลัก (ค่าเริ่มต้น)</Text>
              </Pressable>
              {addrError ? <Text style={styles.modalError}>{addrError}</Text> : null}
              <Pressable style={styles.modalSubmitBtn} onPress={handleSaveAddress}>
                <Text style={styles.modalSubmitText}>บันทึกที่อยู่</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal เพิ่มบัญชีธนาคาร / บัตร */}
      <Modal visible={payModalOpen} transparent animationType="fade" onRequestClose={() => setPayModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPayModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>เพิ่มช่องทางการเงิน</Text>
              <Pressable onPress={() => setPayModalOpen(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            <View style={styles.chipRow}>
              <Pressable
                style={[styles.choiceChip, payKind === 'bank' && styles.choiceChipActive]}
                onPress={() => setPayKind('bank')}
              >
                <Text style={[styles.choiceText, payKind === 'bank' && styles.choiceTextActive]}>
                  บัญชีธนาคาร
                </Text>
              </Pressable>
              <Pressable
                style={[styles.choiceChip, payKind === 'card' && styles.choiceChipActive]}
                onPress={() => setPayKind('card')}
              >
                <Text style={[styles.choiceText, payKind === 'card' && styles.choiceTextActive]}>
                  บัตรเครดิต / เดบิต
                </Text>
              </Pressable>
            </View>

            {payKind === 'bank' ? (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.wrapChips}>
                  {BANKS.map((b) => (
                    <Pressable
                      key={b}
                      style={[styles.bankPill, bankName === b && styles.bankPillActive]}
                      onPress={() => setBankName(b)}
                    >
                      <Text style={[styles.bankPillText, bankName === b && styles.bankPillTextActive]}>
                        {b}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <TextInput
                  value={accountName}
                  onChangeText={setAccountName}
                  placeholder="ชื่อบัญชี *"
                  placeholderTextColor={colors.faint}
                  style={[styles.input, WEB_NO_OUTLINE]}
                />
                <TextInput
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  placeholder="เลขที่บัญชี 10 หลัก *"
                  placeholderTextColor={colors.faint}
                  keyboardType="numeric"
                  style={[styles.input, WEB_NO_OUTLINE]}
                />
              </ScrollView>
            ) : (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {CARD_TYPES.map((ct) => (
                    <Pressable
                      key={ct}
                      style={[styles.choiceChip, cardType === ct && styles.choiceChipActive]}
                      onPress={() => setCardType(ct)}
                    >
                      <Text style={[styles.choiceText, cardType === ct && styles.choiceTextActive]}>
                        {ct}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <TextInput
                  value={accountName}
                  onChangeText={setAccountName}
                  placeholder="ชื่อบนหน้าบัตร *"
                  placeholderTextColor={colors.faint}
                  style={[styles.input, WEB_NO_OUTLINE]}
                />
                <TextInput
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  placeholder="เลขบัตร 16 หลัก *"
                  placeholderTextColor={colors.faint}
                  keyboardType="numeric"
                  style={[styles.input, WEB_NO_OUTLINE]}
                />
                <View style={styles.rowGap}>
                  <TextInput
                    value={cardExpiry}
                    onChangeText={setCardExpiry}
                    placeholder="MM/YY *"
                    placeholderTextColor={colors.faint}
                    style={[styles.input, styles.half, WEB_NO_OUTLINE]}
                  />
                  <TextInput
                    value={cardCvv}
                    onChangeText={setCardCvv}
                    placeholder="CVV *"
                    placeholderTextColor={colors.faint}
                    keyboardType="numeric"
                    secureTextEntry
                    style={[styles.input, styles.half, WEB_NO_OUTLINE]}
                  />
                </View>
              </ScrollView>
            )}

            <Pressable style={styles.checkRow} onPress={() => setPayDefault((v) => !v)}>
              <Ionicons
                name={payDefault ? 'checkbox' : 'square-outline'}
                size={20}
                color={payDefault ? colors.navy : colors.faint}
              />
              <Text style={styles.checkText}>ตั้งเป็นช่องทางหลัก</Text>
            </Pressable>
            {payError ? <Text style={styles.modalError}>{payError}</Text> : null}
            <Pressable style={styles.modalSubmitBtn} onPress={handleSavePayment}>
              <Text style={styles.modalSubmitText}>บันทึกช่องทางการเงิน</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal สลับบัญชี */}
      <Modal visible={switchModalOpen} transparent animationType="fade" onRequestClose={() => setSwitchModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSwitchModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>สลับบัญชีผู้ใช้</Text>
              <Pressable onPress={() => setSwitchModalOpen(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            {savedAccounts.length === 0 ? (
              <Text style={styles.emptyText}>ยังไม่มีประวัติบัญชีที่เคยเข้าสู่ระบบในเครื่องนี้</Text>
            ) : (
              savedAccounts.map((acc) => {
                const isCurrent = user?.email?.toLowerCase() === acc.email.toLowerCase();
                return (
                  <Pressable
                    key={acc.email}
                    style={[styles.accountRow, isCurrent && styles.accountRowActive]}
                    onPress={() => handleSwitchAccount(acc.email)}
                  >
                    <View style={styles.accAvatar}>
                      <Text style={styles.accAvatarText}>
                        {(acc.name || acc.email).charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.accCopy}>
                      <Text style={styles.accName}>{acc.name}</Text>
                      <Text style={styles.accEmail}>{acc.email}</Text>
                    </View>
                    {isCurrent ? (
                      <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                    ) : (
                      <Ionicons name="arrow-forward-circle-outline" size={20} color={colors.navy} />
                    )}
                  </Pressable>
                );
              })
            )}
            <Pressable
              style={styles.addAccountBtn}
              onPress={() => {
                setSwitchModalOpen(false);
                navigation.navigate('Login');
              }}
            >
              <Ionicons name="person-add-outline" size={16} color={colors.navy} />
              <Text style={styles.addAccountText}>เพิ่มบัญชีใหม่ / เข้าสู่ระบบบัญชีอื่น</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 820, alignSelf: 'center' },
  notice: {
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noticeOk: { backgroundColor: colors.successBg },
  noticeBad: { backgroundColor: colors.accentLight },
  noticeText: { flex: 1, fontSize: 13, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  catHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catHeadBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  catTitle: { fontSize: 15, fontWeight: '800', color: colors.navy },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  infoLabel: { fontSize: 13, color: colors.muted },
  infoVal: { fontSize: 13, fontWeight: '700', color: colors.navy },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successBg,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: { fontSize: 11, fontWeight: '800', color: colors.success },
  actionRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  actionRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionRowText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 4,
  },
  toggleCopy: { flex: 1 },
  toggleTitle: { fontSize: 13, fontWeight: '700', color: colors.navy },
  toggleSub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addSmallText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  emptyText: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  subCard: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 12,
    gap: 5,
  },
  subCardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badgeGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  typePill: { backgroundColor: colors.navy, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  typePillText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  defaultPill: { backgroundColor: colors.accentLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  defaultPillText: { color: colors.accent, fontSize: 10, fontWeight: '800' },
  subCardActions: { flexDirection: 'row', gap: 12 },
  subCardTitle: { fontSize: 13, fontWeight: '800', color: colors.navy },
  subCardBody: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  bankNumRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  revealLink: { fontSize: 12, fontWeight: '700', color: colors.navy },
  setDefaultBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  setDefaultText: { fontSize: 11, fontWeight: '700', color: colors.navy },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: 12,
    height: 48,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.navy,
    borderRadius: 12,
    height: 48,
  },
  logoutBtnText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  confirmBox: {
    backgroundColor: colors.accentLight,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  confirmText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  confirmRow: { flexDirection: 'row', gap: 8 },
  confirmCancel: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  confirmCancelText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  confirmOk: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  confirmOkText: { fontSize: 12, fontWeight: '800', color: colors.white },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
  },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: { maxHeight: 380 },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
  },
  textArea: { minHeight: 74, textAlignVertical: 'top' },
  pinLabel: { fontSize: 12, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  choiceChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  choiceChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  choiceText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  choiceTextActive: { color: colors.white },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  bankPill: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.bg,
  },
  bankPillActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  bankPillText: { fontSize: 11, fontWeight: '700', color: colors.navy },
  bankPillTextActive: { color: colors.white },
  rowGap: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  checkText: { fontSize: 13, fontWeight: '600', color: colors.navy },
  modalError: { fontSize: 12, fontWeight: '700', color: colors.accent },
  modalSubmitBtn: {
    marginTop: 6,
    backgroundColor: colors.navy,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 10,
  },
  accountRowActive: { borderColor: colors.navy, borderWidth: 1.5 },
  accAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accAvatarText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  accCopy: { flex: 1 },
  accName: { fontSize: 13, fontWeight: '800', color: colors.navy },
  accEmail: { fontSize: 12, color: colors.muted },
  addAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    height: 44,
    marginTop: 4,
  },
  addAccountText: { fontSize: 13, fontWeight: '700', color: colors.navy },
});
