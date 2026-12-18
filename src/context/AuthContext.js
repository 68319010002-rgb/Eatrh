import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PRODUCTS } from '../data/products';

export const AuthContext = createContext(null);

const USERS_DB_KEY = '@ecom_users_db';
const ORDERS_DB_KEY = '@ecom_orders_db';
const SESSION_KEY = '@ecom_current_user';
const PRODUCTS_KEY = '@ecom_seller_products';
const COINS_KEY = '@ecom_coins_balance';
const COIN_HISTORY_KEY = '@ecom_coin_history';
const REDEEMED_COUPONS_KEY = '@ecom_redeemed_coupons';
const NOTIFICATIONS_KEY = '@ecom_notifications';
const WISHLIST_KEY = '@ecom_wishlist';
const REVIEWS_DB_KEY = '@ecom_reviews_db';
const RECENTLY_VIEWED_KEY = '@ecom_recently_viewed';
const ADDRESSES_DB_KEY = '@ecom_addresses_db';
const PAYMENT_METHODS_DB_KEY = '@ecom_payment_methods';
const SAVED_ACCOUNTS_KEY = '@ecom_saved_accounts';
const SECURITY_PREFS_KEY = '@ecom_security_prefs';

export const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_SEED = {
  id: 'admin-boutique-01',
  name: 'Admin Boutique',
  email: ADMIN_EMAIL,
  password: '111111',
  role: 'seller',
  coins: 100,
};

export const ORDER_STATUSES = ['รอตรวจสอบสลิป', 'กำลังเตรียมพัสดุ', 'กำลังจัดส่ง', 'จัดส่งสำเร็จ'];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'promo-1',
    type: 'promo',
    title: 'Flash Deal ลดเพิ่ม ฿150',
    body: 'ใช้โค้ด FLASH50 เมื่อช้อปครบ ฿800 เฉพาะสัปดาห์นี้เท่านั้น',
    date: 'วันนี้ · 09:00',
    read: false,
  },
  {
    id: 'promo-2',
    type: 'promo',
    title: 'คอลเลกชันใหม่ 20 รายการพร้อมส่ง',
    body: 'อัปเดตเดรสซาติน กระเป๋าโท้ทหนังนิ่ม และน้ำหอม White Cedar แล้ววันนี้',
    date: 'เมื่อวาน · 14:30',
    read: false,
  },
  {
    id: 'promo-3',
    type: 'promo',
    title: 'โบนัสสมาชิกใหม่ +100 Smart Coins',
    body: 'ใช้คอยน์เป็นส่วนลดแทนเงินสดได้ทันทีในหน้าชำระเงิน (1 คอยน์ = ฿1)',
    date: '2 วันที่แล้ว',
    read: true,
  },
];

function normalizeRole(role) {
  return role === 'seller' ? 'seller' : 'buyer';
}

function toSafeUser(record) {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: normalizeRole(record.role),
    coins: typeof record.coins === 'number' ? record.coins : 100,
    gender: record.gender || 'ไม่ระบุ',
    birthDate: record.birthDate || '',
    phone: record.phone || '',
  };
}

async function readJson(key, fallback) {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [extraProducts, setExtraProducts] = useState([]);
  const [coins, setCoins] = useState(100);
  const [coinHistory, setCoinHistory] = useState([]);
  const [redeemedCoupons, setRedeemedCoupons] = useState([]);
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [wishlist, setWishlist] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [allAddresses, setAllAddresses] = useState([]);
  const [allPaymentMethods, setAllPaymentMethods] = useState([]);
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [securityPrefs, setSecurityPrefs] = useState({ twoFactor: false, loginAlert: true });
  const [loading, setLoading] = useState(true);

  const ordersRef = useRef([]);
  const productsRef = useRef([]);
  const coinsRef = useRef(100);
  const coinHistoryRef = useRef([]);
  const redeemedCouponsRef = useRef([]);
  const notificationsRef = useRef(DEFAULT_NOTIFICATIONS);
  const wishlistRef = useRef([]);
  const reviewsRef = useRef([]);
  const recentlyViewedRef = useRef([]);
  const addressesRef = useRef([]);
  const paymentMethodsRef = useRef([]);
  const savedAccountsRef = useRef([]);

  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  useEffect(() => {
    productsRef.current = extraProducts;
  }, [extraProducts]);

  useEffect(() => {
    coinsRef.current = coins;
  }, [coins]);

  useEffect(() => {
    coinHistoryRef.current = coinHistory;
  }, [coinHistory]);

  useEffect(() => {
    redeemedCouponsRef.current = redeemedCoupons;
  }, [redeemedCoupons]);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  useEffect(() => {
    wishlistRef.current = wishlist;
  }, [wishlist]);

  useEffect(() => {
    reviewsRef.current = reviews;
  }, [reviews]);

  useEffect(() => {
    recentlyViewedRef.current = recentlyViewed;
  }, [recentlyViewed]);

  useEffect(() => {
    addressesRef.current = allAddresses;
  }, [allAddresses]);

  useEffect(() => {
    paymentMethodsRef.current = allPaymentMethods;
  }, [allPaymentMethods]);

  useEffect(() => {
    savedAccountsRef.current = savedAccounts;
  }, [savedAccounts]);

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const [
        savedUsers,
        savedUser,
        savedOrders,
        savedProducts,
        savedCoins,
        savedHistory,
        savedCoupons,
        savedNotifications,
        savedWishlist,
        savedReviews,
        savedRecentlyViewed,
        savedAddresses,
        savedPayments,
        savedAccountList,
        savedSecurity,
      ] = await Promise.all([
        readJson(USERS_DB_KEY, []),
        readJson(SESSION_KEY, null),
        readJson(ORDERS_DB_KEY, []),
        readJson(PRODUCTS_KEY, []),
        readJson(COINS_KEY, null),
        readJson(COIN_HISTORY_KEY, null),
        readJson(REDEEMED_COUPONS_KEY, []),
        readJson(NOTIFICATIONS_KEY, null),
        readJson(WISHLIST_KEY, []),
        readJson(REVIEWS_DB_KEY, []),
        readJson(RECENTLY_VIEWED_KEY, []),
        readJson(ADDRESSES_DB_KEY, []),
        readJson(PAYMENT_METHODS_DB_KEY, []),
        readJson(SAVED_ACCOUNTS_KEY, []),
        readJson(SECURITY_PREFS_KEY, null),
      ]);

      const usersList = Array.isArray(savedUsers) ? savedUsers : [];
      const hasAdmin = usersList.some((u) => u.email?.toLowerCase() === ADMIN_EMAIL);
      if (!hasAdmin) {
        await AsyncStorage.setItem(USERS_DB_KEY, JSON.stringify([ADMIN_SEED, ...usersList]));
      }

      const initialCoins =
        typeof savedCoins === 'number'
          ? savedCoins
          : typeof savedUser?.coins === 'number'
            ? savedUser.coins
            : 100;

      if (savedUser) setUser(toSafeUser({ ...savedUser, coins: initialCoins }));
      setOrders(Array.isArray(savedOrders) ? savedOrders : []);
      setExtraProducts(Array.isArray(savedProducts) ? savedProducts : []);
      setCoins(initialCoins);
      coinsRef.current = initialCoins;

      if (Array.isArray(savedHistory)) {
        setCoinHistory(savedHistory);
      } else {
        const welcomeHistory = [
          {
            id: 'coin-welcome',
            type: 'earn',
            amount: 100,
            title: 'โบนัสต้อนรับสมาชิกใหม่',
            date: new Date().toLocaleString('th-TH'),
          },
        ];
        setCoinHistory(welcomeHistory);
        await AsyncStorage.setItem(COIN_HISTORY_KEY, JSON.stringify(welcomeHistory));
      }

      setRedeemedCoupons(Array.isArray(savedCoupons) ? savedCoupons : []);
      setNotifications(
        Array.isArray(savedNotifications) && savedNotifications.length > 0
          ? savedNotifications
          : DEFAULT_NOTIFICATIONS
      );
      const initialWishlist = Array.isArray(savedWishlist) ? savedWishlist : [];
      wishlistRef.current = initialWishlist;
      setWishlist(initialWishlist);

      const initialReviews = Array.isArray(savedReviews) ? savedReviews : [];
      reviewsRef.current = initialReviews;
      setReviews(initialReviews);

      const initialRecent = Array.isArray(savedRecentlyViewed) ? savedRecentlyViewed : [];
      recentlyViewedRef.current = initialRecent;
      setRecentlyViewed(initialRecent);

      const initialAddresses = Array.isArray(savedAddresses) ? savedAddresses : [];
      addressesRef.current = initialAddresses;
      setAllAddresses(initialAddresses);

      const initialPayments = Array.isArray(savedPayments) ? savedPayments : [];
      paymentMethodsRef.current = initialPayments;
      setAllPaymentMethods(initialPayments);

      const initialAccounts = Array.isArray(savedAccountList) ? savedAccountList : [];
      savedAccountsRef.current = initialAccounts;
      setSavedAccounts(initialAccounts);

      if (savedSecurity && typeof savedSecurity === 'object') {
        setSecurityPrefs({
          twoFactor: Boolean(savedSecurity.twoFactor),
          loginAlert: savedSecurity.loginAlert !== false,
        });
      }
    } catch (error) {
      console.error('Load DB error:', error);
    } finally {
      setLoading(false);
    }
  };

  const persistCoins = async (nextCoins, newEntries = []) => {
    const safeCoins = Math.max(0, Math.round(nextCoins));
    coinsRef.current = safeCoins;
    setCoins(safeCoins);
    await AsyncStorage.setItem(COINS_KEY, JSON.stringify(safeCoins));

    if (newEntries.length > 0) {
      const updatedHistory = [...newEntries, ...coinHistoryRef.current];
      coinHistoryRef.current = updatedHistory;
      setCoinHistory(updatedHistory);
      await AsyncStorage.setItem(COIN_HISTORY_KEY, JSON.stringify(updatedHistory));
    }

    if (user) {
      const nextUser = { ...user, coins: safeCoins };
      setUser(nextUser);
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    }
  };

  const pushNotification = async (item) => {
    const entry = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toLocaleString('th-TH'),
      read: false,
      ...item,
    };
    const updated = [entry, ...notificationsRef.current];
    notificationsRef.current = updated;
    setNotifications(updated);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  };

  const markAllNotificationsRead = async () => {
    const updated = notificationsRef.current.map((n) => ({ ...n, read: true }));
    notificationsRef.current = updated;
    setNotifications(updated);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  };

  const markNotificationRead = async (id) => {
    const updated = notificationsRef.current.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    notificationsRef.current = updated;
    setNotifications(updated);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  };

  const rememberSavedAccount = async (safeUser) => {
    if (!safeUser?.email) return;
    const filtered = savedAccountsRef.current.filter(
      (a) => a.email.toLowerCase() !== safeUser.email.toLowerCase()
    );
    const updated = [safeUser, ...filtered].slice(0, 6);
    savedAccountsRef.current = updated;
    setSavedAccounts(updated);
    await AsyncStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
  };

  const register = async (name, email, password, extras = {}) => {
    if (!name || !email || !password) return { ok: false, message: 'กรุณากรอกข้อมูลให้ครบ' };
    if (password.length < 6) return { ok: false, message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' };

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === ADMIN_EMAIL) {
      return { ok: false, message: 'อีเมลนี้สงวนไว้สำหรับผู้ดูแลระบบ กรุณาเข้าสู่ระบบโดยตรง' };
    }

    const users = await readJson(USERS_DB_KEY, []);
    if (users.find((item) => item.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: 'อีเมลนี้ถูกใช้งานแล้ว' };
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'buyer',
      coins: 100,
      gender: extras.gender || 'ไม่ระบุ',
      birthDate: (extras.birthDate || '').trim(),
      phone: (extras.phone || '').trim(),
    };
    users.push(newUser);
    await AsyncStorage.setItem(USERS_DB_KEY, JSON.stringify(users));

    const safeUser = toSafeUser(newUser);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    await AsyncStorage.setItem(COINS_KEY, JSON.stringify(100));
    await rememberSavedAccount(safeUser);
    setCoins(100);
    setUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const updateProfile = async ({ name, gender, birthDate, phone }) => {
    if (!user) return { ok: false, message: 'กรุณาเข้าสู่ระบบก่อนแก้ไขโปรไฟล์' };
    const cleanName = String(name || '').trim();
    if (!cleanName) return { ok: false, message: 'กรุณากรอกชื่อ-นามสกุล' };

    const users = await readJson(USERS_DB_KEY, []);
    const updatedUsers = users.map((item) =>
      item.email.toLowerCase() === user.email.toLowerCase()
        ? {
            ...item,
            name: cleanName,
            gender: gender || 'ไม่ระบุ',
            birthDate: String(birthDate || '').trim(),
            phone: String(phone || '').trim(),
          }
        : item
    );
    await AsyncStorage.setItem(USERS_DB_KEY, JSON.stringify(updatedUsers));

    const safeUser = toSafeUser({
      ...user,
      name: cleanName,
      gender: gender || 'ไม่ระบุ',
      birthDate: String(birthDate || '').trim(),
      phone: String(phone || '').trim(),
      coins: coinsRef.current,
    });
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    setUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const login = async (email, password) => {
    if (!email || !password) return { ok: false, message: 'กรุณากรอกอีเมลและรหัสผ่าน' };

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_SEED.password) {
      const safeAdmin = toSafeUser(ADMIN_SEED);
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeAdmin));
      await rememberSavedAccount(safeAdmin);
      setUser(safeAdmin);
      return { ok: true, user: safeAdmin };
    }

    const users = await readJson(USERS_DB_KEY, []);
    const found = users.find(
      (item) => item.email.toLowerCase() === normalizedEmail && item.password === password
    );

    if (!found) {
      return { ok: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
    }

    const safeUser = toSafeUser({
      ...found,
      role: found.email.toLowerCase() === ADMIN_EMAIL ? 'seller' : 'buyer',
    });
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    await rememberSavedAccount(safeUser);
    setUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const switchAccount = async (targetEmail) => {
    const cleanEmail = String(targetEmail || '').trim().toLowerCase();
    const users = await readJson(USERS_DB_KEY, []);
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
    const fromSaved = savedAccountsRef.current.find((a) => a.email.toLowerCase() === cleanEmail);
    const source = found || fromSaved || (cleanEmail === ADMIN_EMAIL ? ADMIN_SEED : null);
    if (!source) {
      return { ok: false, message: 'ไม่พบข้อมูลบัญชีนี้ในระบบ' };
    }
    const safeUser = toSafeUser({
      ...source,
      role: cleanEmail === ADMIN_EMAIL ? 'seller' : 'buyer',
    });
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    await rememberSavedAccount(safeUser);
    setUser(safeUser);
    return { ok: true, user: safeUser };
  };

  const changePassword = async (oldPassword, newPassword) => {
    if (!user) return { ok: false, message: 'กรุณาเข้าสู่ระบบก่อนเปลี่ยนรหัสผ่าน' };
    if (!oldPassword || !newPassword) return { ok: false, message: 'กรุณากรอกรหัสผ่านให้ครบ' };
    if (newPassword.length < 6) {
      return { ok: false, message: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' };
    }
    const users = await readJson(USERS_DB_KEY, []);
    const target = users.find((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (!target || target.password !== oldPassword) {
      return { ok: false, message: 'รหัสผ่านเดิมไม่ถูกต้อง' };
    }
    const updatedUsers = users.map((u) =>
      u.email.toLowerCase() === user.email.toLowerCase() ? { ...u, password: newPassword } : u
    );
    await AsyncStorage.setItem(USERS_DB_KEY, JSON.stringify(updatedUsers));
    return { ok: true, message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' };
  };

  const updateSecurityPref = async (key, value) => {
    const next = { ...securityPrefs, [key]: Boolean(value) };
    setSecurityPrefs(next);
    await AsyncStorage.setItem(SECURITY_PREFS_KEY, JSON.stringify(next));
  };

  const currentUserKey = (user?.email || 'guest').toLowerCase();

  const addresses = useMemo(
    () => allAddresses.filter((a) => (a.userEmail || 'guest').toLowerCase() === currentUserKey),
    [allAddresses, currentUserKey]
  );

  const addAddress = async (draft) => {
    const entry = {
      id: `addr-${Date.now()}`,
      userEmail: currentUserKey,
      name: String(draft.name || '').trim(),
      phone: String(draft.phone || '').trim(),
      label: draft.label || 'บ้าน',
      mainAddress: String(draft.mainAddress || '').trim(),
      addressDetails: String(draft.addressDetails || '').trim(),
      deliveryLocation: draft.deliveryLocation || null,
      isDefault: Boolean(draft.isDefault) || addresses.length === 0,
    };
    const base = entry.isDefault
      ? addressesRef.current.map((a) =>
          (a.userEmail || 'guest').toLowerCase() === currentUserKey
            ? { ...a, isDefault: false }
            : a
        )
      : addressesRef.current;
    const updated = [entry, ...base];
    addressesRef.current = updated;
    setAllAddresses(updated);
    await AsyncStorage.setItem(ADDRESSES_DB_KEY, JSON.stringify(updated));
    return { ok: true, address: entry };
  };

  const updateAddress = async (addressId, draft) => {
    const updated = addressesRef.current.map((a) => {
      if (a.id !== addressId) {
        return draft.isDefault && (a.userEmail || 'guest').toLowerCase() === currentUserKey
          ? { ...a, isDefault: false }
          : a;
      }
      return {
        ...a,
        name: String(draft.name || a.name).trim(),
        phone: String(draft.phone || a.phone).trim(),
        label: draft.label || a.label,
        mainAddress: String(draft.mainAddress || a.mainAddress).trim(),
        addressDetails: String(draft.addressDetails ?? a.addressDetails).trim(),
        deliveryLocation: draft.deliveryLocation !== undefined ? draft.deliveryLocation : a.deliveryLocation,
        isDefault: draft.isDefault !== undefined ? Boolean(draft.isDefault) : a.isDefault,
      };
    });
    addressesRef.current = updated;
    setAllAddresses(updated);
    await AsyncStorage.setItem(ADDRESSES_DB_KEY, JSON.stringify(updated));
    return { ok: true };
  };

  const deleteAddress = async (addressId) => {
    const updated = addressesRef.current.filter((a) => a.id !== addressId);
    addressesRef.current = updated;
    setAllAddresses(updated);
    await AsyncStorage.setItem(ADDRESSES_DB_KEY, JSON.stringify(updated));
    return { ok: true };
  };

  const setDefaultAddress = async (addressId) => {
    const updated = addressesRef.current.map((a) =>
      (a.userEmail || 'guest').toLowerCase() === currentUserKey
        ? { ...a, isDefault: a.id === addressId }
        : a
    );
    addressesRef.current = updated;
    setAllAddresses(updated);
    await AsyncStorage.setItem(ADDRESSES_DB_KEY, JSON.stringify(updated));
    return { ok: true };
  };

  const paymentMethods = useMemo(
    () =>
      allPaymentMethods.filter((p) => (p.userEmail || 'guest').toLowerCase() === currentUserKey),
    [allPaymentMethods, currentUserKey]
  );

  const addPaymentMethod = async (draft) => {
    const entry = {
      id: `pay-${Date.now()}`,
      userEmail: currentUserKey,
      kind: draft.kind === 'card' ? 'card' : 'bank',
      bankName: draft.bankName || '',
      accountName: String(draft.accountName || '').trim(),
      accountNumber: String(draft.accountNumber || '').trim(),
      cardType: draft.cardType || 'Visa',
      cardLast4: String(draft.cardNumber || '').replace(/\D/g, '').slice(-4),
      expiry: String(draft.expiry || '').trim(),
      isDefault: Boolean(draft.isDefault) || paymentMethods.length === 0,
    };
    const base = entry.isDefault
      ? paymentMethodsRef.current.map((p) =>
          (p.userEmail || 'guest').toLowerCase() === currentUserKey
            ? { ...p, isDefault: false }
            : p
        )
      : paymentMethodsRef.current;
    const updated = [entry, ...base];
    paymentMethodsRef.current = updated;
    setAllPaymentMethods(updated);
    await AsyncStorage.setItem(PAYMENT_METHODS_DB_KEY, JSON.stringify(updated));
    return { ok: true, method: entry };
  };

  const deletePaymentMethod = async (methodId) => {
    const updated = paymentMethodsRef.current.filter((p) => p.id !== methodId);
    paymentMethodsRef.current = updated;
    setAllPaymentMethods(updated);
    await AsyncStorage.setItem(PAYMENT_METHODS_DB_KEY, JSON.stringify(updated));
    return { ok: true };
  };

  const setDefaultPaymentMethod = async (methodId) => {
    const updated = paymentMethodsRef.current.map((p) =>
      (p.userEmail || 'guest').toLowerCase() === currentUserKey
        ? { ...p, isDefault: p.id === methodId }
        : p
    );
    paymentMethodsRef.current = updated;
    setAllPaymentMethods(updated);
    await AsyncStorage.setItem(PAYMENT_METHODS_DB_KEY, JSON.stringify(updated));
    return { ok: true };
  };

  const toggleWishlist = async (productId) => {
    const current = wishlistRef.current;
    const exists = current.includes(productId);
    const updated = exists
      ? current.filter((id) => id !== productId)
      : [productId, ...current];
    wishlistRef.current = updated;
    setWishlist(updated);
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
    return !exists;
  };

  const removeFromWishlist = async (productId) => {
    const updated = wishlistRef.current.filter((id) => id !== productId);
    wishlistRef.current = updated;
    setWishlist(updated);
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
  };

  const addOrderReview = async ({ orderId, productId, rating, comment, imageUri = '' }) => {
    const entry = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      orderId,
      productId,
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      comment: String(comment || '').trim(),
      imageUri: imageUri || '',
      authorName: user?.name || 'ลูกค้าผู้ซื้อ',
      date: new Date().toLocaleDateString('th-TH'),
    };
    const filtered = reviewsRef.current.filter(
      (r) => !(r.orderId === orderId && r.productId === productId)
    );
    const updated = [entry, ...filtered];
    reviewsRef.current = updated;
    setReviews(updated);
    await AsyncStorage.setItem(REVIEWS_DB_KEY, JSON.stringify(updated));
    return { ok: true, review: entry };
  };

  const addRecentlyViewed = useCallback(async (productId) => {
    if (!productId) return;
    const filtered = recentlyViewedRef.current.filter((id) => id !== productId);
    const updated = [productId, ...filtered].slice(0, 12);
    recentlyViewedRef.current = updated;
    setRecentlyViewed(updated);
    await AsyncStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  }, []);

  const removeRecentlyViewed = useCallback(async (productId) => {
    const updated = recentlyViewedRef.current.filter((id) => id !== productId);
    recentlyViewedRef.current = updated;
    setRecentlyViewed(updated);
    await AsyncStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  }, []);

  const clearRecentlyViewed = useCallback(async () => {
    recentlyViewedRef.current = [];
    setRecentlyViewed([]);
    await AsyncStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify([]));
  }, []);

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  const redeemCoinsForCoupon = async ({ cost, discount, minSpend = 0, title }) => {
    if (coinsRef.current < cost) {
      return { ok: false, message: `คอยน์ไม่พอ (ต้องการ ${cost} คอยน์)` };
    }
    const suffix = Date.now().toString().slice(-4);
    const code = `COIN${discount}-${suffix}`;
    const newCoupon = {
      code,
      discount,
      minSpend,
      label: title || `ส่วนลด ฿${discount} จากการแลกคอยน์`,
      redeemedAt: new Date().toLocaleString('th-TH'),
    };
    const updatedCoupons = [newCoupon, ...redeemedCouponsRef.current];
    redeemedCouponsRef.current = updatedCoupons;
    setRedeemedCoupons(updatedCoupons);
    await AsyncStorage.setItem(REDEEMED_COUPONS_KEY, JSON.stringify(updatedCoupons));

    await persistCoins(coinsRef.current - cost, [
      {
        id: `spend-${Date.now()}`,
        type: 'spend',
        amount: cost,
        title: `แลกโค้ดส่วนลด ${code}`,
        date: new Date().toLocaleString('th-TH'),
      },
    ]);

    return { ok: true, coupon: newCoupon };
  };

  const saveOrder = async (orderData) => {
    const coinsUsed = Math.max(0, Math.min(coinsRef.current, Number(orderData.coinsUsed) || 0));
    const earnedCoins = Math.floor((Number(orderData.total) || 0) / 100);
    const orderId = `ORD-${Date.now().toString().slice(-6)}`;

    const newOrder = {
      ...orderData,
      id: orderId,
      userEmail: user?.email || 'guest',
      userName: user?.name || orderData.customerName || 'ผู้เยี่ยมชม',
      date: new Date().toLocaleString('th-TH'),
      status: 'รอตรวจสอบสลิป',
      coinsUsed,
      earnedCoins,
    };

    const updated = [newOrder, ...ordersRef.current];
    ordersRef.current = updated;
    setOrders(updated);
    await AsyncStorage.setItem(ORDERS_DB_KEY, JSON.stringify(updated));

    const historyEntries = [];
    const nowLabel = new Date().toLocaleString('th-TH');
    if (coinsUsed > 0) {
      historyEntries.push({
        id: `use-${Date.now()}`,
        type: 'spend',
        amount: coinsUsed,
        title: `ใช้เป็นส่วนลดคำสั่งซื้อ ${orderId}`,
        date: nowLabel,
      });
    }
    if (earnedCoins > 0) {
      historyEntries.push({
        id: `earn-${Date.now() + 1}`,
        type: 'earn',
        amount: earnedCoins,
        title: `รับคอยน์คืนจากคำสั่งซื้อ ${orderId}`,
        date: nowLabel,
      });
    }
    await persistCoins(coinsRef.current - coinsUsed + earnedCoins, historyEntries);

    await pushNotification({
      type: 'order',
      title: `สร้างคำสั่งซื้อ ${orderId} สำเร็จ`,
      body: `ยอดสุทธิ ฿${Number(newOrder.total || 0).toLocaleString('en-US')} · สถานะ: รอตรวจสอบสลิป`,
    });

    return newOrder;
  };

  const updateOrderStatus = async (orderId, status, trackingNumber) => {
    const normalizedStatus = status === 'สำเร็จ' ? 'จัดส่งสำเร็จ' : status;
    if (!ORDER_STATUSES.includes(normalizedStatus)) {
      return { ok: false, message: 'สถานะไม่ถูกต้อง' };
    }
    const updated = ordersRef.current.map((order) => {
      if (order.id !== orderId) return order;
      const nextTracking =
        trackingNumber !== undefined
          ? String(trackingNumber).trim()
          : order.trackingNumber || '';
      return {
        ...order,
        status: normalizedStatus,
        ...(nextTracking ? { trackingNumber: nextTracking } : {}),
      };
    });
    ordersRef.current = updated;
    setOrders(updated);
    await AsyncStorage.setItem(ORDERS_DB_KEY, JSON.stringify(updated));

    await pushNotification({
      type: 'order',
      title: `อัปเดตคำสั่งซื้อ ${orderId}`,
      body: `สถานะล่าสุด: ${normalizedStatus}${trackingNumber ? ` (เลขพัสดุ ${trackingNumber})` : ''}`,
    });

    return { ok: true };
  };

  const addProduct = async (draft) => {
    const name = (draft?.name || '').trim();
    const price = Number(draft?.price);
    const category = draft?.category || 'shirts';
    const description = (draft?.description || '').trim() || 'สินค้าใหม่จากร้าน Minimal Luxury';
    const image = (draft?.image || '').trim()
      || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80';

    if (!name) return { ok: false, message: 'กรุณากรอกชื่อสินค้า' };
    if (!Number.isFinite(price) || price <= 0) return { ok: false, message: 'กรุณากรอกราคาที่มากกว่า 0' };

    const product = {
      id: `sp-${Date.now()}`,
      name,
      category,
      price: Math.round(price),
      description,
      image,
      matches: [],
      sellerAdded: true,
    };
    const updated = [product, ...productsRef.current];
    productsRef.current = updated;
    setExtraProducts(updated);
    await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
    return { ok: true, product };
  };

  const removeProduct = async (productId) => {
    const current = productsRef.current;
    const target = current.find((product) => product.id === productId);
    if (!target?.sellerAdded) return { ok: false, message: 'ลบได้เฉพาะสินค้าที่ผู้ขายเพิ่มเอง' };
    const updated = current.filter((product) => product.id !== productId);
    productsRef.current = updated;
    setExtraProducts(updated);
    await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
    return { ok: true };
  };

  const catalog = useMemo(() => [...extraProducts, ...PRODUCTS], [extraProducts]);

  const findProduct = useCallback(
    (id) => catalog.find((product) => product.id === id) ?? null,
    [catalog]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      user,
      orders,
      loading,
      extraProducts,
      catalog,
      coins,
      coinHistory,
      redeemedCoupons,
      notifications,
      unreadNotificationsCount,
      wishlist,
      reviews,
      recentlyViewed,
      addresses,
      paymentMethods,
      savedAccounts,
      securityPrefs,
      register,
      login,
      logout,
      switchAccount,
      changePassword,
      updateSecurityPref,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addPaymentMethod,
      deletePaymentMethod,
      setDefaultPaymentMethod,
      toggleWishlist,
      removeFromWishlist,
      addOrderReview,
      addRecentlyViewed,
      removeRecentlyViewed,
      clearRecentlyViewed,
      saveOrder,
      updateOrderStatus,
      redeemCoinsForCoupon,
      markAllNotificationsRead,
      markNotificationRead,
      addProduct,
      removeProduct,
      findProduct,
    }),
    [
      user,
      orders,
      loading,
      extraProducts,
      catalog,
      coins,
      coinHistory,
      redeemedCoupons,
      notifications,
      unreadNotificationsCount,
      wishlist,
      reviews,
      recentlyViewed,
      addresses,
      paymentMethods,
      savedAccounts,
      securityPrefs,
      addRecentlyViewed,
      removeRecentlyViewed,
      clearRecentlyViewed,
      findProduct,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
