import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Product } from '../tipos/product';
import { fetchProducts, createProductInDb } from '../servicos/ProductService';
import { ProductCard } from '../componentes/ProductCard';

type RootStackParamList = {
  Home: undefined;
  Details: { product: Product };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type FilterType = 'all' | 'local' | 'beleza' | 'perfumes';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'local', label: 'Vendedor Local' },
  { key: 'beleza', label: 'Beleza' },
  { key: 'perfumes', label: 'Perfumes' },
];

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const numColumns = isLandscape ? 3 : 2;
  const cardWidth = (width - 16 * (numColumns + 1)) / numColumns;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skip, setSkip] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadInitialProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchProducts(10, 0);
      setProducts(data);
      setSkip(10);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialProducts();
  }, [loadInitialProducts]);

  const loadMoreProducts = async () => {
    if (loadingMore || loading) return;
    try {
      setLoadingMore(true);
      const moreData = await fetchProducts(10, skip);
      if (moreData.length > 0) {
        setProducts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const uniqueNew = moreData.filter((p) => !existingIds.has(p.id));
          return [...prev, ...uniqueNew];
        });
        setSkip((prev) => prev + 10);
      }
    } catch (err: any) {
      Alert.alert('Aviso', 'Erro ao carregar mais itens.');
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'local' && item.source === 'firebase') ||
        item.category?.toLowerCase() === activeFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.category && item.category.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }, [products, activeFilter, searchQuery]);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSaveProduct = async () => {
    if (!title.trim() || !description.trim() || !price.trim() || !imageUri) {
      Alert.alert('Campos obrigatórios', 'Preencha todos os campos e selecione uma imagem.');
      return;
    }

    const parsedPrice = parseFloat(price.replace(',', '.'));
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      Alert.alert('Preço inválido', 'Informe um valor numérico maior que zero.');
      return;
    }

    try {
      setSaving(true);
      await createProductInDb(title.trim(), description.trim(), parsedPrice, imageUri);
      setModalVisible(false);
      setTitle('');
      setDescription('');
      setPrice('');
      setImageUri(null);
      loadInitialProducts();
    } catch (err: any) {
      Alert.alert('Erro', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#3483FA" />
        <Text style={styles.statusText}>Carregando ofertas...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadInitialProducts}>
          <Text style={styles.retryText}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const ListHeader = (
    <View style={styles.topSection}>
      <View style={styles.banner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTag}>OFERTAS DO DIA</Text>
          <Text style={styles.bannerTitle}>Catálogo + Anúncios Locais</Text>
          <Text style={styles.bannerSubtitle}>
            {filteredProducts.length} de {products.length} produtos exibidos
          </Text>
        </View>
        <TouchableOpacity style={styles.bannerBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.bannerBtnText}>Vender item</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Buscar produto ou categoria..."
        placeholderTextColor="#777"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = activeFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mercado Express</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addButtonText}>+ Anunciar</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        key={`grid-${numColumns}`}
        data={filteredProducts}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Nenhum produto encontrado para o filtro atual.</Text>
          </View>
        }
        onEndReached={loadMoreProducts}
        onEndReachedThreshold={0.4}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            cardWidth={cardWidth}
            onPress={() => navigation.navigate('Details', { product: item })}
          />
        )}
        ListFooterComponent={
          loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} color="#3483FA" /> : undefined
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Novo Produto</Text>
            <TextInput
              style={styles.input}
              placeholder="Título do produto"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Preço (ex: 199.90)"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Descrição detalhada"
              multiline
              value={description}
              onChangeText={setDescription}
            />
            <TouchableOpacity style={styles.imagePickerBtn} onPress={handlePickImage}>
              <Text style={styles.imagePickerText}>
                {imageUri ? 'Imagem selecionada (Será comprimida)' : 'Selecionar Imagem'}
              </Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                <Text>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveProduct} style={styles.saveBtn} disabled={saving}>
                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>
                  {saving ? 'Comprimindo e Salvando...' : 'Publicar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EBEBEB' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  header: {
    backgroundColor: '#FFE600',
    paddingTop: 48,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  addButton: { backgroundColor: '#3483FA', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  addButtonText: { color: '#FFF', fontWeight: 'bold' },
  listContent: { padding: 16 },
  row: { justifyContent: 'space-between' },
  topSection: { marginBottom: 12 },
  banner: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bannerTag: { color: '#FFE600', fontSize: 11, fontWeight: 'bold', marginBottom: 2 },
  bannerTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  bannerSubtitle: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  bannerBtn: {
    backgroundColor: '#00A650',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  bannerBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  searchInput: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#222',
    borderWidth: 1,
    borderColor: '#DDD',
    marginBottom: 10,
  },
  filterRow: { flexDirection: 'row' },
  chip: {
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  chipActive: { backgroundColor: '#3483FA', borderColor: '#3483FA' },
  chipText: { fontSize: 12, color: '#333', fontWeight: '600' },
  chipTextActive: { color: '#FFF' },
  emptyBox: { padding: 24, alignItems: 'center' },
  emptyText: { color: '#555', fontSize: 14, textAlign: 'center' },
  statusText: { marginTop: 10, color: '#555' },
  errorText: { color: '#D32F2F', textAlign: 'center', marginBottom: 12, fontSize: 16 },
  retryButton: { backgroundColor: '#3483FA', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 6 },
  retryText: { color: '#FFF', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFF', borderRadius: 10, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#CCC', borderRadius: 6, padding: 10, marginBottom: 10 },
  imagePickerBtn: { backgroundColor: '#EEE', padding: 12, borderRadius: 6, alignItems: 'center', marginBottom: 16 },
  imagePickerText: { color: '#333', fontWeight: '600' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { padding: 10 },
  saveBtn: { backgroundColor: '#00A650', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 6 },
});