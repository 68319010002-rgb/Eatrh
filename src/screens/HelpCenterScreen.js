import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../components/Header';
import { colors } from '../theme';

const FAQS = [
  {
    id: 'faq-1',
    q: 'สั่งซื้อแล้วกี่วันได้รับสินค้า?',
    a: 'ทางร้านจัดส่งสินค้าภายใน 24 ชั่วโมงหลังตรวจสอบสลิป กรุงเทพฯ-ปริมณฑลใช้เวลา 1-2 วันทำการ ต่างจังหวัด 2-3 วันทำการ สามารถเช็คสถานะและเลขพัสดุได้ที่หน้า "ติดตามคำสั่งซื้อ"',
  },
  {
    id: 'faq-2',
    q: 'หากใส่ไม่พอดี สามารถเปลี่ยนไซส์หรือคืนสินค้าได้ไหม?',
    a: 'สามารถเปลี่ยนไซส์ได้ฟรี 1 ครั้งภายใน 7 วันนับจากวันที่ได้รับพัสดุ โดยสินค้าต้องอยู่ในสภาพสมบูรณ์ ป้ายราคาครบ และยังไม่ผ่านการซัก',
  },
  {
    id: 'faq-3',
    q: 'การผ่อนชำระ 0% รองรับบัตรใดบ้าง?',
    a: 'รองรับการผ่อน 0% นาน 3, 6 และ 10 เดือน ผ่านบัตรเครดิตกสิกรไทย (KBank), ไทยพาณิชย์ (SCB) และ KTC โดยเลือกแผนผ่อนได้ในหน้าชำระเงิน',
  },
  {
    id: 'faq-4',
    q: 'Smart Coins สะสมและใช้อย่างไร?',
    a: 'ทุกๆ ยอดสั่งซื้อ ฿100 จะได้รับคืน 1 Smart Coin โดย 1 คอยน์มีมูลค่าเท่ากับ ฿1 สามารถเปิดใช้ลดราคาได้ทันทีในหน้าแนบสลิป หรือนำไปแลกคูปองส่วนลดพิเศษในหน้า "สะสมคอยน์"',
  },
];

export default function HelpCenterScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [openId, setOpenId] = useState('faq-1');
  const [callNotice, setCallNotice] = useState(false);

  const handleCallSupport = () => {
    if (Platform.OS === 'web') {
      setCallNotice(true);
      return;
    }
    Linking.openURL('tel:021234567').catch(() => setCallNotice(true));
  };

  return (
    <View style={styles.screen}>
      <Header title="ศูนย์ช่วยเหลือ" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Ionicons name="help-buoy-outline" size={28} color={colors.white} />
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>เราพร้อมดูแลคุณทุกขั้นตอน</Text>
            <Text style={styles.heroSub}>เวลาทำการเจ้าหน้าที่: ทุกวัน 09:00 - 21:00 น.</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>คำถามที่พบบ่อย (FAQ)</Text>
        <View style={styles.faqList}>
          {FAQS.map((item) => {
            const expanded = openId === item.id;
            return (
              <View key={item.id} style={styles.faqCard}>
                <Pressable
                  style={styles.faqHeader}
                  onPress={() => setOpenId(expanded ? null : item.id)}
                >
                  <Text style={styles.faqQuestion}>{item.q}</Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.navy}
                  />
                </Pressable>
                {expanded ? <Text style={styles.faqAnswer}>{item.a}</Text> : null}
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>นโยบายการเปลี่ยน / คืนสินค้า</Text>
        <View style={styles.policyCard}>
          <View style={styles.policyRow}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.success} />
            <Text style={styles.policyText}>รับประกันสินค้าของแท้ 100% ตรวจสอบคุณภาพก่อนจัดส่ง</Text>
          </View>
          <View style={styles.policyRow}>
            <Ionicons name="swap-horizontal-outline" size={18} color={colors.navy} />
            <Text style={styles.policyText}>เปลี่ยนไซส์ฟรีภายใน 7 วัน หากสินค้าไม่ชำรุดและยังไม่ซัก</Text>
          </View>
          <View style={styles.policyRow}>
            <Ionicons name="cash-outline" size={18} color={colors.accent} />
            <Text style={styles.policyText}>คืนเงินเต็มจำนวนกรณีสินค้ามีตำหนิหรือจัดส่งผิดรายการ</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>ติดต่อเจ้าหน้าที่</Text>
        <View style={styles.actionRow}>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Chat')}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.white} />
            <Text style={styles.primaryBtnText}>แชทกับทางร้าน</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={handleCallSupport}>
            <Ionicons name="call-outline" size={18} color={colors.navy} />
            <Text style={styles.secondaryBtnText}>โทร 02-123-4567</Text>
          </Pressable>
        </View>

        {callNotice ? (
          <View style={styles.noticeBox}>
            <Ionicons name="information-circle-outline" size={16} color={colors.navy} />
            <Text style={styles.noticeText}>
              ติดต่อ Call Center ได้ที่เบอร์ 02-123-4567 (ทุกวัน 09:00 - 21:00 น.)
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 820, alignSelf: 'center' },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.navy,
    borderRadius: 18,
    padding: 18,
  },
  heroCopy: { flex: 1 },
  heroTitle: { fontSize: 17, fontWeight: '800', color: colors.white },
  heroSub: { fontSize: 12, color: '#DCE4EC', marginTop: 3 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.navy, marginTop: 4 },
  faqList: { gap: 8 },
  faqCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.navy },
  faqAnswer: { marginTop: 10, fontSize: 13, lineHeight: 20, color: colors.muted },
  policyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  policyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  policyText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  actionRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.navy,
    height: 48,
    borderRadius: 14,
  },
  primaryBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    height: 48,
    borderRadius: 14,
  },
  secondaryBtnText: { color: colors.navy, fontWeight: '800', fontSize: 14 },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
  },
  noticeText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.navy },
});
