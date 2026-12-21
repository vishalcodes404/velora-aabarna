export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type PaymentMethod =
  | "UPI (Demo)"
  | "Card (Demo)"
  | "Net Banking (Demo)"
  | "Cash on Delivery (Demo)";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  collection: "The Bridal Edit" | "Temple Treasures" | "Everyday Elegance";
  price: number;
  previousPrice?: number;
  description: string;
  shortDescription: string;
  images: string[];
  stock: number;
  variants: string[];
  isBestseller?: boolean;
  isNewArrival?: boolean;
  published: boolean;
  specs: ProductSpec[];
  careInstructions: string[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string; // Demo only - never for production
  joinedAt: string;
  addresses: Address[];
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  variant: string;
  price: number;
  quantity: number;
}

export interface OrderCustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customer: OrderCustomerInfo;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  notes?: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

export interface CollectionItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export interface HeroSlide {
  id: string;
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
}

export type TrashKind = "product" | "category" | "collection" | "hero";

export interface TrashItem {
  id: string;
  kind: TrashKind;
  name: string;
  image?: string;
  deletedAt: string;
  data: Product | Category | CollectionItem | HeroSlide;
}
