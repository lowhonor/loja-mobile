import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Product } from '../tipos/product';
import { CORES, formatarPreco } from '../config/tema';

interface Props {
  product: Product;
  onPress: () => void;
  cardWidth: number;
}

const SELOS = {
  mercador: 'Estoque do Mercador',
  firebase: 'Oferta de Aventureiro',
  api: 'Contrabando',
};

export const ProductCard: React.FC<Props> = ({ product, onPress, cardWidth }) => {
  const [imageLoading, setImageLoading] = useState(true);

  return (
    <TouchableOpacity style={[styles.card, { width: cardWidth }]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {imageLoading && <ActivityIndicator style={styles.loader} color={CORES.dourado} />}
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
        <Text style={styles.price}>{formatarPreco(product.price)}</Text>
        <Text style={styles.badge}>
          {SELOS[product.source ?? 'api']}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: CORES.painel,
    borderWidth: 1,
    borderColor: CORES.borda,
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
    backgroundColor: CORES.painel,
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
    color: CORES.texto,
    marginBottom: 4,
    height: 36,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: CORES.dourado,
  },
  badge: {
    fontSize: 11,
    color: CORES.textoSuave,
    marginTop: 4,
    fontWeight: '600',
  },
});