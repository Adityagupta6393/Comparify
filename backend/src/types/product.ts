export interface Product {
  id: string;          
  source: string;       
  title: string;
  brand?: string;
  category: string;
  price: number;         
  originalPrice?: number;
  currency: string;
  rating?: number;       
  reviewCount?: number;
  imageUrl?: string;
  productUrl?: string;
  availability?: string;
}