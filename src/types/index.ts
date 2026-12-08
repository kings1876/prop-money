export type CurrencyCategory = 
  | 'Australian Dollars'
  | 'US Dollars'
  | 'Euro'
  | 'British Pounds'
  | 'Canadian Dollars';

export type CurrencyCode = 'AUD' | 'USD' | 'EUR' | 'GBP' | 'CAD';

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Single Stack (100 Notes)", "Double Bundle (200 Notes)", "5x Stunt Pack (500 Notes)", "10x Vault Brick (1,000 Notes)"
  price: number; // in AUD (variable price)
  comparePrice?: number;
  noteCount: number;
  stagedValue: string;
  isDefault?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  currency: CurrencyCode;
  category: CurrencyCategory;
  subcategory: string;
  denomination: 1 | 2 | 5 | 10 | 20 | 50 | 100 | 200 | 500 | 'Mixed';
  currencySymbol: string; // '$', '€', '£', 'C$'
  price: number; // in AUD (base or selected variant price)
  comparePrice?: number;
  stagedValue: string;
  noteCount: number;
  badge?: 'Popular' | 'New' | 'Best Value' | 'Premium' | 'Sale';
  description: string;
  shortDescription: string;
  features: string[];
  specs: {
    dimensions: string;
    material: string;
    printType: string;
    legalMarkings: string;
    strapType: string;
  };
  inStock: boolean;
  colorScheme: {
    primary: string;
    accent: string;
    label: string;
  };
  seoKeywords: string[];
  image?: string; // real product photo; falls back to the generated illustration
  variants: ProductVariant[];
}

export interface CartItem {
  product: Product;
  selectedVariant?: ProductVariant;
  quantity: number;
}

export interface Review {
  id: string;
  author: string;
  role: string;
  location: string;
  production: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verified: boolean;
}

// Blog body blocks. Text may contain inline links written as [anchor text](/internal-path).
export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'img'; src: string; alt: string; caption?: string } // src = file name in /public/blog, no extension
  | { type: 'products'; heading: string; slugs: string[] }
  | { type: 'quote'; heading: string; text: string }
  | { type: 'callout'; text: string };

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string; // hero file name in /public/blog (also the card and OG image)
  imageAlt: string;
  blocks: BlogBlock[];
  faqs: { q: string; a: string }[];
  author: string;
  authorRole: string;
  date: string;     // first published
  updated: string;  // last rewritten
  category: string;
}

export interface OrderDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
  paymentMethod: 'card' | 'direct_invoice';
  notes?: string;
  discountCode?: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  orderNumber: string;
  date: string;
}
