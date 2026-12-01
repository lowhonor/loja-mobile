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
import { CORES } from '../config/tema';

type RootStackParamList = {
  Home: undefined;
  Details: { product: Product };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type FilterType = 'all' | 'local' | 'armas' | 'cura' | 'tesouros' | 'melhorias' | 'contrabando';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Tudo' },
  { key: 'armas', label: 'Armas' },
  { key: 'cura', label: 'Cura' },
  { key: 'tesouros', label: 'Tesouros' },
  { key: 'melhorias', label: 'Melhorias' },
  { key: 'local', label: 'Aventureiros' },
  { key: 'contrabando', label: 'Contrabando' },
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
      Alert.alert('Aviso', 'Não consegui buscar mais mercadorias.');
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'local' && item.source === 'firebase') ||
        (activeFilter === 'contrabando' && item.source === 'api') ||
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

  const renderProductItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard
        product={item}
        cardWidth={cardWidth}
        onPress={() => navigation.navigate('Details', { product: item })}
      />
    ),
    [cardWidth, navigation]
  );

  const listHeaderComponent = useMemo(
    () => (
      <View style={styles.topSection}>
        <View style={styles.banner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTag}>SEJA BEM-VINDO, FORASTEIRO</Text>
            <Text style={styles.bannerTitle}>Mercadorias raras, preços justos</Text>
            <Text style={styles.bannerSubtitle}>
              {filteredProducts.length} de {products.length} itens à mostra
            </Text>
          </View>
          <TouchableOpacity style={styles.bannerBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.bannerBtnText}>Vender item</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Procurando algo? Item ou categoria..."
          placeholderTextColor={CORES.textoSuave}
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
    ),
    [filteredProducts.length, products.length, searchQuery, activeFilter]
  );

  if (error && products.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadInitialProducts}>
          <Text style={styles.retryText}>Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Loja do Mercador</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addButtonText}>+ Negociar</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        key={`grid-${numColumns}`}
        data={filteredProducts}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={listHeaderComponent}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator size="large" color={CORES.dourado} />
              <Text style={styles.statusText}>O mercador está abrindo o casaco...</Text>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Nada disso no estoque por enquanto, forasteiro.</Text>
            </View>
          )
        }
        onEndReached={loadMoreProducts}
        onEndReachedThreshold={0.4}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews
        renderItem={renderProductItem}
        ListFooterComponent={
          loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} color={CORES.dourado} /> : undefined
        }
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        supportedOrientations={['portrait', 'landscape']}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.modalInner}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.modalTitle}>Oferecer um item</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do item"
              placeholderTextColor={CORES.textoSuave}
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Preço em pesetas (ex: 1500)"
              placeholderTextColor={CORES.textoSuave}
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Descrição detalhada"
              placeholderTextColor={CORES.textoSuave}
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
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveProduct} style={styles.saveBtn} disabled={saving}>
                <Text style={styles.saveText}>
                  {saving ? 'Comprimindo e Salvando...' : 'Publicar'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: CORES.fundo },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: CORES.fundo },
  header: {
    backgroundColor: CORES.painel,
    paddingTop: 48,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: CORES.dourado },
  addButton: { backgroundColor: CORES.roxo, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  addButtonText: { color: '#FFF', fontWeight: 'bold' },
  listContent: { padding: 16 },
  row: { justifyContent: 'space-between' },
  topSection: { marginBottom: 12 },
  banner: {
    backgroundColor: CORES.painel,
    borderWidth: 1,
    borderColor: CORES.dourado,
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bannerTag: { color: CORES.dourado, fontSize: 11, fontWeight: 'bold', marginBottom: 2 },
  bannerTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  bannerSubtitle: { color: CORES.textoSuave, fontSize: 12, marginTop: 2 },
  bannerBtn: {
    backgroundColor: CORES.roxo,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  bannerBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  searchInput: {
    backgroundColor: CORES.painel,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: CORES.texto,
    borderWidth: 1,
    borderColor: CORES.borda,
    marginBottom: 10,
  },
  filterRow: { flexDirection: 'row' },
  chip: {
    backgroundColor: CORES.painel,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  chipActive: { backgroundColor: CORES.roxo, borderColor: CORES.dourado },
  chipText: { fontSize: 12, color: CORES.textoSuave, fontWeight: '600' },
  chipTextActive: { color: '#FFF' },
  emptyBox: { padding: 24, alignItems: 'center' },
  emptyText: { color: CORES.textoSuave, fontSize: 14, textAlign: 'center' },
  statusText: { marginTop: 10, color: CORES.textoSuave },
  errorText: { color: CORES.erro, textAlign: 'center', marginBottom: 12, fontSize: 16 },
  retryButton: { backgroundColor: CORES.roxo, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 6 },
  retryText: { color: '#FFF', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalContent: { flexGrow: 0, backgroundColor: CORES.painel, borderRadius: 10, borderWidth: 1, borderColor: CORES.dourado },
  modalInner: { padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: CORES.dourado },
  input: { borderWidth: 1, borderColor: CORES.borda, color: CORES.texto, borderRadius: 6, padding: 10, marginBottom: 10 },
  imagePickerBtn: { backgroundColor: CORES.borda, padding: 12, borderRadius: 6, alignItems: 'center', marginBottom: 16 },
  imagePickerText: { color: CORES.texto, fontWeight: '600' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { padding: 10 },
  cancelText: { color: CORES.textoSuave },
  saveText: { color: CORES.texto, fontWeight: 'bold' },
  saveBtn: { backgroundColor: CORES.roxo, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 6 },
});