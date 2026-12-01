import axios from 'axios';
import { collection, getDocs, addDoc, query, orderBy } from 'firebase/firestore';
import * as ImageManipulator from 'expo-image-manipulator';
import { db } from '../config/firebase';
import { Product } from '../tipos/product';
import { CATALOGO } from '../config/catalogo';

const API_URL = 'https://dummyjson.com/products';
// A API informa preços em dólar; a loja trabalha em pesetas
const PESETAS_POR_DOLAR = 100;

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  beauty: 'Beleza',
  fragrances: 'Perfumes',
  furniture: 'Móveis',
  groceries: 'Mercado',
  'home-decoration': 'Decoração',
  'kitchen-accessories': 'Cozinha',
  laptops: 'Notebooks',
  'mens-shirts': 'Camisas Masculinas',
  'mens-shoes': 'Calçados Masculinos',
  'mens-watches': 'Relógios Masculinos',
  'mobile-accessories': 'Acessórios Celular',
  motorcycle: 'Motos',
  'skin-care': 'Cuidados com a Pele',
  smartphones: 'Smartphones',
  'sports-accessories': 'Esportes',
  sunglasses: 'Óculos de Sol',
  tablets: 'Tablets',
  tops: 'Blusas',
  vehicle: 'Veículos',
  'womens-bags': 'Bolsas Femininas',
  'womens-dresses': 'Vestidos',
  'womens-jewellery': 'Joias',
  'womens-shoes': 'Calçados Femininos',
  'womens-watches': 'Relógios Femininos',
};

const TITLE_TRANSLATIONS: Record<string, string> = {
  'Essence Mascara Lash Princess': 'Máscara de Cílios Essence Lash Princess',
  'Eyeshadow Palette with Mirror': 'Paleta de Sombras com Espelho',
  'Powder Canister': 'Pó Compacto Facial',
  'Red Lipstick': 'Batom Vermelho Intenso',
  'Red Nail Polish': 'Esmalte Vermelho Clássico',
  'Calvin Klein CK One': 'Perfume Calvin Klein CK One',
  'Chanel Coco Noir Eau De': 'Perfume Chanel Coco Noir Eau de Parfum',
  "Dior J'adore": "Perfume Dior J'adore",
  'Dolce Shine Eau de': 'Perfume Dolce & Gabbana Shine',
  'Gucci Bloom Eau de': 'Perfume Gucci Bloom Eau de Parfum',
  'Annibale Colombo Bed': 'Cama de Casal Annibale Colombo',
  'Annibale Colombo Sofa': 'Sofá Annibale Colombo',
  'Bedside Table African Cherry': 'Mesa de Cabeceira Cerejeira',
  'Knoll Saarinen Executive Conference Chair': 'Cadeira Executiva Knoll Saarinen',
  'Wooden Bathroom Sink With Mirror': 'Gabinete de Banheiro em Madeira com Espelho',
  'Apple': 'Maçã Vermelha Fresca',
  'Beef Steak': 'Bife de Carne Bovina',
  'Cat Food': 'Ração para Gatos',
  'Chicken Meat': 'Peito de Frango',
  'Cooking Oil': 'Óleo de Cozinha',
};

const WORD_REPLACEMENTS: [RegExp, string][] = [
  [/\bMascara\b/gi, 'Máscara de Cílios'],
  [/\bEyeshadow Palette\b/gi, 'Paleta de Sombras'],
  [/\bwith Mirror\b/gi, 'com Espelho'],
  [/\bPowder\b/gi, 'Pó Facial'],
  [/\bRed Lipstick\b/gi, 'Batom Vermelho'],
  [/\bLipstick\b/gi, 'Batom'],
  [/\bNail Polish\b/gi, 'Esmalte'],
  [/\bEau de Parfum\b/gi, 'Eau de Parfum'],
  [/\bEau De\b/gi, 'Eau de Parfum'],
  [/\bBedside Table\b/gi, 'Mesa de Cabeceira'],
  [/\bExecutive Conference Chair\b/gi, 'Cadeira Executiva'],
  [/\bSofa\b/gi, 'Sofá'],
  [/\bBed\b/gi, 'Cama'],
  [/\bWooden\b/gi, 'de Madeira'],
  [/\bChair\b/gi, 'Cadeira'],
  [/\bTable\b/gi, 'Mesa'],
  [/\bWatch\b/gi, 'Relógio'],
  [/\bShoes\b/gi, 'Calçados'],
  [/\bShirt\b/gi, 'Camisa'],
  [/\bBag\b/gi, 'Bolsa'],
  [/\bDress\b/gi, 'Vestido'],
  [/\bSunglasses\b/gi, 'Óculos de Sol'],
  [/\bWireless\b/gi, 'Sem Fio'],
  [/\bHeadphones\b/gi, 'Fones de Ouvido'],
  [/\bCharger\b/gi, 'Carregador'],
  [/\bCase\b/gi, 'Capa'],
];

const translateCategory = (category: string): string => {
  const key = category?.toLowerCase() || '';
  return CATEGORY_TRANSLATIONS[key] || category;
};

const translateText = (text: string, isTitle = false): string => {
  if (!text) return '';
  if (isTitle && TITLE_TRANSLATIONS[text]) {
    return TITLE_TRANSLATIONS[text];
  }

  let translated = text;
  for (const [pattern, replacement] of WORD_REPLACEMENTS) {
    translated = translated.replace(pattern, replacement);
  }
  return translated;
};

export const compressImage = async (uri: string): Promise<string> => {
  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 600 } }],
      {
        compress: 0.6,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );
    return `data:image/jpeg;base64,${manipulated.base64}`;
  } catch (error) {
    throw new Error('Falha ao comprimir a imagem selecionada.');
  }
};

const fetchApiPage = async (limit: number, skip: number): Promise<Product[]> => {
  const t0 = Date.now();
  const fields = 'id,title,description,price,thumbnail,category';
  const apiResponse = await axios.get(
    `${API_URL}?limit=${limit}&skip=${skip}&select=${fields}`,
    { timeout: 6000 }
  );
  console.log(`[API DummyJSON] respondeu em ${Date.now() - t0}ms`);

  return apiResponse.data.products.map((item: any) => ({
    id: `api-${item.id}`,
    title: translateText(item.title, true),
    description: translateText(item.description, false),
    price: Math.round(item.price * PESETAS_POR_DOLAR),
    thumbnail: item.thumbnail,
    category: translateCategory(item.category),
    source: 'api',
  }));
};

const fetchFirebaseProducts = async (): Promise<Product[]> => {
  const t0 = Date.now();
  try {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    console.log(`[Firebase Firestore] respondeu em ${Date.now() - t0}ms`);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Product, 'id'>),
      source: 'firebase',
    }));
  } catch (err) {
    console.log(`[Firebase Firestore] falhou em ${Date.now() - t0}ms:`, err);
    return [];
  }
};

export const fetchProducts = async (limit = 10, skip = 0): Promise<Product[]> => {
  const start = Date.now();
  console.log(`[fetchProducts] início (skip=${skip})`);
  try {
    if (skip === 0) {
      const [firebaseProducts, apiProducts] = await Promise.all([
        fetchFirebaseProducts(),
        fetchApiPage(limit, skip),
      ]);
      console.log(`[fetchProducts] total em ${Date.now() - start}ms`);
      return [...firebaseProducts, ...CATALOGO, ...apiProducts];
    }

    const more = await fetchApiPage(limit, skip);
    console.log(`[fetchProducts] paginação em ${Date.now() - start}ms`);
    return more;
  } catch (error) {
    console.log(`[fetchProducts] erro após ${Date.now() - start}ms`);
    if (axios.isAxiosError(error)) {
      throw new Error(`Erro na API externa: ${error.message}`);
    }
    throw new Error('Não foi possível carregar os produtos. Verifique sua conexão.');
  }
};

export const createProductInDb = async (
  title: string,
  description: string,
  price: number,
  imageUri: string
): Promise<void> => {
  try {
    const compressedBase64 = await compressImage(imageUri);
    await addDoc(collection(db, 'products'), {
      title,
      description,
      price,
      thumbnail: compressedBase64,
      category: 'Aventureiros',
      createdAt: Date.now(),
    });
  } catch (error) {
    throw new Error('Erro ao salvar produto no banco de dados.');
  }
};