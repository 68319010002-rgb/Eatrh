import { useContext, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { colors } from '../theme';

export default function NotificationsScreen({ navigation }) {
  const { notifications, unreadNotificationsCount, markAllNotificationsRead, markNotificationRead } =
    useContext(AuthContext);
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('order');

  const filtered = useMemo(
    () => notifications.filter((item) => item.type === tab),
    [notifications, tab]
  );

  const handlePressItem = async (item) => {
    await markNotificationRead(item.id);
    if (item.type === 'order') {
      navigation.navigate('OrderTracking');
    } else {
      navigation.navigate('Promotions');
    }
  };

  return (
    <View style={styles.screen}>
      <Header
        title="การแจ้งเตือน"
        onBack={() => navigation.goBack()}
        right={
          unreadNotificationsCount > 0 ? (
            <Pressable style={styles.markAllBtn} onPress={markAllNotificationsRead}>
              <Text style={styles.markAllText}>อ่านทั้งหมด</Text>
            </Pressable>
          ) : null
        }
      />

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, tab === 'order' && styles.tabActive]}
          onPress={() => setTab('order')}
        >
          <Ionicons
            name="cube-outline"
            size={16}
            color={tab === 'order' ? colors.white : colors.navy}
          />
          <Text style={[styles.tabText, tab === 'order' && styles.tabTextActive]}>
            อัปเดตคำสั่งซื้อ
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, tab === 'promo' && styles.tabActive]}
          onPress={() => setTab('promo')}
        >
          <Ionicons
            name="pricetag-outline"
            size={16}
            color={tab === 'promo' ? colors.white : colors.navy}
          />
          <Text style={[styles.tabText, tab === 'promo' && styles.tabTextActive]}>
            โปรโมชัน / สินค้าใหม่
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={38} color={colors.faint} />
            <Text style={styles.emptyTitle}>ยังไม่มีการแจ้งเตือนในหมวดนี้</Text>
            <Text style={styles.emptySub}>
              เมื่อมีอัปเดตคำสั่งซื้อหรือโปรโมชันใหม่ ระบบจะแจ้งเตือนที่นี่ทันที
            </Text>
          </View>
        ) : (
          filtered.map((item) => (
            <Pressable
              key={item.id}
              style={[styles.card, !item.read && styles.cardUnread]}
              onPress={() => handlePressItem(item)}
            >
              <View style={[styles.iconWrap, item.type === 'promo' && styles.iconPromo]}>
                <Ionicons
                  name={item.type === 'order' ? 'cube-outline' : 'sparkles-outline'}
                  size={18}
                  color={item.type === 'order' ? colors.navy : colors.accent}
                />
              </View>
              <View style={styles.body}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{item.title}</Text>
                  {!item.read ? <View style={styles.dot} /> : null}
                </View>
                <Text style={styles.desc}>{item.body}</Text>
                <Text style={styles.date}>{item.date}</Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  markAllBtn: {
    backgroundColor: colors.bg,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.line,
  },
  markAllText: { fontSize: 11, fontWeight: '700', color: colors.navy },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  tabTextActive: { color: colors.white },
  content: { padding: 16, gap: 10, width: '100%', maxWidth: 820, alignSelf: 'center' },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
  },
  cardUnread: {
    borderColor: colors.navy,
    backgroundColor: '#FFFFFF',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPromo: { backgroundColor: colors.accentLight },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.navy },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  desc: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  date: { fontSize: 11, color: colors.faint, marginTop: 2 },
  empty: {
    marginTop: 40,
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
  emptySub: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 20 },
});
