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
  TrashItem,
} from "@/types/store";
import { calculateDelivery, generateOrderId, slugify } from "@/lib/format";
import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  isUuid,
  loadCatalogueFromSupabase,
  loadPrivateDataFromSupabase,
  mapDbCategory,
  mapDbCollection,
  mapDbHeroSlide,
  mapDbProduct,
} from "@/lib/supabaseStore";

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
  trash: "va_admin_trash_v1",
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
  loginPromptReason: string | null;
  trash: TrashItem[];

  // UI controls
  setCartOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  navigateToProduct: (productId: string) => void;
  openLoginPrompt: (reason?: string) => void;
  closeLoginPrompt: () => void;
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
    notes?: string,
    payment?: {
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      paymentStatus?: "pending" | "paid";
    }
  ) => Promise<{ ok: boolean; order?: Order; persisted?: boolean; error?: string }>;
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

  // Admin auth (verified via Supabase Auth + public.profiles.role = 'admin')
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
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

  // Admin Trash / Restore
  restoreFromTrash: (trashId: string) => void;
  permanentlyDeleteFromTrash: (trashId: string) => void;
  emptyTrash: () => void;

  // Contact form
  submitContactForm: (data: { name: string; email: string; phone: string; message: string }) => void;
  deleteContactSubmission: (id: string) => void;
  refreshAdminData: () => Promise<void>;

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
  const [loginPromptReason, setLoginPromptReason] = useState<string | null>(null);
  const [trash, setTrash] = useState<TrashItem[]>([]);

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
    const savedCustId = readLS<string | null>(STORAGE_KEYS.currentCustomerId, null);
    setOrders(savedCustId ? readLS(STORAGE_KEYS.orders, []) : []);
    setContactSubmissions(readLS(STORAGE_KEYS.contacts, []));
    setTrash(readLS(STORAGE_KEYS.trash, []));
    setIsHydrated(true);

    // Load authoritative public catalogue from Supabase (if tables are seeded)
    void loadCatalogueFromSupabase().then((data) => {
      if (!data) return;
      if (data.categories && data.categories.length > 0) setCategories(data.categories);
      if (data.collections && data.collections.length > 0) setCollections(data.collections);
      if (data.heroSlides && data.heroSlides.length > 0) setHeroSlides(data.heroSlides);
      if (data.products && data.products.length > 0) setProducts(data.products);
    });
  }, []);

  // Sync Supabase Auth session & real profile role (Email/Password & Google OAuth)
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const syncUser = async (user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
      created_at?: string;
    } | null) => {
      if (!user) {
        setIsAdminAuthenticated(false);
        return;
      }

      const fallbackEmail = (user.email || "").toLowerCase();
      const fallbackName =
        (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
        (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
        fallbackEmail.split("@")[0] ||
        "Velora Member";
      const fallbackPhone =
        typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : "";

      // Query authoritative profile & role from public.profiles (RLS protected)
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, phone, role")
        .eq("id", user.id)
        .maybeSingle();

      const fullName = profile?.full_name || fallbackName;
      const email = (profile?.email || fallbackEmail).toLowerCase();
      const phone = profile?.phone || fallbackPhone;
      const isAdmin = profile?.role === "admin";

      setIsAdminAuthenticated(isAdmin);

      setCustomers((prev) => {
        const exists = prev.some((c) => c.id === user.id);
        if (exists) {
          return prev.map((c) =>
            c.id === user.id ? { ...c, fullName, email, phone: phone || c.phone } : c
          );
        }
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

      // Load private user data (addresses, cart, wishlist, orders) & admin data from Supabase
      const privateData = await loadPrivateDataFromSupabase(user.id, isAdmin);
      if (privateData) {
        if (privateData.addresses) {
          setCustomers((prev) =>
            prev.map((c) =>
              c.id === user.id ? { ...c, addresses: privateData.addresses || [] } : c
            )
          );
        }
        if (privateData.cartItems && privateData.cartItems.length > 0) {
          setUserCarts((all) => ({ ...all, [user.id]: privateData.cartItems || [] }));
        }
        if (privateData.wishlistIds && privateData.wishlistIds.length > 0) {
          setUserWishlists((all) => ({ ...all, [user.id]: privateData.wishlistIds || [] }));
        }
        if (privateData.orders) {
          setOrders(privateData.orders);
        }
        if (isAdmin && privateData.enquiries) {
          setContactSubmissions(privateData.enquiries);
        }
        if (isAdmin && privateData.customers) {
          // Use strictly real Supabase profiles (no fake demo customers mixed in)
          setCustomers(
            privateData.customers.map((p) => ({
              ...p,
              addresses: p.id === user.id ? privateData.addresses || [] : [],
            }))
          );
        }
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        void syncUser(data.session.user);
      } else {
        setIsAdminAuthenticated(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        void syncUser(session.user);
      } else if (event === "SIGNED_OUT") {
        setCurrentCustomerId(null);
        setIsAdminAuthenticated(false);
        setOrders([]);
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
    writeLS(STORAGE_KEYS.trash, trash);
  }, [trash, isHydrated]);

  // Never persist admin auth flag to LocalStorage — verified strictly via Supabase Auth + RLS role
  useEffect(() => {
    if (!isHydrated) return;
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEYS.adminAuth);
    }
  }, [isHydrated]);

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

  const openLoginPrompt = useCallback((reason?: string) => {
    setLoginPromptReason(
      reason || "Sign in to enjoy your personal bag, wishlist, and order tracking."
    );
  }, []);

  const closeLoginPrompt = useCallback(() => {
    setLoginPromptReason(null);
  }, []);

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
      if (!currentCustomerId) {
        openLoginPrompt("Please sign in to add jewellery to your shopping bag.");
        return;
      }
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        showToast("This item is currently out of stock.", "error");
        return;
      }
      const chosenVariant = variant || product.variants[0] || "Standard";
      let nextQty = Math.min(product.stock, quantity);
      updateActiveCart((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.productId === productId && i.variant === chosenVariant
        );
        if (existingIndex >= 0) {
          const next = [...prev];
          nextQty = Math.min(product.stock, next[existingIndex].quantity + quantity);
          next[existingIndex] = { ...next[existingIndex], quantity: nextQty };
          return next;
        }
        return [
          ...prev,
          { productId, variant: chosenVariant, quantity: nextQty },
        ];
      });

      const supabase = getSupabaseClient();
      if (supabase && currentCustomerId && isUuid(currentCustomerId) && isUuid(productId)) {
        void supabase
          .from("cart_items")
          .upsert(
            {
              user_id: currentCustomerId,
              product_id: productId,
              variant: chosenVariant,
              quantity: nextQty,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,product_id,variant" }
          );
      }

      showToast(`${product.name} added to your bag.`);
      if (openDrawer) setCartOpen(true);
    },
    [products, showToast, updateActiveCart, currentCustomerId, openLoginPrompt]
  );

  const removeFromCart = useCallback(
    (productId: string, variant: string) => {
      updateActiveCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variant === variant))
      );
      const supabase = getSupabaseClient();
      if (supabase && currentCustomerId && isUuid(currentCustomerId) && isUuid(productId)) {
        void supabase
          .from("cart_items")
          .delete()
          .eq("user_id", currentCustomerId)
          .eq("product_id", productId)
          .eq("variant", variant);
      }
      showToast("Item removed from bag.", "info");
    },
    [showToast, updateActiveCart, currentCustomerId]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variant: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (quantity <= 0) {
        removeFromCart(productId, variant);
        return;
      }
      const maxStock = product ? Math.max(1, product.stock) : 10;
      const clampedQty = Math.min(maxStock, quantity);
      updateActiveCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.variant === variant
            ? { ...i, quantity: clampedQty }
            : i
        )
      );
      const supabase = getSupabaseClient();
      if (supabase && currentCustomerId && isUuid(currentCustomerId) && isUuid(productId)) {
        void supabase
          .from("cart_items")
          .upsert(
            {
              user_id: currentCustomerId,
              product_id: productId,
              variant,
              quantity: clampedQty,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,product_id,variant" }
          );
      }
    },
    [products, removeFromCart, updateActiveCart, currentCustomerId]
  );

  const clearCart = useCallback(() => {
    updateActiveCart(() => []);
    const supabase = getSupabaseClient();
    if (supabase && currentCustomerId && isUuid(currentCustomerId)) {
      void supabase.from("cart_items").delete().eq("user_id", currentCustomerId);
    }
  }, [updateActiveCart, currentCustomerId]);

  // Wishlist actions
  const toggleWishlist = useCallback(
    (productId: string) => {
      if (!currentCustomerId) {
        openLoginPrompt("Please sign in to save pieces to your wishlist.");
        return;
      }
      const product = products.find((p) => p.id === productId);
      const alreadySaved = wishlist.includes(productId);
      updateActiveWishlist((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        return [...prev, productId];
      });
      if (product) {
        showToast(
          alreadySaved
            ? `${product.name} removed from wishlist.`
            : `${product.name} saved to wishlist.`,
          alreadySaved ? "info" : "success"
        );
      }
      const supabase = getSupabaseClient();
      if (supabase && currentCustomerId && isUuid(currentCustomerId) && isUuid(productId)) {
        if (alreadySaved) {
          void supabase
            .from("wishlist_items")
            .delete()
            .eq("user_id", currentCustomerId)
            .eq("product_id", productId);
        } else {
          void supabase
            .from("wishlist_items")
            .upsert(
              { user_id: currentCustomerId, product_id: productId },
              { onConflict: "user_id,product_id" }
            );
        }
      }
    },
    [products, wishlist, showToast, updateActiveWishlist, currentCustomerId, openLoginPrompt]
  );

  const isInWishlist = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const moveWishlistToCart = useCallback(
    (productId: string) => {
      addToCart(productId, undefined, 1, true);
      updateActiveWishlist((prev) => prev.filter((id) => id !== productId));
      const supabase = getSupabaseClient();
      if (supabase && currentCustomerId && isUuid(currentCustomerId) && isUuid(productId)) {
        void supabase
          .from("wishlist_items")
          .delete()
          .eq("user_id", currentCustomerId)
          .eq("product_id", productId);
      }
    },
    [addToCart, updateActiveWishlist, currentCustomerId]
  );

  // Place order (awaits Supabase insert when configured so order exists before email triggers)
  const placeDemoOrder = useCallback(
    async (
      customerInfo: OrderCustomerInfo,
      paymentMethod: PaymentMethod,
      notes?: string,
      payment?: {
        razorpayOrderId?: string;
        razorpayPaymentId?: string;
        paymentStatus?: "pending" | "paid";
      }
    ): Promise<{ ok: boolean; order?: Order; persisted?: boolean; error?: string }> => {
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

      let persisted = false;
      const supabase = getSupabaseClient();
      if (supabase && currentCustomerId && isUuid(currentCustomerId)) {
        const insertPayload: Record<string, unknown> = {
          id: order.id,
          user_id: currentCustomerId,
          customer_name: customerInfo.fullName,
          customer_email: customerInfo.email,
          customer_phone: customerInfo.phone,
          address_line1: customerInfo.addressLine1,
          street: customerInfo.street,
          city: customerInfo.city,
          state: customerInfo.state,
          pin_code: customerInfo.pinCode,
          subtotal,
          delivery_charge: deliveryCharge,
          total,
          payment_method: paymentMethod,
          payment_status: payment?.paymentStatus || "pending",
          status: "Confirmed",
          notes: notes || "",
        };
        if (payment?.razorpayOrderId) {
          insertPayload.razorpay_order_id = payment.razorpayOrderId;
        }
        if (payment?.razorpayPaymentId) {
          insertPayload.razorpay_payment_id = payment.razorpayPaymentId;
        }

        const { error: orderErr } = await supabase.from("orders").insert(insertPayload);
        if (orderErr) {
          showToast(`Unable to save order: ${orderErr.message}`, "error");
          return { ok: false, error: `Unable to save order: ${orderErr.message}` };
        }

        const { error: itemsErr } = await supabase.from("order_items").insert(
          orderItems.map((oi) => ({
            order_id: order.id,
            product_id: isUuid(oi.productId) ? oi.productId : null,
            name: oi.name,
            image_url: oi.image,
            variant: oi.variant,
            price: oi.price,
            quantity: oi.quantity,
          }))
        );
        if (itemsErr) {
          showToast(`Order saved, but items failed to sync: ${itemsErr.message}`, "error");
        }
        await supabase.from("cart_items").delete().eq("user_id", currentCustomerId);
        persisted = true;
      }

      // Update local inventory & order state only after DB insert succeeds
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
      return { ok: true, order, persisted };
    },
    [cart, products, currentCustomerId, showToast, updateActiveCart]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const existingOrder = orders.find((o) => o.id === orderId);
      if (existingOrder && existingOrder.status === status) {
        return;
      }

      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase
          .from("orders")
          .update({ status, updated_at: new Date().toISOString() })
          .eq("id", orderId)
          .then(({ error }) => {
            if (error) {
              showToast(`Database sync failed: ${error.message}`, "error");
            }
          });
      }

      const shouldNotifyCustomer =
        status === "Confirmed" ||
        status === "Shipped" ||
        status === "Delivered" ||
        status === "Cancelled";

      if (shouldNotifyCustomer) {
        void (async () => {
          try {
            const headers: Record<string, string> = {
              "Content-Type": "application/json",
            };
            if (supabase) {
              const { data: sessionData } = await supabase.auth.getSession();
              const token = sessionData.session?.access_token;
              if (token) {
                headers.Authorization = `Bearer ${token}`;
              }
            }
            const res = await fetch("/api/emails/send", {
              method: "POST",
              headers,
              body: JSON.stringify({ type: "order_status", orderId, status }),
            });
            const payload = (await res.json().catch(() => null)) as {
              ok?: boolean;
              error?: string;
              warning?: string;
              duplicate?: boolean;
            } | null;
            if (!res.ok || !payload?.ok) {
              showToast(
                `Status updated, but email failed: ${payload?.error || `HTTP ${res.status}`}`,
                "error"
              );
            } else if (payload?.warning) {
              showToast(payload.warning, "info");
            }
          } catch {
            showToast("Status updated, but email notification could not be sent.", "error");
          }
        })();
      }
      showToast(`Order ${orderId} updated to ${status}.`);
    },
    [orders, showToast]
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
    setOrders([]);
    setCartOpen(false);
    showToast("Signed out of your account.", "info");
  }, [showToast]);

  const addCustomerAddress = useCallback(
    (address: Omit<Address, "id">) => {
      if (!currentCustomerId) return;
      const tempId = `addr-${Date.now()}`;
      const newAddress: Address = { ...address, id: tempId };
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === currentCustomerId ? { ...c, addresses: [newAddress, ...c.addresses] } : c
        )
      );
      const supabase = getSupabaseClient();
      if (supabase && isUuid(currentCustomerId)) {
        void supabase
          .from("addresses")
          .insert({
            user_id: currentCustomerId,
            label: address.label,
            full_name: address.fullName,
            phone: address.phone,
            address_line1: address.addressLine1,
            street: address.street,
            city: address.city,
            state: address.state,
            pin_code: address.pinCode,
          })
          .select("id")
          .single()
          .then(({ data, error }) => {
            if (error) {
              showToast(`Could not save address to database: ${error.message}`, "error");
              return;
            }
            if (data?.id) {
              setCustomers((prev) =>
                prev.map((c) =>
                  c.id === currentCustomerId
                    ? {
                        ...c,
                        addresses: c.addresses.map((a) =>
                          a.id === tempId ? { ...a, id: String(data.id) } : a
                        ),
                      }
                    : c
                )
              );
            }
          });
      }
      showToast("Address saved.");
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
      const supabase = getSupabaseClient();
      if (supabase && isUuid(addressId)) {
        void supabase.from("addresses").delete().eq("id", addressId);
      }
      showToast("Address removed.", "info");
    },
    [currentCustomerId, showToast]
  );

  // Admin auth verified strictly via Supabase Auth + public.profiles.role = 'admin'
  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return { ok: false, error: "Supabase is not configured." };
      }

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError || !authData.user) {
        return { ok: false, error: authError?.message || "Invalid email or password." };
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (profileError || profile?.role !== "admin") {
        await supabase.auth.signOut();
        setIsAdminAuthenticated(false);
        return {
          ok: false,
          error: "Access denied: this account does not have administrator privileges.",
        };
      }

      setIsAdminAuthenticated(true);
      showToast("Signed in to Velora Aabarna Admin.");
      return { ok: true };
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    const supabase = getSupabaseClient();
    if (supabase) {
      void supabase.auth.signOut();
    }
    setIsAdminAuthenticated(false);
    showToast("Signed out of Admin Dashboard.", "info");
  }, [showToast]);

  // Admin product CRUD (synced directly to Supabase public.products)
  const addProduct = useCallback(
    (productData: Omit<Product, "id" | "slug" | "createdAt">) => {
      const tempId = `va-${Math.floor(100 + Math.random() * 900)}${Date.now().toString().slice(-2)}`;
      const slug = `${slugify(productData.name) || tempId}-${Date.now().toString().slice(-4)}`;
      const newProduct: Product = {
        ...productData,
        id: tempId,
        slug,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);

      const supabase = getSupabaseClient();
      if (supabase) {
        const cat = categories.find((c) => c.name === productData.category);
        const col = collections.find((c) => c.title === productData.collection);
        void supabase
          .from("products")
          .insert({
            name: productData.name,
            slug,
            category_id: cat && isUuid(cat.id) ? cat.id : null,
            collection_id: col && isUuid(col.id) ? col.id : null,
            price: productData.price,
            previous_price: productData.previousPrice ?? null,
            short_description: productData.shortDescription,
            description: productData.description,
            images: productData.images,
            variants: productData.variants,
            specs: productData.specs,
            care_instructions: productData.careInstructions,
            stock: productData.stock,
            is_bestseller: Boolean(productData.isBestseller),
            is_new_arrival: Boolean(productData.isNewArrival),
            published: Boolean(productData.published),
          })
          .select("*")
          .single()
          .then(({ data, error }) => {
            if (error) {
              showToast(`Supabase product insert error: ${error.message}`, "error");
              return;
            }
            if (data) {
              const catMap = new Map(categories.map((c) => [c.id, c.name]));
              const colMap = new Map(collections.map((c) => [c.id, c.title]));
              const real = mapDbProduct(data as Record<string, unknown>, catMap, colMap);
              setProducts((prev) => prev.map((p) => (p.id === tempId ? real : p)));
            }
          });
      }
      showToast(`Product "${newProduct.name}" added to catalogue.`);
    },
    [showToast, categories, collections]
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

      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if (updates.name !== undefined) {
          payload.name = updates.name;
          payload.slug = slugify(updates.name);
        }
        if (updates.category !== undefined) {
          const cat = categories.find((c) => c.name === updates.category);
          payload.category_id = cat && isUuid(cat.id) ? cat.id : null;
        }
        if (updates.collection !== undefined) {
          const col = collections.find((c) => c.title === updates.collection);
          payload.collection_id = col && isUuid(col.id) ? col.id : null;
        }
        if (updates.price !== undefined) payload.price = updates.price;
        if (updates.previousPrice !== undefined) payload.previous_price = updates.previousPrice ?? null;
        if (updates.shortDescription !== undefined) payload.short_description = updates.shortDescription;
        if (updates.description !== undefined) payload.description = updates.description;
        if (updates.images !== undefined) payload.images = updates.images;
        if (updates.variants !== undefined) payload.variants = updates.variants;
        if (updates.specs !== undefined) payload.specs = updates.specs;
        if (updates.careInstructions !== undefined) payload.care_instructions = updates.careInstructions;
        if (updates.stock !== undefined) payload.stock = updates.stock;
        if (updates.isBestseller !== undefined) payload.is_bestseller = updates.isBestseller;
        if (updates.isNewArrival !== undefined) payload.is_new_arrival = updates.isNewArrival;
        if (updates.published !== undefined) payload.published = updates.published;

        void supabase
          .from("products")
          .update(payload)
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase product update error: ${error.message}`, "error");
          });
      }
      showToast("Product details updated.");
    },
    [showToast, categories, collections]
  );

  const pushTrashToSupabase = useCallback(
    (entry: TrashItem) => {
      const supabase = getSupabaseClient();
      if (!supabase || !isAdminAuthenticated) return;
      void supabase
        .from("trash_items")
        .insert({
          kind: entry.kind,
          name: entry.name,
          image_url: entry.image || "",
          data: entry.data,
          deleted_by: currentCustomerId && isUuid(currentCustomerId) ? currentCustomerId : null,
        })
        .select("id")
        .single()
        .then(({ data }) => {
          if (data?.id) {
            setTrash((prev) =>
              prev.map((t) => (t.id === entry.id ? { ...t, id: String(data.id) } : t))
            );
          }
        });
    },
    [isAdminAuthenticated, currentCustomerId]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      if (target) {
        const entry: TrashItem = {
          id: `trash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: "product",
          name: target.name,
          image: target.images[0],
          deletedAt: new Date().toISOString(),
          data: target,
        };
        setTrash((prev) => [entry, ...prev]);
        pushTrashToSupabase(entry);
      }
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
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        void supabase
          .from("products")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase delete error: ${error.message}`, "error");
          });
      }
      showToast("Moved product to Deleted Trash. You can restore it anytime.", "info");
    },
    [showToast, products]
  );

  const toggleProductPublished = useCallback(
    (id: string) => {
      const target = products.find((p) => p.id === id);
      const nextPublished = target ? !target.published : true;
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, published: nextPublished } : p))
      );
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        void supabase
          .from("products")
          .update({ published: nextPublished, updated_at: new Date().toISOString() })
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase visibility error: ${error.message}`, "error");
          });
      }
      showToast("Product visibility updated.", "info");
    },
    [showToast, products]
  );

  // Admin category CRUD (synced directly to Supabase public.categories)
  const addCategory = useCallback(
    (catData: Omit<Category, "id" | "slug">) => {
      const tempId = `cat-${Date.now()}`;
      const slug = slugify(catData.name);
      const newCategory: Category = { ...catData, id: tempId, slug };
      setCategories((prev) => [...prev, newCategory]);
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase
          .from("categories")
          .insert({
            name: catData.name,
            slug,
            description: catData.description,
            image_url: catData.image,
            sort_order: categories.length,
          })
          .select("*")
          .single()
          .then(({ data, error }) => {
            if (error) {
              showToast(`Supabase category insert error: ${error.message}`, "error");
              return;
            }
            if (data) {
              const real = mapDbCategory(data as Record<string, unknown>);
              setCategories((prev) => prev.map((c) => (c.id === tempId ? real : c)));
            }
          });
      }
      showToast(`Category "${newCategory.name}" added.`);
    },
    [showToast, categories.length]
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
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const payload: Record<string, unknown> = {};
        if (updates.name !== undefined) {
          payload.name = updates.name;
          payload.slug = slugify(updates.name);
        }
        if (updates.description !== undefined) payload.description = updates.description;
        if (updates.image !== undefined) payload.image_url = updates.image;
        void supabase
          .from("categories")
          .update(payload)
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase category update error: ${error.message}`, "error");
          });
      }
      showToast("Category updated.");
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const target = categories.find((c) => c.id === id);
      if (target) {
        setTrash((prev) => [
          {
            id: `trash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: "category",
            name: target.name,
            image: target.image,
            deletedAt: new Date().toISOString(),
            data: target,
          },
          ...prev,
        ]);
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        void supabase
          .from("categories")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase category delete error: ${error.message}`, "error");
          });
      }
      showToast("Moved category to Deleted Trash.", "info");
    },
    [showToast, categories]
  );

  // Admin collection CRUD (synced directly to Supabase public.collections)
  const addCollection = useCallback(
    (colData: Omit<CollectionItem, "id" | "href">) => {
      const tempId = `col-${Date.now()}`;
      const slug = slugify(colData.title);
      const newCol: CollectionItem = {
        ...colData,
        id: tempId,
        href: `/shop?collection=${encodeURIComponent(colData.title.trim())}`,
      };
      setCollections((prev) => [...prev, newCol]);
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase
          .from("collections")
          .insert({
            title: colData.title,
            slug,
            subtitle: colData.subtitle,
            image_url: colData.image,
            sort_order: collections.length,
          })
          .select("*")
          .single()
          .then(({ data, error }) => {
            if (error) {
              showToast(`Supabase collection insert error: ${error.message}`, "error");
              return;
            }
            if (data) {
              const real = mapDbCollection(data as Record<string, unknown>);
              setCollections((prev) => prev.map((c) => (c.id === tempId ? real : c)));
            }
          });
      }
      showToast(`Collection "${newCol.title}" added.`);
    },
    [showToast, collections.length]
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
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const payload: Record<string, unknown> = {};
        if (updates.title !== undefined) {
          payload.title = updates.title;
          payload.slug = slugify(updates.title);
        }
        if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle;
        if (updates.image !== undefined) payload.image_url = updates.image;
        void supabase
          .from("collections")
          .update(payload)
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase collection update error: ${error.message}`, "error");
          });
      }
      showToast("Collection updated.");
    },
    [showToast]
  );

  const deleteCollection = useCallback(
    (id: string) => {
      const target = collections.find((c) => c.id === id);
      if (target) {
        setTrash((prev) => [
          {
            id: `trash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: "collection",
            name: target.title,
            image: target.image,
            deletedAt: new Date().toISOString(),
            data: target,
          },
          ...prev,
        ]);
      }
      setCollections((prev) => prev.filter((c) => c.id !== id));
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        void supabase
          .from("collections")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase collection delete error: ${error.message}`, "error");
          });
      }
      showToast("Moved collection to Deleted Trash.", "info");
    },
    [showToast, collections]
  );

  // Admin hero slide CRUD (synced directly to Supabase public.hero_slides)
  const addHeroSlide = useCallback(
    (slide: Omit<HeroSlide, "id">) => {
      const tempId = `hero-${Date.now()}`;
      const created: HeroSlide = { ...slide, id: tempId };
      setHeroSlides((prev) => [...prev, created]);
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase
          .from("hero_slides")
          .insert({
            desktop_image_url: slide.desktopSrc,
            mobile_image_url: slide.mobileSrc || slide.desktopSrc,
            alt_text: slide.alt,
            sort_order: heroSlides.length,
            active: true,
          })
          .select("*")
          .single()
          .then(({ data, error }) => {
            if (error) {
              showToast(`Supabase hero slide insert error: ${error.message}`, "error");
              return;
            }
            if (data) {
              const real = mapDbHeroSlide(data as Record<string, unknown>);
              setHeroSlides((prev) => prev.map((s) => (s.id === tempId ? real : s)));
            }
          });
      }
      showToast("Hero slide added.");
    },
    [showToast, heroSlides.length]
  );

  const deleteHeroSlide = useCallback(
    (id: string) => {
      const target = heroSlides.find((s) => s.id === id);
      if (target) {
        setTrash((prev) => [
          {
            id: `trash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: "hero",
            name: target.alt || "Hero Slide",
            image: target.desktopSrc,
            deletedAt: new Date().toISOString(),
            data: target,
          },
          ...prev,
        ]);
      }
      setHeroSlides((prev) => prev.filter((s) => s.id !== id));
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        void supabase
          .from("hero_slides")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) showToast(`Supabase hero delete error: ${error.message}`, "error");
          });
      }
      showToast("Moved hero slide to Deleted Trash.", "info");
    },
    [showToast, heroSlides]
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

      const supabase = getSupabaseClient();
      if (supabase) {
        copy.forEach((slide, orderIdx) => {
          if (isUuid(slide.id)) {
            void supabase
              .from("hero_slides")
              .update({ sort_order: orderIdx })
              .eq("id", slide.id);
          }
        });
      }
      return copy;
    });
  }, []);

  const restoreFromTrash = useCallback(
    (trashId: string) => {
      const entry = trash.find((t) => t.id === trashId);
      if (!entry) return;
      if (entry.kind === "product") {
        const prod = entry.data as Product;
        const { id: _oldId, slug: _oldSlug, createdAt: _oldDate, ...rest } = prod;
        void _oldId;
        void _oldSlug;
        void _oldDate;
        addProduct(rest);
      } else if (entry.kind === "category") {
        const cat = entry.data as Category;
        addCategory({ name: cat.name, description: cat.description, image: cat.image });
      } else if (entry.kind === "collection") {
        const col = entry.data as CollectionItem;
        addCollection({ title: col.title, subtitle: col.subtitle, image: col.image });
      } else if (entry.kind === "hero") {
        const slide = entry.data as HeroSlide;
        addHeroSlide({
          desktopSrc: slide.desktopSrc,
          mobileSrc: slide.mobileSrc,
          alt: slide.alt,
        });
      }
      setTrash((prev) => prev.filter((t) => t.id !== trashId));
      const supabase = getSupabaseClient();
      if (supabase && isUuid(trashId)) {
        void supabase.from("trash_items").delete().eq("id", trashId);
      }
      showToast(`Restored "${entry.name}".`);
    },
    [trash, addProduct, addCategory, addCollection, addHeroSlide, showToast]
  );

  const permanentlyDeleteFromTrash = useCallback(
    (trashId: string) => {
      setTrash((prev) => prev.filter((t) => t.id !== trashId));
      const supabase = getSupabaseClient();
      if (supabase && isUuid(trashId)) {
        void supabase.from("trash_items").delete().eq("id", trashId);
      }
      showToast("Permanently deleted from Trash.", "info");
    },
    [showToast]
  );

  const emptyTrash = useCallback(() => {
    setTrash([]);
    const supabase = getSupabaseClient();
    if (supabase && isAdminAuthenticated) {
      void supabase.from("trash_items").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    }
    showToast("Trash emptied.", "info");
  }, [showToast, isAdminAuthenticated]);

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

      void (async () => {
        try {
          const res = await fetch("/api/emails/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "new_enquiry",
              name: data.name,
              email: data.email,
              phone: data.phone,
              message: data.message,
            }),
          });
          if (!res.ok) {
            const payload = (await res.json().catch(() => null)) as { error?: string } | null;
            console.warn("Enquiry email notification failed:", payload?.error || res.status);
          }
        } catch (err) {
          console.warn("Enquiry email request failed:", err);
        }
      })();

      showToast("Enquiry received. We will respond shortly.");
    },
    [showToast]
  );

  const deleteContactSubmission = useCallback(
    (id: string) => {
      setContactSubmissions((prev) => prev.filter((c) => c.id !== id));
      const supabase = getSupabaseClient();
      if (supabase) {
        void supabase
          .from("contact_enquiries")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) {
              showToast(`Could not delete from database: ${error.message}`, "error");
            }
          });
      }
      showToast("Enquiry removed.", "info");
    },
    [showToast]
  );

  // Subscribe to realtime contact enquiries & orders when admin is authenticated
  useEffect(() => {
    if (!isAdminAuthenticated) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel("velora-admin-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "contact_enquiries" },
        (payload) => {
          const e = payload.new as Record<string, unknown>;
          const incoming: ContactSubmission = {
            id: String(e.id),
            name: String(e.name || ""),
            email: String(e.email || ""),
            phone: String(e.phone || ""),
            message: String(e.message || ""),
            createdAt: String(e.created_at || new Date().toISOString()),
          };
          setContactSubmissions((prev) =>
            prev.some((x) => x.id === incoming.id) ? prev : [incoming, ...prev]
          );
          showToast(`New enquiry from ${incoming.name}!`, "info");
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isAdminAuthenticated, showToast]);

  const refreshAdminData = useCallback(async () => {
    if (!isAdminAuthenticated || !currentCustomerId) return;
    const privateData = await loadPrivateDataFromSupabase(currentCustomerId, true);
    if (!privateData) return;
    if (privateData.orders) setOrders(privateData.orders);
    if (privateData.enquiries) setContactSubmissions(privateData.enquiries);
    if (privateData.customers) {
      setCustomers(privateData.customers);
    }
  }, [isAdminAuthenticated, currentCustomerId]);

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
    loginPromptReason,
    trash,
    setCartOpen,
    setQuickViewProduct,
    navigateToProduct,
    openLoginPrompt,
    closeLoginPrompt,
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
    restoreFromTrash,
    permanentlyDeleteFromTrash,
    emptyTrash,
    submitContactForm,
    deleteContactSubmission,
    refreshAdminData,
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
