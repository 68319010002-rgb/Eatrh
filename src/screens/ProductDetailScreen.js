import { useContext, useEffect, useMemo, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCategoryLabel, getStyleMatches, SIZES } from '../data/products';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { CartButton } from '../components/CartButton';
import { ProductVideoPlayer } from '../components/ProductVideoPlayer';
import { colors, formatPrice } from '../theme';

const FALLBACK_COLORS = [
  { name: 'กรมท่า', hex: '#0F2942' },
  { name: 'ไอวอรี', hex: '#F4F1EA' },
  { name: 'แดงอ่อน', hex: '#D95360' },
  { name: 'เบจ', hex: '#C4B7A6' },
];

const FALLBACK_SIZE_CHART = {
  unit: 'นิ้ว',
  note: 'ขนาดมาตรฐานของทางร้าน อาจคลาดเคลื่อน ±0.5 นิ้ว',
  columns: ['ไซส์', 'รอบอก', 'รอบเอว', 'ความยาว'],
  rows: [
    ['S', '36-38"', '28-30"', '26"'],
    ['M', '38-40"', '30-32"', '27"'],
    ['L', '40-42"', '32-34"', '28"'],
    ['XL', '42-44"', '34-36"', '29"'],
  ],
};

function isLightHex(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}

function ratingOf(id) {
  let hash = 0;
  for (const ch of String(id)) hash = (hash + ch.charCodeAt(0) * 17) % 8;
  return Math.round((4.2 + hash * 0.1) * 10) / 10;
}

function reviewCount(id) {
  let hash = 0;
  for (const ch of String(id)) hash = (hash + ch.charCodeAt(0) * 13) % 160;
  return 28 + hash;
}

function stockOf(id) {
  let hash = 0;
  for (const ch of String(id)) hash += ch.charCodeAt(0);
  return hash % 5 === 0
    ? { label: 'ใกล้หมด', tone: 'low' }
    : { label: 'พร้อมส่ง', tone: 'ready' };
}

function Stars({ value }) {
  const full = Math.floor(value);
  const half = value - full >= 0.4;
  return (
    <View style={styles.stars}>
      {Array.from({ length: 5 }, (_, index) => {
        let name = 'star-outline';
        if (index < full) name = 'star';
        else if (index === full && half) name = 'star-half';
        return <Ionicons key={name + index} size={14} name={name} color={colors.accent} />;
      })}
    </View>
  );
}

export default function ProductDetailScreen({ navigation, route }) {
  const { catalog, findProduct, reviews: allReviews, addRecentlyViewed } = useContext(AuthContext);
  const product = findProduct(route.params?.productId);
  const matches = product ? getStyleMatches(product, catalog) : [];
  const { addItem } = useCart();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (product?.id) {
      addRecentlyViewed(product.id);
    }
  }, [product?.id, addRecentlyViewed]);

  const productReviews = useMemo(
    () => (product ? allReviews.filter((r) => r.productId === product.id) : []),
    [allReviews, product]
  );

  const colorOptions = useMemo(() => {
    if (Array.isArray(product?.colors) && product.colors.length > 0) {
      return product.colors;
    }
    return FALLBACK_COLORS.map((c) => ({ ...c, image: product?.image }));
  }, [product]);

  const sizeOptions = useMemo(() => {
    if (Array.isArray(product?.sizes) && product.sizes.length > 0) {
      return product.sizes;
    }
    return SIZES;
  }, [product]);

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [added, setAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  if (!product) {
    return (
      <View style={styles.screen}>
        <Header title="สินค้า" onBack={() => navigation.goBack()} />
        <View style={styles.missing}>
          <Text style={styles.missingText}>ไม่พบสินค้านี้</Text>
        </View>
      </View>
    );
  }

  const activeColor = colorOptions[selectedColorIndex] || colorOptions[0];
  const activeSize =
    selectedSize && sizeOptions.includes(selectedSize)
      ? selectedSize
      : sizeOptions.includes('M')
        ? 'M'
        : sizeOptions[0];
  const displayImage = activeColor?.image || product.image;
  const sizeChart = product.sizeChart || FALLBACK_SIZE_CHART;

  const baseRating = ratingOf(product.id);
  const baseReviews = reviewCount(product.id);
  const totalReviews = baseReviews + productReviews.length;
  const rating =
    productReviews.length > 0
      ? Math.round(
          ((baseRating * baseReviews +
            productReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0)) /
            totalReviews) *
            10
        ) / 10
      : baseRating;
  const stock = stockOf(product.id);

  const onAdd = () => {
    addItem({ ...product, image: displayImage }, activeSize, activeColor.name);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <View style={styles.screen}>
      <Header
        title="รายละเอียด"
        onBack={() => navigation.goBack()}
        right={<CartButton onPress={() => navigation.navigate('Cart')} />}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.imageWrap}>
          <Image source={{ uri: displayImage }} style={styles.image} />
          <View style={styles.colorTag}>
            <View style={[styles.colorTagDot, { backgroundColor: activeColor.hex }]} />
            <Text style={styles.colorTagText}>{activeColor.name}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <Text style={styles.category}>{getCategoryLabel(product.category)}</Text>
            <View style={[styles.stock, stock.tone === 'low' && styles.stockLow]}>
              <Text style={[styles.stockText, stock.tone === 'low' && styles.stockTextLow]}>
                {stock.label}
              </Text>
            </View>
          </View>
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.ratingRow}>
            <Stars value={rating} />
            <Text style={styles.ratingText}>
              {rating.toFixed(1)} · {totalReviews} รีวิว
            </Text>
          </View>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.sectionHeader}>
            <Text style={styles.section}>เลือกสีสินค้า</Text>
            <Text style={styles.selectedValue}>{activeColor.name}</Text>
          </View>
          <View style={styles.colors}>
            {colorOptions.map((item, idx) => {
              const active = idx === selectedColorIndex;
              const checkColor = isLightHex(item.hex) ? colors.navy : colors.white;
              return (
                <Pressable
                  key={`${item.name}-${idx}`}
                  onPress={() => setSelectedColorIndex(idx)}
                  style={[styles.colorChip, active && styles.colorChipActive]}
                >
                  <View style={[styles.swatch, { backgroundColor: item.hex }, active && styles.swatchActive]}>
                    {active ? <Ionicons name="checkmark" size={14} color={checkColor} /> : null}
                  </View>
                  <Text style={[styles.colorLabel, active && styles.colorLabelActive]}>{item.name}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.section}>เลือกขนาดไซส์</Text>
            <Pressable style={styles.sizeGuideBtn} onPress={() => setSizeGuideOpen(true)}>
              <Ionicons name="resize-outline" size={15} color={colors.navy} />
              <Text style={styles.sizeGuideText}>ดูตารางขนาดไซส์ (Size Guide)</Text>
            </Pressable>
          </View>

          <View style={styles.sizes}>
            {sizeOptions.map((item) => {
              const active = item === activeSize;
              return (
                <Pressable
                  key={item}
                  onPress={() => setSelectedSize(item)}
                  style={[styles.size, active && styles.sizeActive]}
                >
                  <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          {product.videoUrl ? (
            <View style={styles.videoSection}>
              <View style={styles.videoHead}>
                <Ionicons name="videocam-outline" size={18} color={colors.navy} />
                <Text style={styles.sectionNoMargin}>วิดีโอรีวิวสินค้า</Text>
              </View>
              <ProductVideoPlayer
                videoUrl={product.videoUrl}
                posterUrl={displayImage}
                title={product.name}
              />
            </View>
          ) : null}

          <View style={styles.reviewsSection}>
            <View style={styles.videoHead}>
              <Ionicons name="chatbox-ellipses-outline" size={18} color={colors.navy} />
              <Text style={styles.sectionNoMargin}>
                รีวิวจากผู้ซื้อจริง ({productReviews.length})
              </Text>
            </View>
            {productReviews.length === 0 ? (
              <Text style={styles.noReviewText}>
                ยังไม่มีรีวิวจากคำสั่งซื้อในระบบ (สั่งซื้อและรับสินค้าแล้วสามารถเขียนรีวิวได้ในหน้าติดตามพัสดุ)
              </Text>
            ) : (
              productReviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewHead}>
                    <Text style={styles.reviewAuthor}>{rev.authorName}</Text>
                    <Text style={styles.reviewDate}>{rev.date}</Text>
                  </View>
                  <Stars value={rev.rating} />
                  {rev.comment ? <Text style={styles.reviewComment}>{rev.comment}</Text> : null}
                  {rev.imageUri ? (
                    <Image source={{ uri: rev.imageUri }} style={styles.reviewImage} />
                  ) : null}
                </View>
              ))
            )}
          </View>
        </View>

        {matches.length > 0 ? (
          <View style={styles.suggest}>
            <Text style={styles.section}>AI แนะนำสไตล์ที่เข้ากัน</Text>
            <Text style={styles.suggestHint}>คัดชิ้นจากหมวดอื่นที่เข้ากับลุคนี้</Text>
            <View style={styles.matchRow}>
              {matches.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.matchCard}
                  onPress={() => navigation.push('ProductDetail', { productId: item.id })}
                >
                  <Image source={{ uri: item.image }} style={styles.matchImage} />
                  <Text style={styles.matchCategory}>{getCategoryLabel(item.category)}</Text>
                  <Text style={styles.matchName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.matchPrice}>{formatPrice(item.price)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.footerCopy}>
          <Text style={styles.footerPrice}>{formatPrice(product.price)}</Text>
          <Text style={styles.footerMeta} numberOfLines={1}>
            {activeSize} · {activeColor.name}
          </Text>
        </View>
        <Pressable onPress={onAdd} style={[styles.addButton, added && styles.addButtonDone]}>
          <Ionicons name={added ? 'checkmark' : 'bag-add-outline'} size={18} color={colors.white} />
          <Text style={styles.addText}>{added ? 'เพิ่มลงตะกร้าแล้ว' : 'เพิ่มลงตะกร้า'}</Text>
        </Pressable>
      </View>

      <Modal
        visible={sizeGuideOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSizeGuideOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSizeGuideOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHead}>
              <View style={styles.modalTitleWrap}>
                <Ionicons name="resize-outline" size={20} color={colors.navy} />
                <Text style={styles.modalTitle}>ตารางขนาดไซส์</Text>
              </View>
              <Pressable onPress={() => setSizeGuideOpen(false)} hitSlop={8} style={styles.modalClose}>
                <Ionicons name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>

            <Text style={styles.modalSub}>
              {product.name} · หน่วยวัด: {sizeChart.unit}
            </Text>

            <View style={styles.table}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                {sizeChart.columns.map((col, index) => (
                  <Text key={index} style={[styles.tableCell, styles.tableHeaderText]}>
                    {col}
                  </Text>
                ))}
              </View>
              {sizeChart.rows.map((row, rIndex) => (
                <View
                  key={rIndex}
                  style={[styles.tableRow, rIndex % 2 === 1 && styles.tableRowAlt]}
                >
                  {row.map((cell, cIndex) => (
                    <Text
                      key={cIndex}
                      style={[styles.tableCell, cIndex === 0 && styles.tableCellBold]}
                    >
                      {cell}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            {sizeChart.note ? (
              <View style={styles.noteBox}>
                <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
                <Text style={styles.noteText}>{sizeChart.note}</Text>
              </View>
            ) : null}

            <Pressable style={styles.modalConfirmBtn} onPress={() => setSizeGuideOpen(false)}>
              <Text style={styles.modalConfirmText}>เข้าใจแล้ว</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: 24, width: '100%', maxWidth: 860, alignSelf: 'center' },
  imageWrap: { position: 'relative' },
  image: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 520,
    backgroundColor: '#E7EEF4',
  },
  colorTag: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
  },
  colorTagDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  colorTagText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  body: {
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: { fontSize: 12, letterSpacing: 1.4, color: colors.muted },
  stock: {
    backgroundColor: colors.successBg,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stockLow: { backgroundColor: colors.accentLight },
  stockText: { color: colors.success, fontSize: 12, fontWeight: '700' },
  stockTextLow: { color: colors.accent },
  name: { marginTop: 8, fontSize: 24, fontWeight: '800', color: colors.navy },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  stars: { flexDirection: 'row', gap: 2 },
  ratingText: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  price: { marginTop: 10, fontSize: 20, fontWeight: '800', color: colors.navy },
  description: { marginTop: 14, fontSize: 15, lineHeight: 23, color: colors.muted },
  sectionHeader: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  section: { fontSize: 15, fontWeight: '800', color: colors.navy },
  selectedValue: { fontSize: 13, fontWeight: '700', color: colors.accent },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 24,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    backgroundColor: colors.bg,
  },
  colorChipActive: {
    borderColor: colors.navy,
    backgroundColor: colors.surface,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchActive: { borderColor: colors.navy, borderWidth: 2 },
  colorLabel: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  colorLabelActive: { color: colors.navy, fontWeight: '800' },
  sizeGuideBtn: {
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
  sizeGuideText: { fontSize: 12, fontWeight: '700', color: colors.navy },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, marginBottom: 18 },
  size: {
    minWidth: 56,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  sizeActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  sizeText: { fontSize: 14, fontWeight: '700', color: colors.navy },
  sizeTextActive: { color: colors.white },
  videoSection: { marginTop: 6, marginBottom: 14 },
  videoHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionNoMargin: { fontSize: 15, fontWeight: '800', color: colors.navy },
  reviewsSection: { marginTop: 10, marginBottom: 14, gap: 8 },
  noReviewText: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  reviewCard: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewAuthor: { fontSize: 13, fontWeight: '800', color: colors.navy },
  reviewDate: { fontSize: 11, color: colors.faint },
  reviewComment: { fontSize: 13, color: colors.text, lineHeight: 19 },
  reviewImage: { width: 100, height: 100, borderRadius: 10, backgroundColor: '#E7EEF4' },
  suggest: { marginTop: 10, paddingHorizontal: 18, paddingBottom: 8 },
  suggestHint: { marginTop: 4, fontSize: 13, color: colors.muted },
  matchRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  matchCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    overflow: 'hidden',
    paddingBottom: 12,
  },
  matchImage: { width: '100%', aspectRatio: 1, backgroundColor: '#E7EEF4' },
  matchCategory: { marginTop: 10, marginHorizontal: 10, fontSize: 11, letterSpacing: 1, color: colors.muted },
  matchName: {
    marginTop: 4,
    marginHorizontal: 10,
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    minHeight: 38,
  },
  matchPrice: { marginTop: 6, marginHorizontal: 10, fontSize: 13, fontWeight: '700', color: colors.navy },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
  },
  footerCopy: { minWidth: 100, maxWidth: 150 },
  footerPrice: { fontSize: 16, fontWeight: '800', color: colors.navy },
  footerMeta: { marginTop: 2, fontSize: 12, color: colors.muted },
  addButton: {
    flex: 1,
    backgroundColor: colors.navy,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  addButtonDone: { backgroundColor: colors.success },
  addText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missingText: { color: colors.muted, fontSize: 15 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 41, 66, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.navy },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSub: { marginTop: 6, fontSize: 13, color: colors.muted },
  table: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
  },
  tableHeader: { backgroundColor: colors.navy },
  tableRowAlt: { backgroundColor: colors.bg },
  tableCell: { flex: 1, textAlign: 'center', fontSize: 13, color: colors.text },
  tableHeaderText: { color: colors.white, fontWeight: '700', fontSize: 12 },
  tableCellBold: { fontWeight: '800', color: colors.navy },
  noteBox: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    padding: 10,
    borderRadius: 10,
  },
  noteText: { flex: 1, fontSize: 12, color: colors.muted },
  modalConfirmBtn: {
    marginTop: 16,
    backgroundColor: colors.navy,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: { color: colors.white, fontWeight: '800', fontSize: 14 },
});
