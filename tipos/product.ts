export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  source?: 'api' | 'firebase' | 'mercador';
}