"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EDITORIAL_COLLECTIONS,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_HERO_SLIDES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from "@/data/mockData";
import type {
  Address,
  CartItem,
  Category,
  CollectionItem,
  ContactSubmission,
  CustomerAccount,
  HeroSlide,
  Order,
  OrderCustomerInfo,
  OrderStatus,
  PaymentMethod,
  Product,
} from "@/types/store";
import { calculateDelivery, generateOrderId, slugify } from "@/lib/format";
import { getSupabaseClient } from "@/lib/supabaseClient";

const STORAGE_KEYS = {
  products: "va_demo_products_v1",
  categories: "va_demo_categories_v1",
  userCarts: "va_user_carts_v2",
  userWishlists: "va_user_wishlists_v2",
  customers: "va_demo_customers_v1",
  currentCustomerId: "va_demo_current_customer_v1",
  orders: "va_demo_orders_v1",
  adminAuth: "va_demo_admin_auth_v1",
  contacts: "va_demo_contacts_v1",
  collections: "va_demo_collections_v1",
  heroSlides: "va_demo_hero_slides_v1",
};

const GUEST_KEY = "guest";

function mergeCartLists(existing: CartItem[], guest: CartItem[], products: Product[]): CartItem[] {
  if (guest.length === 0) return existing;
  const next = [...existing];
  for (const gItem of guest) {
    const product = products.find((p) => p.id === gItem.productId);
    const maxStock = product ? Math.max(1, product.stock) : 10;
    const idx = next.findIndex(
      (i) => i.productId === gItem.productId && i.variant === gItem.variant
    );
    if (idx >= 0) {
      next[idx] = { ...next[idx], quantity: Math.min(maxStock, next[idx].quantity + gItem.quantity) };
    } else {
      next.push({ ...gItem, quantity: Math.min(maxStock, gItem.quantity) });
    }
  }
  return next;
}

function mergeWishlistLists(existing: string[], guest: string[]): string[] {
  if (guest.length === 0) return existing;
  return Array.from(new Set([...existing, ...guest]));
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "info" | "error";
}

interface StoreContextValue {
  isHydrated: boolean;
  products: Product[];
  categories: Category[];
  collections: CollectionItem[];
  heroSlides: HeroSlide[];
  cart: CartItem[];
  wishlist: string[];
  customers: CustomerAccount[];
  currentCustomer: CustomerAccount | null;
  orders: Order[];
  contactSubmissions: ContactSubmission[];
  isAdminAuthenticated: boolean;
  isCartOpen: boolean;
  quickViewProduct: Product | null;
  toasts: ToastMessage[];
  isProductLoading: boolean;

  // UI controls
  setCartOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  navigateToProduct: (productId: string) => void;
  showToast: (message: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: string) => void;

  // Cart actions
  addToCart: (productId: string, variant?: string, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: string, variant: string) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartDelivery: number;
  cartTotal: number;

  // Wishlist actions
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  moveWishlistToCart: (productId: string) => void;

  // Checkout / Orders
  placeDemoOrder: (
    customerInfo: OrderCustomerInfo,
    paymentMethod: PaymentMethod,
    notes?: string
  ) => { ok: boolean; order?: Order; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Customer auth
  registerCustomer: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginCustomer: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logoutCustomer: () => void;
  addCustomerAddress: (address: Omit<Address, "id">) => void;
  removeCustomerAddress: (addressId: string) => void;

  // Admin auth (Demo only)
  loginAdmin: (email: string, password: string) => boolean;
  logoutAdmin: () => void;

  // Admin CRUD
  addProduct: (product: Omit<Product, "id" | "slug" | "createdAt">) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductPublished: (id: string) => void;

  addCategory: (category: Omit<Category, "id" | "slug">) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  addCollection: (col: Omit<CollectionItem, "id" | "href">) => void;
  updateCollection: (id: string, updates: Partial<CollectionItem>) => void;
  deleteCollection: (id: string) => void;

  addHeroSlide: (slide: Omit<HeroSlide, "id">) => void;
  deleteHeroSlide: (id: string) => void;
  moveHeroSlide: (id: string, direction: "up" | "down") => void;

  // Contact form
  submitContactForm: (data: { name: string; email: string; phone: string; message: string }) => void;
  deleteContactSubmission: (id: string) => void;

  // Reset
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [collections, setCollections] = useState<CollectionItem[]>(EDITORIAL_COLLECTIONS);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(INITIAL_HERO_SLIDES);
  const [userCarts, setUserCarts] = useState<Record<string, CartItem[]>>({});
  const [userWishlists, setUserWishlists] = useState<Record<string, string[]>>({});
  const [customers, setCustomers] = useState<CustomerAccount[]>(INITIAL_CUSTOMERS);
  const [currentCustomerId, setCurrentCustomerId] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [contactSubmissions, setContactSubmissions] = useState<ContactSubmission[]>([]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isProductLoading, setIsProductLoading] = useState(false);

  // Initial hydration from LocalStorage
  useEffect(() => {
    setProducts(readLS(STORAGE_KEYS.products, INITIAL_PRODUCTS));
    setCategories(readLS(STORAGE_KEYS.categories, INITIAL_CATEGORIES));
    setCollections(readLS(STORAGE_KEYS.collections, EDITORIAL_COLLECTIONS));
    setHeroSlides(readLS(STORAGE_KEYS.heroSlides, INITIAL_HERO_SLIDES));
    setUserCarts(readLS(STORAGE_KEYS.userCarts, {}));
    setUserWishlists(readLS(STORAGE_KEYS.userWishlists, {}));
    setCustomers(readLS(STORAGE_KEYS.customers, INITIAL_CUSTOMERS));
    setCurrentCustomerId(readLS(STORAGE_KEYS.currentCustomerId, null));
    setOrders(readLS(STORAGE_KEYS.orders, INITIAL_ORDERS));
    setContactSubmissions(readLS(STORAGE_KEYS.contacts, []));
    setIsAdminAuthenticated(readLS(STORAGE_KEYS.adminAuth, false));
    setIsHydrated(true);
  }, []);

  // Sync Supabase Auth session (handles Email/Password & Google OAuth redirect)
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const syncUser = (user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
      created_at?: string;
    } | null) => {
      if (!user) return;
      const email = (user.email || "").toLowerCase();
      const fullName =
        (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
        (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
        email.split("@")[0] ||
        "Velora Member";
      const phone =
        typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : "";

      setCustomers((prev) => {
        if (prev.some((c) => c.id === user.id)) return prev;
        return [
          ...prev,
          {
            id: user.id,
            fullName,
            email,
            phone,
            password: "",
            joinedAt: user.created_at || new Date().toISOString(),
            addresses: [],
          },
        ];
      });
      setCurrentCustomerId(user.id);
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        syncUser(data.session.user);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        syncUser(session.user);
      } else if (event === "SIGNED_OUT") {
        setCurrentCustomerId(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Sync changes to LocalStorage after hydration
  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.products, products);
  }, [products, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.categories, categories);
  }, [categories, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.collections, collections);
  }, [collections, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.heroSlides, heroSlides);
  }, [heroSlides, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.userCarts, userCarts);
  }, [userCarts, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.userWishlists, userWishlists);
  }, [userWishlists, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.customers, customers);
  }, [customers, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.currentCustomerId, currentCustomerId);
  }, [currentCustomerId, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.orders, orders);
  }, [orders, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.contacts, contactSubmissions);
  }, [contactSubmissions, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeLS(STORAGE_KEYS.adminAuth, isAdminAuthenticated);
  }, [isAdminAuthenticated, isHydrated]);

  const showToast = useCallback((message: string, type: ToastMessage["type"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigateToProduct = useCallback(
    (productId: string) => {
      setIsProductLoading(true);
      window.setTimeout(() => {
        router.push(`/products/${productId}`);
        window.setTimeout(() => {
          setIsProductLoading(false);
        }, 250);
      }, 1500);
    },
    [router]
  );

  const currentCustomer = useMemo(
    () => customers.find((c) => c.id === currentCustomerId) || null,
    [customers, currentCustomerId]
  );

  // Active account key ("guest" when logged out, customer.id when logged in)
  const activeAccountKey = currentCustomerId || GUEST_KEY;
  const cart = useMemo(() => userCarts[activeAccountKey] || [], [userCarts, activeAccountKey]);
  const wishlist = useMemo(
    () => userWishlists[activeAccountKey] || [],
    [userWishlists, activeAccountKey]
  );

  // Helper to update only the active user's cart
  const updateActiveCart = useCallback(
    (updater: (prev: CartItem[]) => CartItem[]) => {
      setUserCarts((all) => ({
        ...all,
        [activeAccountKey]: updater(all[activeAccountKey] || []),
      }));
    },
    [activeAccountKey]
  );

  // Helper to update only the active user's wishlist
  const updateActiveWishlist = useCallback(
    (updater: (prev: string[]) => string[]) => {
      setUserWishlists((all) => ({
        ...all,
        [activeAccountKey]: updater(all[activeAccountKey] || []),
      }));
    },
    [activeAccountKey]
  );

  // Helper to merge guest cart/wishlist into a newly logged-in account
  const mergeGuestIntoAccount = useCallback(
    (targetUserId: string) => {
      setUserCarts((all) => {
        const guestItems = all[GUEST_KEY] || [];
        if (guestItems.length === 0) return all;
        const merged = mergeCartLists(all[targetUserId] || [], guestItems, products);
        return { ...all, [targetUserId]: merged, [GUEST_KEY]: [] };
      });
      setUserWishlists((all) => {
        const guestItems = all[GUEST_KEY] || [];
        if (guestItems.length === 0) return all;
        const merged = mergeWishlistLists(all[targetUserId] || [], guestItems);
        return { ...all, [targetUserId]: merged, [GUEST_KEY]: [] };
      });
    },
    [products]
  );

  // Cart calculations
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + product.price * item.quantity;
    }, 0);
  }, [cart, products]);

  const cartDelivery = useMemo(() => calculateDelivery(cartSubtotal), [cartSubtotal]);
  const cartTotal = cartSubtotal + cartDelivery;

  const addToCart = useCallback(
    (productId: string, variant?: string, quantity = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        showToast("This item is currently out of stock.", "error");
        return;
      }
      const chosenVariant = variant || product.variants[0] || "Standard";
      updateActiveCart((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.productId === productId && i.variant === chosenVariant
        );
        if (existingIndex >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(product.stock, next[existingIndex].quantity + quantity);
          next[existingIndex] = { ...next[existingIndex], quantity: updatedQty };
          return next;
        }
        return [
          ...prev,
          { productId, variant: chosenVariant, quantity: Math.min(product.stock, quantity) },
        ];
      });
      showToast(`${product.name} added to your bag.`);
      if (openDrawer) setCartOpen(true);
    },
    [products, showToast, updateActiveCart]
  );

  const removeFromCart = useCallback(
    (productId: string, variant: string) => {
      updateActiveCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variant === variant))
      );
      showToast("Item removed from bag.", "info");
    },
    [showToast, updateActiveCart]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variant: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (quantity <= 0) {
        removeFromCart(productId, variant);
        return;
      }
      const maxStock = product ? Math.max(1, product.stock) : 10;
      updateActiveCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.variant === variant
            ? { ...i, quantity: Math.min(maxStock, quantity) }
            : i
        )
      );
    },
    [products, removeFromCart, updateActiveCart]
  );

  const clearCart = useCallback(() => updateActiveCart(() => []), [updateActiveCart]);

  // Wishlist actions
  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      updateActiveWishlist((prev) => {
        if (prev.includes(productId)) {
          if (product) showToast(`${product.name} removed from wishlist.`, "info");
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast(`${product.name} saved to wishlist.`);
        return [...prev, productId];
      });
    },
    [products, showToast, updateActiveWishlist]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const moveWishlistToCart = useCallback(
    (productId: string) => {
      addToCart(productId, undefined, 1, true);
      updateActiveWishlist((prev) => prev.filter((id) => id !== productId));
    },
    [addToCart, updateActiveWishlist]
  );

  // Place demo order
  const placeDemoOrder = useCallback(
    (customerInfo: OrderCustomerInfo, paymentMethod: PaymentMethod, notes?: string) => {
      if (cart.length === 0) {
        return { ok: false, error: "Your shopping bag is empty." };
      }

      const orderItems = cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          return {
            productId: product.id,
            name: product.name,
            image: product.images[0] || "/images/prod-necklace-1.jpg",
            variant: item.variant,
            price: product.price,
            quantity: item.quantity,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      if (orderItems.length === 0) {
        return { ok: false, error: "No valid products found in bag." };
      }

      const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const deliveryCharge = calculateDelivery(subtotal);
      const total = subtotal + deliveryCharge;

      const order: Order = {
        id: generateOrderId(),
        customerId: currentCustomerId || undefined,
        customer: customerInfo,
        items: orderItems,
        subtotal,
        deliveryCharge,
        total,
        paymentMethod,
        status: "Confirmed",
        createdAt: new Date().toISOString(),
        notes,
      };

      // Update demo inventory
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = orderItems
            .filter((oi) => oi.productId === prod.id)
            .reduce((sum, oi) => sum + oi.quantity, 0);
          if (orderedQty === 0) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - orderedQty) };
        })
      );

      setOrders((prev) => [order, ...prev]);
      updateActiveCart(() => []);
      showToast(`Order ${order.id} confirmed!`);
      return { ok: true, order };
    },
    [cart, products, currentCustomerId, showToast, updateActiveCart]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast(`Order ${orderId} updated to ${status}.`);
    },
    [showToast]
  );

  // Customer auth (Supabase Auth when configured, graceful local fallback)
  const registerCustomer = useCallback(
    async (data: { fullName: string; email: string; phone: string; password: string }) => {
      const supabase = getSupabaseClient();
      const normalizedEmail = data.email.trim().toLowerCase();

      if (supabase) {
        const { data: authData, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: data.password,
          options: {
            data: {
              full_name: data.fullName.trim(),
              phone: data.phone.trim(),
            },
          },
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        const userId = authData.user?.id || `cust-${Date.now()}`;
        const newCustomer: CustomerAccount = {
          id: userId,
          fullName: data.fullName.trim(),
          email: normalizedEmail,
          phone: data.phone.trim(),
          password: "",
          joinedAt: new Date().toISOString(),
          addresses: [],
        };
        setCustomers((prev) => (prev.some((c) => c.id === userId) ? prev : [...prev, newCustomer]));
        mergeGuestIntoAccount(userId);
        if (authData.session) {
          setCurrentCustomerId(userId);
          showToast(`Welcome to Velora Aabarna, ${newCustomer.fullName}.`);
        } else {
          showToast("Account created! Please check your email to confirm your account.", "info");
        }
        return { ok: true };
      }

      const exists = customers.some((c) => c.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const newCustomer: CustomerAccount = {
        id: `cust-${Date.now()}`,
        fullName: data.fullName.trim(),
        email: normalizedEmail,
        phone: data.phone.trim(),
        password: data.password,
        joinedAt: new Date().toISOString(),
        addresses: [],
      };
      setCustomers((prev) => [...prev, newCustomer]);
      mergeGuestIntoAccount(newCustomer.id);
      setCurrentCustomerId(newCustomer.id);
      showToast(`Welcome to Velora Aabarna, ${newCustomer.fullName}.`);
      return { ok: true };
    },
    [customers, showToast, mergeGuestIntoAccount]
  );

  const loginCustomer = useCallback(
    async (email: string, password: string) => {
      const supabase = getSupabaseClient();
      const normalizedEmail = email.trim().toLowerCase();

      if (supabase) {
        const { data: authData, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        if (authData.user) {
          const userId = authData.user.id;
          const fullName =
            (typeof authData.user.user_metadata?.full_name === "string" &&
              authData.user.user_metadata.full_name) ||
            normalizedEmail.split("@")[0];
          setCustomers((prev) =>
            prev.some((c) => c.id === userId)
              ? prev
              : [
                  ...prev,
                  {
                    id: userId,
                    fullName,
                    email: normalizedEmail,
                    phone: "",
                    password: "",
                    joinedAt: authData.user.created_at || new Date().toISOString(),
                    addresses: [],
                  },
                ]
          );
          mergeGuestIntoAccount(userId);
          setCurrentCustomerId(userId);
          showToast(`Welcome back, ${fullName}.`);
        }
        return { ok: true };
      }

      const match = customers.find(
        (c) => c.email.toLowerCase() === normalizedEmail && c.password === password
      );
      if (!match) {
        return { ok: false, error: "Invalid email or password." };
      }
      mergeGuestIntoAccount(match.id);
      setCurrentCustomerId(match.id);
      showToast(`Welcome back, ${match.fullName}.`);
      return { ok: true };
    },
    [customers, showToast, mergeGuestIntoAccount]
  );

  const loginWithGoogle = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, error: "Google login is not configured yet." };
    }
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/account` : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) {
      showToast(error.message, "error");
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, [showToast]);

  const logoutCustomer = useCallback(() => {
    const supabase = getSupabaseClient();
    if (supabase) {
      void supabase.auth.signOut();
    }
    setCurrentCustomerId(null);
    showToast("Signed out of your account.", "info");
  }, [showToast]);

  const addCustomerAddress = useCallback(
    (address: Omit<Address, "id">) => {
      if (!currentCustomerId) return;
      const newAddress: Address = { ...address, id: `addr-${Date.now()}` };
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === currentCustomerId ? { ...c, addresses: [newAddress, ...c.addresses] } : c
        )
      );
      showToast("Demo address saved.");
    },
    [currentCustomerId, showToast]
  );

  const removeCustomerAddress = useCallback(
    (addressId: string) => {
      if (!currentCustomerId) return;
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === currentCustomerId
            ? { ...c, addresses: c.addresses.filter((a) => a.id !== addressId) }
            : c
        )
      );
      showToast("Address removed.", "info");
    },
    [currentCustomerId, showToast]
  );

  // Admin auth (Demo only)
  const loginAdmin = useCallback(
    (email: string, password: string) => {
      if (
        email.trim().toLowerCase() === "admin@velora.demo" &&
        password === "velora2026"
      ) {
        setIsAdminAuthenticated(true);
        showToast("Signed in to Velora Aabarna Demo Admin.");
        return true;
      }
      return false;
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
    showToast("Signed out of Admin Dashboard.", "info");
  }, [showToast]);

  // Admin product CRUD
  const addProduct = useCallback(
    (productData: Omit<Product, "id" | "slug" | "createdAt">) => {
      const id = `va-${Math.floor(100 + Math.random() * 900)}${Date.now().toString().slice(-2)}`;
      const newProduct: Product = {
        ...productData,
        id,
        slug: slugify(productData.name) || id,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`Product "${newProduct.name}" added to catalogue.`);
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, ...updates, slug: updates.name ? slugify(updates.name) : p.slug }
            : p
        )
      );
      showToast("Product details updated.");
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setUserCarts((all) => {
        const next: Record<string, CartItem[]> = {};
        for (const [uid, items] of Object.entries(all)) {
          next[uid] = items.filter((i) => i.productId !== id);
        }
        return next;
      });
      setUserWishlists((all) => {
        const next: Record<string, string[]> = {};
        for (const [uid, ids] of Object.entries(all)) {
          next[uid] = ids.filter((wid) => wid !== id);
        }
        return next;
      });
      showToast("Product removed from catalogue.", "info");
    },
    [showToast]
  );

  const toggleProductPublished = useCallback(
    (id: string) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, published: !p.published } : p))
      );
      showToast("Product visibility updated.", "info");
    },
    [showToast]
  );

  // Admin category CRUD
  const addCategory = useCallback(
    (catData: Omit<Category, "id" | "slug">) => {
      const newCategory: Category = {
        ...catData,
        id: `cat-${Date.now()}`,
        slug: slugify(catData.name),
      };
      setCategories((prev) => [...prev, newCategory]);
      showToast(`Category "${newCategory.name}" added.`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<Category>) => {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, ...updates, slug: updates.name ? slugify(updates.name) : c.slug }
            : c
        )
      );
      showToast("Category updated.");
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast("Category deleted.", "info");
    },
    [showToast]
  );

  // Admin collection CRUD
  const addCollection = useCallback(
    (colData: Omit<CollectionItem, "id" | "href">) => {
      const newCol: CollectionItem = {
        ...colData,
        id: `col-${Date.now()}`,
        href: `/shop?collection=${encodeURIComponent(colData.title.trim())}`,
      };
      setCollections((prev) => [...prev, newCol]);
      showToast(`Collection "${newCol.title}" added.`);
    },
    [showToast]
  );

  const updateCollection = useCallback(
    (id: string, updates: Partial<CollectionItem>) => {
      setCollections((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...updates,
                href: updates.title
                  ? `/shop?collection=${encodeURIComponent(updates.title.trim())}`
                  : c.href,
              }
            : c
        )
      );
      showToast("Collection updated.");
    },
    [showToast]
  );

  const deleteCollection = useCallback(
    (id: string) => {
      setCollections((prev) => prev.filter((c) => c.id !== id));
      showToast("Collection deleted.", "info");
    },
    [showToast]
  );

  // Admin hero slide CRUD
  const addHeroSlide = useCallback(
    (slide: Omit<HeroSlide, "id">) => {
      const created: HeroSlide = { ...slide, id: `hero-${Date.now()}` };
      setHeroSlides((prev) => [...prev, created]);
      showToast("Hero slide added.");
    },
    [showToast]
  );

  const deleteHeroSlide = useCallback(
    (id: string) => {
      setHeroSlides((prev) => prev.filter((s) => s.id !== id));
      showToast("Hero slide removed.", "info");
    },
    [showToast]
  );

  const moveHeroSlide = useCallback((id: string, direction: "up" | "down") => {
    setHeroSlides((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx < 0) return prev;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  }, []);

  const submitContactForm = useCallback(
    (data: { name: string; email: string; phone: string; message: string }) => {
      const entry: ContactSubmission = {
        ...data,
        id: `msg-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setContactSubmissions((prev) => [entry, ...prev]);

      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase.from("contact_enquiries").insert({
          name: data.name,
          email: data.email,
          phone: data.phone,
          message: data.message,
        });
      }

      showToast("Enquiry received. We will respond shortly.");
    },
    [showToast]
  );

  const deleteContactSubmission = useCallback(
    (id: string) => {
      setContactSubmissions((prev) => prev.filter((c) => c.id !== id));
      showToast("Enquiry removed.", "info");
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setCollections(EDITORIAL_COLLECTIONS);
    setHeroSlides(INITIAL_HERO_SLIDES);
    setUserCarts({});
    setUserWishlists({});
    setCustomers(INITIAL_CUSTOMERS);
    setCurrentCustomerId(null);
    setOrders(INITIAL_ORDERS);
    setContactSubmissions([]);
    setCartOpen(false);
    setQuickViewProduct(null);
    if (typeof window !== "undefined") {
      Object.values(STORAGE_KEYS).forEach((key) => {
        if (key !== STORAGE_KEYS.adminAuth) {
          window.localStorage.removeItem(key);
        }
      });
    }
    showToast("Demo data has been reset to defaults.", "info");
  }, [showToast]);

  const value: StoreContextValue = {
    isHydrated,
    products,
    categories,
    collections,
    heroSlides,
    cart,
    wishlist,
    customers,
    currentCustomer,
    orders,
    contactSubmissions,
    isAdminAuthenticated,
    isCartOpen,
    quickViewProduct,
    toasts,
    isProductLoading,
    setCartOpen,
    setQuickViewProduct,
    navigateToProduct,
    showToast,
    dismissToast,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartCount,
    cartSubtotal,
    cartDelivery,
    cartTotal,
    toggleWishlist,
    isInWishlist,
    moveWishlistToCart,
    placeDemoOrder,
    updateOrderStatus,
    registerCustomer,
    loginCustomer,
    loginWithGoogle,
    logoutCustomer,
    addCustomerAddress,
    removeCustomerAddress,
    loginAdmin,
    logoutAdmin,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductPublished,
    addCategory,
    updateCategory,
    deleteCategory,
    addCollection,
    updateCollection,
    deleteCollection,
    addHeroSlide,
    deleteHeroSlide,
    moveHeroSlide,
    submitContactForm,
    deleteContactSubmission,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}
