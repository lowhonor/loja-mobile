import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Product } from '../tipos/product';

interface Props {
  product: Product;
  onPress: () => void;
  cardWidth: number;
}

export const ProductCard: React.FC<Props> = ({ product, onPress, cardWidth }) => {
  const [imageLoading, setImageLoading] = useState(true);

  return (
    <TouchableOpacity style={[styles.card, { width: cardWidth }]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {imageLoading && <ActivityIndicator style={styles.loader} color="#FFE600" />}
        <Image
          source={{ uri: product.thumbnail }}
          style={styles.image}
          resizeMode="cover"
          onLoadEnd={() => setImageLoading(false)}
        />
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={styles.price}>R$ {product.price.toFixed(2)}</Text>
        <Text style={styles.badge}>
          {product.source === 'firebase' ? 'Vendedor Local' : 'Catálogo Oficial'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  imageContainer: {
    width: '100%',
    height: 140,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    position: 'absolute',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    padding: 10,
  },
  title: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    height: 36,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
  },
  badge: {
    fontSize: 11,
    color: '#00A650',
    marginTop: 4,
    fontWeight: '600',
  },
});