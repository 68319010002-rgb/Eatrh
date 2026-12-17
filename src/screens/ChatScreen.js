import { useRef, useState } from 'react';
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
import { Header } from '../components/Header';
import { colors } from '../theme';

const QUICK_REPLIES = [
  'สอบถามไซส์สินค้า',
  'ระยะเวลาจัดส่งกี่วัน?',
  'มีโค้ดส่วนลดอะไรบ้าง?',
  'เงื่อนไขการผ่อนชำระ 0%',
];

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    sender: 'store',
    text: 'สวัสดีครับ ยินดีต้อนรับสู่ BOUTIQUE Smart Fashion มีอะไรให้แอดมินช่วยดูแลไหมครับ?',
    time: 'เมื่อสักครู่',
  },
];

function getAutoReply(text) {
  const lower = text.toLowerCase();
  if (lower.includes('ไซส์') || lower.includes('ขนาด') || lower.includes('size')) {
    return 'ลูกค้าสามารถกดปุ่ม "ดูตารางขนาดไซส์ (Size Guide)" ในหน้ารายละเอียดสินค้าได้เลยครับ หากไม่มั่นใจแจ้งส่วนสูง-น้ำหนักให้แอดมินช่วยแนะนำได้ครับ';
  }
  if (lower.includes('ส่ง') || lower.includes('พัสดุ') || lower.includes('กี่วัน')) {
    return 'ทางร้านจัดส่งทุกวันจันทร์-เสาร์ ตัดรอบ 14:00 น. กรุงเทพฯ-ปริมณฑล 1-2 วัน ต่างจังหวัด 2-3 วัน และเช็คเลขพัสดุได้ในหน้าติดตามคำสั่งซื้อครับ';
  }
  if (lower.includes('โค้ด') || lower.includes('โปร') || lower.includes('ลด')) {
    return 'ตอนนี้มีโค้ด WELCOME100 (ลด ฿100), LUXE20 (ลด 20%), FLASH50 (ลด ฿150) และ FREESHIP ครับ กดดูเพิ่มเติมได้ที่เมนู "โค้ดส่วนลด" เลยครับ';
  }
  if (lower.includes('ผ่อน') || lower.includes('บัตร')) {
    return 'รองรับการผ่อนชำระ 0% นาน 3, 6 และ 10 เดือน เลือกได้ในหน้าชำระเงิน (Checkout) เลยครับ';
  }
  return 'ขอบคุณที่ติดต่อครับ แอดมินได้รับข้อความเรียบร้อยแล้ว หากต้องการสอบถามเรื่องไซส์ การจัดส่ง หรือโปรโมชัน สามารถกดปุ่มคำถามด่วนด้านล่างได้เลยครับ';
}

export default function ChatScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const prefill = route.params?.prefill || '';
  const [input, setInput] = useState(prefill);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  const sendMessage = (customText) => {
    const content = String(customText ?? input).trim();
    if (!content) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: content,
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    };

    const replyMsg = {
      id: `s-${Date.now() + 1}`,
      sender: 'store',
      text: getAutoReply(content),
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    if (!customText) setInput('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  return (
    <View style={styles.screen}>
      <Header title="แชทกับทางร้าน" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatList}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <View
                key={msg.id}
                style={[styles.msgWrap, isUser ? styles.msgWrapUser : styles.msgWrapStore]}
              >
                {!isUser ? (
                  <View style={styles.storeAvatar}>
                    <Ionicons name="storefront-outline" size={14} color={colors.white} />
                  </View>
                ) : null}
                <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleStore]}>
                  <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
                    {msg.text}
                  </Text>
                  <Text style={[styles.timeText, isUser && styles.timeTextUser]}>{msg.time}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.quickWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickList}>
            {QUICK_REPLIES.map((q) => (
              <Pressable key={q} style={styles.quickChip} onPress={() => sendMessage(q)}>
                <Text style={styles.quickText}>{q}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="พิมพ์ข้อความสอบถามทางร้าน..."
            placeholderTextColor={colors.faint}
            style={[styles.input, Platform.OS === 'web' ? { outlineStyle: 'none' } : null]}
            onSubmitEditing={() => sendMessage()}
            returnKeyType="send"
          />
          <Pressable style={styles.sendBtn} onPress={() => sendMessage()}>
            <Ionicons name="send" size={18} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1, width: '100%', maxWidth: 820, alignSelf: 'center' },
  chatList: { padding: 16, gap: 12 },
  msgWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  msgWrapUser: { justifyContent: 'flex-end' },
  msgWrapStore: { justifyContent: 'flex-start' },
  storeAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleStore: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    backgroundColor: colors.navy,
    borderBottomRightRadius: 4,
  },
  bubbleText: { fontSize: 14, lineHeight: 20, color: colors.text },
  bubbleTextUser: { color: colors.white },
  timeText: { fontSize: 10, color: colors.faint, marginTop: 4, alignSelf: 'flex-end' },
  timeTextUser: { color: '#DCE4EC' },
  quickWrap: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 8,
  },
  quickList: { paddingHorizontal: 14, gap: 8 },
  quickChip: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  input: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
