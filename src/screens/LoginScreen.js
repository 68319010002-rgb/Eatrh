import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { ADMIN_EMAIL, AuthContext } from '../context/AuthContext';
import { colors } from '../theme';

const GENDER_OPTIONS = ['ชาย', 'หญิง', 'ไม่ระบุ'];
const REMEMBER_EMAIL_KEY = '@ecom_remembered_email';
const WEB_NO_OUTLINE = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

export default function LoginScreen({ navigation }) {
  const { login, register } = useContext(AuthContext);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('ไม่ระบุ');
  const [birthDate, setBirthDate] = useState('');
  const [rememberEmail, setRememberEmail] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(REMEMBER_EMAIL_KEY)
      .then((saved) => {
        if (saved) {
          setEmail(saved);
          setRememberEmail(true);
        }
      })
      .catch(() => {});
  }, []);

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
  };

  const goHomeFor = (nextUser) => {
    const isAdmin =
      nextUser?.role === 'seller' && nextUser?.email?.toLowerCase() === ADMIN_EMAIL;
    navigation.replace(isAdmin ? 'SellerDashboard' : 'Home');
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res = isRegister
        ? await register(name, email, password, { gender, birthDate })
        : await login(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (rememberEmail && email.trim()) {
        await AsyncStorage.setItem(REMEMBER_EMAIL_KEY, email.trim().toLowerCase());
      } else {
        await AsyncStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
      goHomeFor(res.user);
    } catch {
      setError('ไม่สามารถเชื่อมต่อข้อมูลได้ ลองอีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.orb, styles.orbOne]} />
      <View style={[styles.orb, styles.orbTwo]} />
      <View style={[styles.orb, styles.orbThree]} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.kicker}>MINIMAL LUXURY</Text>
            <Text style={styles.brand}>BOUTIQUE</Text>
            <Text style={styles.subtitle}>
              {isRegister ? 'สมัครสมาชิกใหม่เพื่อรับโบนัส +100 Smart Coins' : 'เข้าสู่ระบบเพื่อเริ่มช้อปปิ้ง'}
            </Text>

            <View style={styles.tabs}>
              <Pressable
                style={[styles.tab, !isRegister && styles.tabActive]}
                onPress={() => switchMode(false)}
              >
                <Text style={[styles.tabText, !isRegister && styles.tabTextActive]}>เข้าสู่ระบบ</Text>
              </Pressable>
              <Pressable
                style={[styles.tab, isRegister && styles.tabActive]}
                onPress={() => switchMode(true)}
              >
                <Text style={[styles.tabText, isRegister && styles.tabTextActive]}>สมัครสมาชิก</Text>
              </Pressable>
            </View>

            {isRegister ? (
              <>
                <TextInput
                  style={[styles.input, WEB_NO_OUTLINE]}
                  placeholder="ชื่อ-นามสกุล"
                  placeholderTextColor={colors.faint}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    setError('');
                  }}
                />
                <Text style={styles.optLabel}>เพศ (ไม่บังคับ)</Text>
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
                <Text style={styles.optLabel}>วัน/เดือน/ปีเกิด (ไม่บังคับ)</Text>
                <TextInput
                  style={[styles.input, WEB_NO_OUTLINE]}
                  placeholder="DD/MM/YYYY (เช่น 15/08/2542)"
                  placeholderTextColor={colors.faint}
                  value={birthDate}
                  onChangeText={setBirthDate}
                />
              </>
            ) : null}

            <TextInput
              style={[styles.input, WEB_NO_OUTLINE]}
              placeholder="อีเมล (เช่น user@mail.com)"
              placeholderTextColor={colors.faint}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError('');
              }}
            />

            <View style={styles.passwordWrap}>
              <TextInput
                style={[styles.passwordInput, WEB_NO_OUTLINE]}
                placeholder="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
                placeholderTextColor={colors.faint}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError('');
                }}
              />
              <Pressable
                onPress={() => setShowPassword((value) => !value)}
                hitSlop={8}
                style={styles.eye}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.muted}
                />
              </Pressable>
            </View>

            <Pressable
              style={styles.rememberRow}
              onPress={() => setRememberEmail((prev) => !prev)}
            >
              <Ionicons
                name={rememberEmail ? 'checkbox' : 'square-outline'}
                size={20}
                color={rememberEmail ? colors.navy : colors.faint}
              />
              <Text style={styles.rememberText}>จดจำอีเมลไว้สำหรับครั้งถัดไป</Text>
            </Pressable>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.accent} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable style={styles.button} onPress={handleSubmit} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonText}>{isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</Text>
              )}
            </Pressable>

            <Pressable style={styles.guestBtn} onPress={() => navigation.replace('Home')}>
              <Ionicons name="storefront-outline" size={16} color={colors.navy} />
              <Text style={styles.guestText}>เข้าชมร้านค้าแบบ Guest</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  orb: { position: 'absolute', borderRadius: 999 },
  orbOne: {
    width: 240,
    height: 240,
    top: -70,
    right: -60,
    backgroundColor: 'rgba(15, 41, 66, 0.08)',
  },
  orbTwo: {
    width: 180,
    height: 180,
    bottom: 40,
    left: -70,
    backgroundColor: 'rgba(217, 83, 96, 0.14)',
  },
  orbThree: {
    width: 92,
    height: 92,
    top: 150,
    left: 28,
    backgroundColor: 'rgba(15, 41, 66, 0.06)',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  kicker: {
    textAlign: 'center',
    color: colors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 4,
    textAlign: 'center',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: colors.navy },
  tabText: { color: colors.muted, fontWeight: '700', fontSize: 14 },
  tabTextActive: { color: colors.white },
  optLabel: { fontSize: 12, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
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
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
    color: colors.text,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    marginBottom: 12,
  },
  passwordInput: {
    flex: 1,
    padding: 14,
    fontSize: 15,
    color: colors.text,
  },
  eye: { paddingHorizontal: 14 },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  rememberText: {
    fontSize: 13,
    color: colors.navy,
    fontWeight: '600',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentLight,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { flex: 1, color: colors.accent, fontSize: 13, fontWeight: '600' },
  button: {
    backgroundColor: colors.navy,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  guestBtn: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  guestText: { color: colors.navy, fontWeight: '700' },
});
