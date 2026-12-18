import { useContext, useMemo, useState } from 'react';
import {
  Alert,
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
import { ADMIN_EMAIL, AuthContext, ORDER_STATUSES } from '../context/AuthContext';
import { Header } from '../components/Header';
import { colors } from '../theme';

const GENDER_OPTIONS = ['ชาย', 'หญิง', 'ไม่ระบุ'];
const STATUS_META = [
  { key: 'รอตรวจสอบสลิป', label: 'รอตรวจสลิป', icon: 'receipt-outline' },
  { key: 'กำลังเตรียมพัสดุ', label: 'เตรียมพัสดุ', icon: 'cube-outline' },
  { key: 'กำลังจัดส่ง', label: 'กำลังจัดส่ง', icon: 'car-outline' },
  { key: 'จัดส่งสำเร็จ', label: 'จัดส่งสำเร็จ', icon: 'checkmark-done-outline' },
];

const WEB_NO_OUTLINE = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

function normalizeStatus(status) {
  if (status === 'สำเร็จ') return 'จัดส่งสำเร็จ';
  return ORDER_STATUSES.includes(status) ? status : 'รอตรวจสอบสลิป';
}

export default function ProfileScreen({ navigation }) {
  const { user, orders, coins, updateProfile, logout } = useContext(AuthContext);
  const insets = useSafeAreaInsets();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [gender, setGender] = useState(user?.gender || 'ไม่ระบุ');
  const [birthDate, setBirthDate] = useState(user?.birthDate || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notice, setNotice] = useState(null);

  const myOrders = useMemo(() => {
    const email = user?.email || 'guest';
    return orders.filter((o) => (o.userEmail || 'guest') === email);
  }, [orders, user]);

  const statusCounts = useMemo(() => {
    const map = {
      รอตรวจสอบสลิป: 0,
      กำลังเตรียมพัสดุ: 0,
      กำลังจัดส่ง: 0,
      จัดส่งสำเร็จ: 0,
    };
    myOrders.forEach((o) => {
      const s = normalizeStatus(o.status);
      if (map[s] !== undefined) map[s] += 1;
    });
    return map;
  }, [myOrders]);

  const startEditing = () => {
    setName(user?.name || '');
    setGender(user?.gender || 'ไม่ระบุ');
    setBirthDate(user?.birthDate || '');
    setPhone(user?.phone || '');
    setNotice(null);
    setEditing(true);
  };

  const handleSave = async () => {
    const res = await updateProfile({ name, gender, birthDate, phone });
    if (!res.ok) {
      setNotice({ type: 'error', text: res.message });
      return;
    }
    setEditing(false);
    setNotice({ type: 'ok', text: 'บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว' });
  };

  const performLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const handleLogoutPress = () => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || window.confirm('คุณต้องการออกจากระบบใช่หรือไม่?')) {
        performLogout();
      }
      return;
    }
    Alert.alert('ออกจากระบบ', 'คุณต้องการออกจากระบบใช่หรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ออกจากระบบ', style: 'destructive', onPress: performLogout },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.screen}>
        <Header title="ข้อมูลส่วนตัว" onBack={() => navigation.goBack()} />
        <View style={styles.guestBox}>
          <Ionicons name="person-circle-outline" size={56} color={colors.faint} />
          <Text style={styles.guestTitle}>ยังไม่ได้เข้าสู่ระบบ</Text>
          <Text style={styles.guestSub}>
            เข้าสู่ระบบหรือสมัครสมาชิกเพื่อจัดการข้อมูลส่วนตัวและสะสม Smart Coins
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.primaryBtnText}>เข้าสู่ระบบ / สมัครสมาชิก</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const isAdmin = user.role === 'seller' && user.email?.toLowerCase() === ADMIN_EMAIL;

  return (
    <View style={styles.screen}>
      <Header
        title="ข้อมูลส่วนตัว & โปรไฟล์"
        onBack={() => navigation.goBack()}
        right={
          <Pressable
            style={styles.settingsIconBtn}
            onPress={() => navigation.navigate('AccountSettings')}
            hitSlop={8}
          >
            <Ionicons name="settings-outline" size={20} color={colors.navy} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user.name || 'U').charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroName}>{user.name}</Text>
            <Text style={styles.heroEmail}>{user.email}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {isAdmin ? 'ผู้ขาย / Admin' : 'สมาชิกผู้ซื้อ'}
                </Text>
              </View>
              <Pressable style={styles.coinPill} onPress={() => navigation.navigate('Rewards')}>
                <Ionicons name="sparkles" size={13} color={colors.accent} />
                <Text style={styles.coinPillText}>{coins.toLocaleString('en-US')} คอยน์</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.sectionTitle}>คำสั่งซื้อของฉัน</Text>
            <Pressable onPress={() => navigation.navigate('OrderTracking', { initialStatus: 'all' })}>
              <Text style={styles.viewAllLink}>ดูทั้งหมด ({myOrders.length})</Text>
            </Pressable>
          </View>
          <View style={styles.statusBar}>
            {STATUS_META.map((st) => {
              const count = statusCounts[st.key] || 0;
              return (
                <Pressable
                  key={st.key}
                  style={styles.statusItem}
                  onPress={() => navigation.navigate('OrderTracking', { initialStatus: st.key })}
                >
                  <View style={styles.statusIconWrap}>
                    <Ionicons name={st.icon} size={20} color={colors.navy} />
                    {count > 0 ? (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>{count}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.statusLabel} numberOfLines={1}>
                    {st.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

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

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.sectionTitle}>ข้อมูลบัญชี</Text>
            {!editing ? (
              <Pressable style={styles.editBtn} onPress={startEditing}>
                <Ionicons name="create-outline" size={15} color={colors.navy} />
                <Text style={styles.editBtnText}>แก้ไขโปรไฟล์</Text>
              </Pressable>
            ) : null}
          </View>

          {!editing ? (
            <View style={styles.infoList}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>ชื่อ-นามสกุล</Text>
                <Text style={styles.infoVal}>{user.name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>อีเมลที่สมัคร (หลัก)</Text>
                <Text style={styles.infoVal}>{user.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>เพศ</Text>
                <Text style={styles.infoVal}>{user.gender || 'ไม่ระบุ'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>วัน/เดือน/ปีเกิด</Text>
                <Text style={styles.infoVal}>{user.birthDate || '-'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>เบอร์โทรศัพท์มือถือ</Text>
                <Text style={styles.infoVal}>{user.phone || '-'}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.fieldLabel}>อีเมลที่ผูกกับบัญชี (อ่านอย่างเดียว)</Text>
              <View style={styles.readOnlyBox}>
                <Ionicons name="lock-closed-outline" size={14} color={colors.muted} />
                <Text style={styles.readOnlyText}>{user.email}</Text>
              </View>

              <Text style={styles.fieldLabel}>ชื่อ-นามสกุล *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="ชื่อ-นามสกุล"
                placeholderTextColor={colors.faint}
                style={[styles.input, WEB_NO_OUTLINE]}
              />

              <Text style={styles.fieldLabel}>เพศ</Text>
              <View style={styles.genderRow}>
                {GENDER_OPTIONS.map((opt) => {
                  const active = gender === opt;
                  return (
                    <Pressable
                      key={opt}
                      style={[styles.genderChip, active && styles.genderChipActive]}
                      onPress={() => setGender(opt)}
                    >
                      <Text style={[styles.genderText, active && styles.genderTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>วัน/เดือน/ปีเกิด</Text>
              <TextInput
                value={birthDate}
                onChangeText={setBirthDate}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.faint}
                style={[styles.input, WEB_NO_OUTLINE]}
              />

              <Text style={styles.fieldLabel}>เบอร์โทรศัพท์มือถือ</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="เช่น 0812345678"
                placeholderTextColor={colors.faint}
                keyboardType="phone-pad"
                style={[styles.input, WEB_NO_OUTLINE]}
              />

              <View style={styles.formActions}>
                <Pressable style={styles.cancelBtn} onPress={() => setEditing(false)}>
                  <Text style={styles.cancelBtnText}>ยกเลิก</Text>
                </Pressable>
                <Pressable style={styles.saveBtn} onPress={handleSave}>
                  <Ionicons name="checkmark-outline" size={16} color={colors.white} />
                  <Text style={styles.saveBtnText}>บันทึกโปรไฟล์</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <Pressable style={styles.logoutBtn} onPress={handleLogoutPress}>
          <Ionicons name="log-out-outline" size={18} color={colors.accent} />
          <Text style={styles.logoutText}>ออกจากระบบ</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  settingsIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    height: 48,
  },
  settingsCtaText: { fontSize: 13, fontWeight: '800', color: colors.navy },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 820, alignSelf: 'center' },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.navy,
    borderRadius: 20,
    padding: 18,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.navy },
  heroCopy: { flex: 1, gap: 4 },
  heroName: { fontSize: 18, fontWeight: '800', color: colors.white },
  heroEmail: { fontSize: 13, color: '#DCE4EC' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  roleBadgeText: { fontSize: 11, fontWeight: '700', color: colors.white },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  coinPillText: { fontSize: 11, fontWeight: '800', color: colors.navy },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.navy },
  viewAllLink: { fontSize: 12, fontWeight: '700', color: colors.accent },
  statusBar: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  statusItem: { flex: 1, alignItems: 'center', gap: 6 },
  statusIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  statusBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  statusBadgeText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  statusLabel: { fontSize: 11, fontWeight: '700', color: colors.navy, textAlign: 'center' },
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
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  editBtnText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  infoList: { gap: 10 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: 10,
  },
  infoLabel: { fontSize: 13, color: colors.muted },
  infoVal: { fontSize: 13, fontWeight: '700', color: colors.navy, textAlign: 'right', flex: 1 },
  form: { gap: 8 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: colors.navy, marginTop: 4 },
  readOnlyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  readOnlyText: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
  },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  genderChipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  genderText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  genderTextActive: { color: colors.white },
  formActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: colors.navy },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.navy,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 14, fontWeight: '800', color: colors.white },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accentLight,
    borderRadius: 14,
    height: 48,
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: colors.accent },
  guestBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  guestTitle: { fontSize: 20, fontWeight: '800', color: colors.navy },
  guestSub: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: colors.navy,
    borderRadius: 14,
    paddingHorizontal: 22,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
});
