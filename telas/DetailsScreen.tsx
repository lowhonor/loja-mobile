import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Product } from '../tipos/product';

type RootStackParamList = {
  Home: undefined;
  Details: { product: Product };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

export const DetailsScreen: React.FC<Props> = ({ route }) => {
  const { product } = route.params;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.wrapper, isLandscape && styles.wrapperLandscape]}>
        <Image
          source={{ uri: product.thumbnail }}
          style={[styles.image, isLandscape && styles.imageLandscape]}
          resizeMode="contain"
        />

        <View style={[styles.detailsBox, isLandscape && styles.detailsLandscape]}>
          <Text style={styles.category}>{product.category.toUpperCase()}</Text>
          <Text style={styles.title}>{product.title}</Text>
          <Text style={styles.price}>R$ {product.price.toFixed(2)}</Text>

          <TouchableOpacity
            style={styles.buyButton}
            onPress={() => Alert.alert('Compra', `Produto "${product.title}" adicionado ao carrinho.`)}
          >
            <Text style={styles.buyButtonText}>Comprar agora</Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Descrição do produto</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { padding: 16 },
  wrapper: { flexDirection: 'column' },
  wrapperLandscape: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  image: { width: '100%', height: 260, backgroundColor: '#F9F9F9', borderRadius: 8 },
  imageLandscape: { width: '45%', height: 280 },
  detailsBox: { marginTop: 16 },
  detailsLandscape: { flex: 1, marginTop: 0 },
  category: { fontSize: 12, color: '#888', marginBottom: 4 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 8 },
  price: { fontSize: 28, fontWeight: 'bold', color: '#111', marginBottom: 16 },
  buyButton: {
    backgroundColor: '#3483FA',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 24,
  },
  buyButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  description: { fontSize: 15, color: '#555', lineHeight: 22 },
});