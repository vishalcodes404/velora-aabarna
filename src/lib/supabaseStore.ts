import { getSupabaseClient } from "@/lib/supabaseClient";
import type {
  Address,
  CartItem,
  Category,
  CollectionItem,
  ContactSubmission,
  CustomerAccount,
  HeroSlide,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductSpec,
} from "@/types/store";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function mapDbCategory(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name || ""),
    slug: String(row.slug || ""),
    description: String(row.description || ""),
    image: String(row.image_url || "/images/prod-necklace-1.jpg"),
  };
}

export function mapDbCollection(row: Record<string, unknown>): CollectionItem {
  const title = String(row.title || "");
  return {
    id: String(row.id),
    title,
    subtitle: String(row.subtitle || ""),
    image: String(row.image_url || "/images/collection-bridal.jpg"),
    href: `/shop?collection=${encodeURIComponent(title)}`,
  };
}

export function mapDbHeroSlide(row: Record<string, unknown>): HeroSlide {
  const desktop = String(row.desktop_image_url || "/images/hero-campaign.jpg");
  return {
    id: String(row.id),
    desktopSrc: desktop,
    mobileSrc: String(row.mobile_image_url || desktop),
    alt: String(row.alt_text || "Velora Aabarna featured jewellery"),
  };
}

export function mapDbProduct(
  row: Record<string, unknown>,
  catNameById: Map<string, string>,
  colTitleById: Map<string, string>
): Product {
  const categoryName =
    (row.category_id && catNameById.get(String(row.category_id))) || "Necklace Sets";
  const collectionTitle =
    (row.collection_id && colTitleById.get(String(row.collection_id))) || "The Bridal Edit";

  const images = Array.isArray(row.images)
    ? row.images.map((i) => String(i)).filter(Boolean)
    : [];
  const variants = Array.isArray(row.variants)
    ? row.variants.map((v) => String(v)).filter(Boolean)
    : ["Standard"];
  const specs = Array.isArray(row.specs)
    ? (row.specs as ProductSpec[]).filter((s) => s && typeof s.label === "string")
    : [];
  const careInstructions = Array.isArray(row.care_instructions)
    ? row.care_instructions.map((c) => String(c))
    : [];

  return {
    id: String(row.id),
    name: String(row.name || ""),
    slug: String(row.slug || row.id || ""),
    category: String(categoryName),
    collection: collectionTitle as Product["collection"],
    price: Number(row.price || 0),
    previousPrice:
      row.previous_price !== null && row.previous_price !== undefined
        ? Number(row.previous_price)
        : undefined,
    shortDescription: String(row.short_description || ""),
    description: String(row.description || ""),
    images: images.length > 0 ? images : ["/images/prod-necklace-1.jpg"],
    stock: Number(row.stock || 0),
    variants: variants.length > 0 ? variants : ["Standard"],
    isBestseller: Boolean(row.is_bestseller),
    isNewArrival: Boolean(row.is_new_arrival),
    published: Boolean(row.published),
    specs,
    careInstructions,
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export function mapDbOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    customerId: row.user_id ? String(row.user_id) : undefined,
    customer: {
      fullName: String(row.customer_name || ""),
      email: String(row.customer_email || ""),
      phone: String(row.customer_phone || ""),
      addressLine1: String(row.address_line1 || ""),
      street: String(row.street || ""),
      city: String(row.city || ""),
      state: String(row.state || ""),
      pinCode: String(row.pin_code || ""),
    },
    items: Array.isArray(row.order_items)
      ? row.order_items.map((oi: Record<string, unknown>) => ({
          productId: String(oi.product_id || ""),
          name: String(oi.name || ""),
          image: String(oi.image_url || "/images/prod-necklace-1.jpg"),
          variant: String(oi.variant || "Standard"),
          price: Number(oi.price || 0),
          quantity: Number(oi.quantity || 1),
        }))
      : [],
    subtotal: Number(row.subtotal || 0),
    deliveryCharge: Number(row.delivery_charge || 0),
    total: Number(row.total || 0),
    paymentMethod: String(row.payment_method || "UPI") as PaymentMethod,
    status: String(row.status || "Pending") as OrderStatus,
    createdAt: String(row.created_at || new Date().toISOString()),
    notes: row.notes ? String(row.notes) : undefined,
  };
}

export async function loadCatalogueFromSupabase() {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [catRes, colRes, heroRes, prodRes] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("collections").select("*").order("sort_order", { ascending: true }),
    supabase.from("hero_slides").select("*").order("sort_order", { ascending: true }),
    supabase.from("products").select("*").order("created_at", { ascending: false }),
  ]);

  const categories = catRes.data ? catRes.data.map(mapDbCategory) : null;
  const collections = colRes.data ? colRes.data.map(mapDbCollection) : null;
  const heroSlides = heroRes.data ? heroRes.data.map(mapDbHeroSlide) : null;

  const catNameById = new Map<string, string>();
  (categories || []).forEach((c) => catNameById.set(c.id, c.name));
  const colTitleById = new Map<string, string>();
  (collections || []).forEach((c) => colTitleById.set(c.id, c.title));

  const products = prodRes.data
    ? prodRes.data.map((r) => mapDbProduct(r as Record<string, unknown>, catNameById, colTitleById))
    : null;

  return {
    categories,
    collections,
    heroSlides,
    products,
    errors: [catRes.error, colRes.error, heroRes.error, prodRes.error].filter(Boolean),
  };
}

export async function loadPrivateDataFromSupabase(userId: string, isAdmin: boolean) {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [addrRes, cartRes, wishRes, orderRes, enqRes, profRes] = await Promise.all([
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase.from("cart_items").select("*").eq("user_id", userId),
    supabase.from("wishlist_items").select("*").eq("user_id", userId),
    supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }),
    isAdmin
      ? supabase.from("contact_enquiries").select("*").order("created_at", { ascending: false })
      : Promise.resolve({ data: null, error: null }),
    isAdmin
      ? supabase.from("profiles").select("*").order("created_at", { ascending: false })
      : Promise.resolve({ data: null, error: null }),
  ]);

  const addresses: Address[] | null = addrRes.data
    ? addrRes.data.map((r: Record<string, unknown>) => ({
        id: String(r.id),
        label: String(r.label || "Home"),
        fullName: String(r.full_name || ""),
        phone: String(r.phone || ""),
        addressLine1: String(r.address_line1 || ""),
        street: String(r.street || ""),
        city: String(r.city || ""),
        state: String(r.state || ""),
        pinCode: String(r.pin_code || ""),
      }))
    : null;

  const cartItems: CartItem[] | null = cartRes.data
    ? cartRes.data.map((r: Record<string, unknown>) => ({
        productId: String(r.product_id),
        variant: String(r.variant || "Standard"),
        quantity: Number(r.quantity || 1),
      }))
    : null;

  const wishlistIds: string[] | null = wishRes.data
    ? wishRes.data.map((r: Record<string, unknown>) => String(r.product_id))
    : null;

  const orders: Order[] | null = orderRes.data
    ? orderRes.data.map((r) => mapDbOrder(r as Record<string, unknown>))
    : null;

  const enquiries: ContactSubmission[] | null = enqRes.data
    ? enqRes.data.map((e: Record<string, unknown>) => ({
        id: String(e.id),
        name: String(e.name || ""),
        email: String(e.email || ""),
        phone: String(e.phone || ""),
        message: String(e.message || ""),
        createdAt: String(e.created_at || new Date().toISOString()),
      }))
    : null;

  const customers: CustomerAccount[] | null = profRes.data
    ? profRes.data.map((p: Record<string, unknown>) => ({
        id: String(p.id),
        fullName: String(p.full_name || ""),
        email: String(p.email || ""),
        phone: String(p.phone || ""),
        password: "",
        joinedAt: String(p.created_at || new Date().toISOString()),
        addresses: [],
      }))
    : null;

  return { addresses, cartItems, wishlistIds, orders, enquiries, customers };
}
