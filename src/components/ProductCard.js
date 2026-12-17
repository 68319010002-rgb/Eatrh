import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatPrice, colors } from '../theme';
import { getCategoryLabel } from '../data/products';

export function ProductCard({ product, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.wrap}>
      <View style={styles.card}>
        <Image source={{ uri: product.image }} style={styles.image} />
        {product.sellerAdded ? (
          <View style={styles.fresh}>
            <Text style={styles.freshText}>ใหม่</Text>
          </View>
        ) : null}
        <View style={styles.body}>
          <Text style={styles.category}>{getCategoryLabel(product.category)}</Text>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    padding: 6,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#0F2942',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  image: {
    width: '100%',
    aspectRatio: 0.82,
    backgroundColor: '#E7EEF4',
  },
  fresh: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  freshText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  body: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 4,
  },
  category: {
    fontSize: 11,
    letterSpacing: 1,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: colors.navy,
    minHeight: 38,
  },
  price: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
});
