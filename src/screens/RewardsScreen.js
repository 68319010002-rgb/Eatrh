import { useContext, useState } from 'react';
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { colors } from '../theme';

const REWARD_TIERS = [
  {
    id: 'tier-50',
    cost: 50,
    discount: 50,
    minSpend: 300,
    title: 'คูปองส่วนลด ฿50 (ขั้นต่ำ ฿300)',
  },
  {
    id: 'tier-100',
    cost: 100,
    discount: 120,
    minSpend: 600,
    title: 'คูปองส่วนลด ฿120 (ขั้นต่ำ ฿600)',
  },
  {
    id: 'tier-200',
    cost: 200,
    discount: 280,
    minSpend: 1200,
    title: 'คูปองส่วนลด ฿280 (ขั้นต่ำ ฿1,200)',
  },
];

export default function RewardsScreen({ navigation }) {
  const { coins, coinHistory, redeemedCoupons, redeemCoinsForCoupon } = useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [notice, setNotice] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const handleRedeem = async (tier) => {
    const result = await redeemCoinsForCoupon(tier);
    if (result.ok) {
      setNotice({
        type: 'ok',
        text: `แลกสำเร็จ! ได้รับโค้ด ${result.coupon.code} (ใช้ได้ทันทีในหน้าแนบสลิป)`,
      });
    } else {
      setNotice({ type: 'error', text: result.message });
    }
  };

  const handleCopy = async (code) => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        await Share.share({ message: code });
      }
    } catch {
      // Fallback handled by inline feedback
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1800);
  };

  return (
    <View style={styles.screen}>
      <Header title="สะสมคอยน์ & รางวัล" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.coinBadge}>
              <Ionicons name="sparkles" size={20} color={colors.accent} />
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.heroLabel}>SMART COINS ของคุณ</Text>
              <Text style={styles.heroValue}>{coins.toLocaleString('en-US')} คอยน์</Text>
            </View>
          </View>
          <Text style={styles.heroSub}>
            ทุกๆ ฿100 จากการสั่งซื้อ รับคืน 1 คอยน์ · ใช้เป็นส่วนลด 1 คอยน์ = ฿1 หรือแลกคูปองคุ้มพิเศษ
          </Text>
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

        <Text style={styles.sectionTitle}>แลกคอยน์เป็นโค้ดส่วนลด</Text>
        <View style={styles.tierList}>
          {REWARD_TIERS.map((tier) => {
            const enough = coins >= tier.cost;
            return (
              <View key={tier.id} style={styles.tierCard}>
                <View style={styles.tierInfo}>
                  <Text style={styles.tierTitle}>{tier.title}</Text>
                  <Text style={styles.tierCost}>ใช้ {tier.cost} Smart Coins</Text>
                </View>
                <Pressable
                  style={[styles.redeemBtn, !enough && styles.redeemBtnDisabled]}
                  disabled={!enough}
                  onPress={() => handleRedeem(tier)}
                >
                  <Text style={styles.redeemText}>{enough ? 'แลกเลย' : 'คอยน์ไม่พอ'}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        {redeemedCoupons.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>โค้ดที่แลกไว้แล้ว ({redeemedCoupons.length})</Text>
            <View style={styles.card}>
              {redeemedCoupons.map((c) => {
                const isCopied = copiedCode === c.code;
                return (
                  <View key={c.code} style={styles.couponRow}>
                    <View style={styles.couponInfo}>
                      <Text style={styles.couponCode}>{c.code}</Text>
                      <Text style={styles.couponLabel}>{c.label}</Text>
                    </View>
                    <Pressable style={styles.copyBtn} onPress={() => handleCopy(c.code)}>
                      <Ionicons
                        name={isCopied ? 'checkmark' : 'copy-outline'}
                        size={14}
                        color={colors.navy}
                      />
                      <Text style={styles.copyText}>{isCopied ? 'คัดลอกแล้ว' : 'คัดลอก'}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        <Text style={styles.sectionTitle}>ประวัติ Smart Coins</Text>
        <View style={styles.card}>
          {coinHistory.length === 0 ? (
            <Text style={styles.emptyText}>ยังไม่มีประวัติคอยน์</Text>
          ) : (
            coinHistory.map((item) => {
              const isEarn = item.type === 'earn';
              return (
                <View key={item.id} style={styles.historyRow}>
                  <View style={[styles.historyIcon, isEarn ? styles.iconEarn : styles.iconSpend]}>
                    <Ionicons
                      name={isEarn ? 'arrow-down-outline' : 'arrow-up-outline'}
                      size={16}
                      color={isEarn ? colors.success : colors.accent}
                    />
                  </View>
                  <View style={styles.historyCopy}>
                    <Text style={styles.historyTitle}>{item.title}</Text>
                    <Text style={styles.historyDate}>{item.date}</Text>
                  </View>
                  <Text style={[styles.historyAmount, { color: isEarn ? colors.success : colors.accent }]}>
                    {isEarn ? `+${item.amount}` : `-${item.amount}`}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, width: '100%', maxWidth: 820, alignSelf: 'center' },
  hero: {
    backgroundColor: colors.navy,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  coinBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: { flex: 1 },
  heroLabel: { fontSize: 11, fontWeight: '800', color: '#DCE4EC', letterSpacing: 1 },
  heroValue: { fontSize: 28, fontWeight: '800', color: colors.white, marginTop: 2 },
  heroSub: { fontSize: 13, color: '#DCE4EC', lineHeight: 20 },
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
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.navy, marginTop: 4 },
  tierList: { gap: 10 },
  tierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
  },
  tierInfo: { flex: 1, gap: 4 },
  tierTitle: { fontSize: 14, fontWeight: '800', color: colors.navy },
  tierCost: { fontSize: 12, fontWeight: '700', color: colors.accent },
  redeemBtn: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  redeemBtnDisabled: { backgroundColor: colors.faint },
  redeemText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  couponInfo: { flex: 1 },
  couponCode: { fontSize: 14, fontWeight: '800', color: colors.accent },
  couponLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  copyBtn: {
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
  copyText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEarn: { backgroundColor: colors.successBg },
  iconSpend: { backgroundColor: colors.accentLight },
  historyCopy: { flex: 1 },
  historyTitle: { fontSize: 13, fontWeight: '700', color: colors.navy },
  historyDate: { fontSize: 11, color: colors.muted, marginTop: 2 },
  historyAmount: { fontSize: 14, fontWeight: '800' },
  emptyText: { fontSize: 13, color: colors.muted },
});
