"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatDate, formatINR } from "@/lib/format";
import { uploadMediaToSupabase } from "@/lib/supabaseStorage";
import type { OrderStatus, Product } from "@/types/store";

type AdminTab =
  | "overview"
  | "products"
  | "orders"
  | "categories"
  | "collections"
  | "hero"
  | "enquiries"
  | "customers"
  | "trash";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const GALLERY_IMAGE_OPTIONS = [
  { label: "Emerald Choker", value: "/images/prod-necklace-1.jpg" },
  { label: "Kundan Layered Set", value: "/images/prod-necklace-2.jpg" },
  { label: "Peacock Jhumkas", value: "/images/prod-jhumka-1.jpg" },
  { label: "Temple Jhumkas", value: "/images/prod-jhumka-2.jpg" },
  { label: "Chandbali Earrings", value: "/images/prod-earring-1.jpg" },
  { label: "Temple Bangles", value: "/images/prod-bangles-1.jpg" },
  { label: "Mugappu Chain", value: "/images/prod-chain-1.jpg" },
  { label: "Peacock Ring", value: "/images/prod-ring-1.jpg" },
  { label: "Bridal Suite", value: "/images/collection-bridal.jpg" },
  { label: "Temple Haram", value: "/images/collection-temple.jpg" },
  { label: "Everyday Edit", value: "/images/collection-everyday.jpg" },
];

export default function AdminPage() {
  const {
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    products,
    categories,
    collections,
    heroSlides,
    contactSubmissions,
    orders,
    customers,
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
    deleteContactSubmission,
    trash,
    restoreFromTrash,
    permanentlyDeleteFromTrash,
    emptyTrash,
    updateOrderStatus,
    refreshAdminData,
    showToast,
  } = useStore();

  // Admin Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard UI State
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"All" | OrderStatus>("All");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);

  // Product Form Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState("Necklace Sets");
  const [pCollection, setPCollection] = useState<Product["collection"]>("The Bridal Edit");
  const [pPrice, setPPrice] = useState("4500");
  const [pPrevPrice, setPPrevPrice] = useState("");
  const [pStock, setPStock] = useState("10");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImages, setPImages] = useState<string[]>([]);
  const [pVariants, setPVariants] = useState("Antique Gold Tone");
  const [pPublished, setPPublished] = useState(true);

  // Category Form State
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatImg, setNewCatImg] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Collection Form State
  const [newColTitle, setNewColTitle] = useState("");
  const [newColSubtitle, setNewColSubtitle] = useState("");
  const [newColImg, setNewColImg] = useState("");
  const [editingColId, setEditingColId] = useState<string | null>(null);

  // Hero Slide Form State
  const [newHeroImg, setNewHeroImg] = useState("");
  const [newHeroAlt, setNewHeroAlt] = useState("");

  const readFileAsDataUrl = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (url: string) => void,
    folder: "products" | "categories" | "collections" | "hero" = "categories"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await uploadMediaToSupabase(file, folder);
    if (result.usedStorage && result.url) {
      onLoad(result.url);
      showToast("Image uploaded to Supabase Storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onLoad(reader.result);
    };
    reader.readAsDataURL(file);
    if (result.error) {
      showToast(`Storage fallback used: ${result.error}`, "info");
    }
  };

  const demoRevenue = useMemo(
    () => orders.filter((o) => o.status !== "Cancelled").reduce((sum, o) => sum + o.total, 0),
    [orders]
  );
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "Pending" || o.status === "Confirmed").length,
    [orders]
  );
  const lowStockProducts = useMemo(() => products.filter((p) => p.stock <= 5), [products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== "All" && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      const hay = [
        o.id,
        o.customer.fullName,
        o.customer.email,
        o.customer.phone,
        o.customer.city,
        o.customer.pinCode,
        ...o.items.map((i) => i.name),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  // Category chart bars (revenue / inventory count per category)
  const categoryStats = useMemo(() => {
    return categories.map((cat) => ({
      name: cat.name,
      count: products.filter((p) => p.category === cat.name).length,
      stock: products
        .filter((p) => p.category === cat.name)
        .reduce((sum, p) => sum + p.stock, 0),
    }));
  }, [categories, products]);
  const maxStock = Math.max(1, ...categoryStats.map((c) => c.stock));

  const openAddProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPCategory(categories[0]?.name || "Necklace Sets");
    setPCollection("The Bridal Edit");
    setPPrice("4500");
    setPPrevPrice("");
    setPStock("10");
    setPShortDesc("");
    setPDesc("");
    setPImages([]);
    setPVariants("Antique Gold Tone");
    setPPublished(true);
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPCollection(prod.collection);
    setPPrice(String(prod.price));
    setPPrevPrice(prod.previousPrice ? String(prod.previousPrice) : "");
    setPStock(String(prod.stock));
    setPShortDesc(prod.shortDescription);
    setPDesc(prod.description);
    setPImages(prod.images.filter(Boolean));
    setPVariants(prod.variants.join(", "));
    setPPublished(prod.published);
    setProductModalOpen(true);
  };

  const handleProductPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    slotIndex: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await uploadMediaToSupabase(file, "products");
    const applyUrl = (url: string) => {
      setPImages((prev) => {
        const next = [...prev];
        next[slotIndex] = url;
        return next.filter(Boolean);
      });
    };
    if (result.usedStorage && result.url) {
      applyUrl(result.url);
      showToast(`Photo ${slotIndex + 1} uploaded.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") applyUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeProductPhoto = (slotIndex: number) => {
    setPImages((prev) => prev.filter((_, idx) => idx !== slotIndex));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanImages = pImages.filter(Boolean);
    if (cleanImages.length === 0) {
      showToast("Please upload at least Photo 1 for the product.", "error");
      return;
    }
    const price = Number(pPrice) || 0;
    const previousPrice = pPrevPrice ? Number(pPrevPrice) : undefined;
    const stock = Math.max(0, Number(pStock) || 0);
    const variants = pVariants
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: pName.trim(),
        category: pCategory,
        collection: pCollection,
        price,
        previousPrice,
        stock,
        shortDescription: pShortDesc.trim() || pName.trim(),
        description: pDesc.trim() || pShortDesc.trim() || pName.trim(),
        images: cleanImages,
        variants: variants.length > 0 ? variants : ["Standard"],
        published: pPublished,
      });
    } else {
      addProduct({
        name: pName.trim(),
        category: pCategory,
        collection: pCollection,
        price,
        previousPrice,
        stock,
        shortDescription: pShortDesc.trim() || pName.trim(),
        description: pDesc.trim() || pShortDesc.trim() || pName.trim(),
        images: cleanImages,
        variants: variants.length > 0 ? variants : ["Standard"],
        published: pPublished,
        isNewArrival: true,
        specs: [{ label: "Collection", value: pCollection }],
        careInstructions: ["Store in a dry pouch away from moisture."],
      });
    }
    setProductModalOpen(false);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    if (!newCatImg) {
      showToast("Please upload a category image.", "error");
      return;
    }
    if (editingCatId) {
      updateCategory(editingCatId, {
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        image: newCatImg,
      });
      setEditingCatId(null);
    } else {
      addCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        image: newCatImg,
      });
    }
    setNewCatName("");
    setNewCatDesc("");
    setNewCatImg("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await loginAdmin(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error || "Invalid admin email or password.");
      }
    } finally {
      setLoginLoading(false);
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#073D35] p-4">
        <div className="w-full max-w-md border border-[#C5A15B]/45 bg-[#F8F5EE] p-8 shadow-2xl sm:p-10">
          <div className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 overflow-hidden rounded-full border border-[#C5A15B]/60 bg-[#073D35]">
              <img src="/images/velora-logo.jpg" alt="Velora Aabarna" className="h-full w-full object-cover" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#9E7E3E]">
              Restricted Access
            </p>
            <h1 className="mt-1 font-serif text-3xl text-[#073D35]">Admin Console</h1>
            <p className="mt-2 text-xs text-[#81786B]">
              Sign in with your administrator credentials to manage Velora Aabarna.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                Admin Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className="w-full border border-[#DFD6C5] bg-white px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                Password
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                className="w-full border border-[#DFD6C5] bg-white px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
              />
            </div>
            {loginError && <p className="text-xs text-red-700">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-[#073D35] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] hover:bg-[#102A25] disabled:opacity-60"
            >
              {loginLoading ? "Verifying..." : "Sign In"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex w-full items-center justify-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#81786B] hover:text-[#073D35]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8F5EE] text-[#24231F]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Emerald Green Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#073D35] text-[#EEE7D8] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#C5A15B]/25 px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/images/velora-logo.jpg"
              alt="Velora Aabarna"
              className="h-10 w-10 rounded-full border border-[#C5A15B]/60 object-cover"
            />
            <div>
              <p className="font-serif text-base tracking-[0.14em] text-[#F8F5EE]">VELORA</p>
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#DCC082]">Admin Console</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-white/70 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {[
            { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
            { id: "products" as const, label: "Products", icon: Package },
            { id: "orders" as const, label: "Orders", icon: ShoppingBag },
            { id: "categories" as const, label: "Categories", icon: FolderTree },
            { id: "collections" as const, label: "Collections", icon: Layers },
            { id: "hero" as const, label: "Hero Slides", icon: ImageIcon },
            { id: "enquiries" as const, label: `Enquiries (${contactSubmissions.length})`, icon: MessageSquare },
            { id: "customers" as const, label: "Customers", icon: Users },
            { id: "trash" as const, label: `Deleted (${trash.length})`, icon: Trash2 },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setSidebarOpen(false);
                if (id === "enquiries" || id === "orders" || id === "customers") {
                  void refreshAdminData();
                }
              }}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.16em] transition ${
                activeTab === id
                  ? "bg-[#C5A15B] text-[#102A25]"
                  : "text-[#EEE7D8]/85 hover:bg-[#102A25] hover:text-[#DCC082]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-[#C5A15B]/25 p-4">
          <Link
            href="/"
            className="flex w-full items-center gap-2.5 border border-[#C5A15B]/35 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#DCC082] hover:bg-[#102A25]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Store</span>
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-red-200 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Ivory Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#DFD6C5] bg-white/80 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="p-1.5 text-[#073D35] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-2xl capitalize text-[#073D35]">{activeTab}</h1>
          </div>
          <span className="border border-[#C5A15B]/50 bg-[#EEE7D8] px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#073D35]">
            Live Store Admin
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {[
                  { label: "Total Products", value: products.length },
                  { label: "Total Orders", value: orders.length },
                  { label: "Revenue", value: formatINR(demoRevenue) },
                  { label: "Pending Orders", value: pendingOrders },
                  { label: "Low Stock (≤5)", value: lowStockProducts.length },
                ].map((kpi) => (
                  <div key={kpi.label} className="border border-[#DFD6C5] bg-white p-5">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-serif text-3xl text-[#073D35]">{kpi.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Stock by Category Bar Chart */}
                <div className="border border-[#DFD6C5] bg-white p-6">
                  <h2 className="mb-5 font-serif text-xl text-[#073D35]">
                    Stock by Category
                  </h2>
                  <div className="space-y-3">
                    {categoryStats.map((c) => (
                      <div key={c.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#24231F]">{c.name}</span>
                          <span className="text-[#81786B]">
                            {c.stock} units ({c.count} items)
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-[#EEE7D8]">
                          <div
                            className="h-full bg-[#073D35] transition-all"
                            style={{ width: `${Math.round((c.stock / maxStock) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="border border-[#DFD6C5] bg-white p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="font-serif text-xl text-[#073D35]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-xs uppercase tracking-[0.14em] text-[#9E7E3E] hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-[#EEE7D8] text-sm">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="font-medium text-[#073D35]">{order.id}</p>
                          <p className="text-xs text-[#81786B]">{order.customer.fullName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-[#24231F]">{formatINR(order.total)}</p>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#9E7E3E]">
                            {order.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === "products" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81786B]" />
                  <input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full border border-[#DFD6C5] bg-white py-2 pl-9 pr-3 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="inline-flex items-center justify-center gap-2 bg-[#073D35] px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F8F5EE] hover:bg-[#102A25]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Product</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-[#DFD6C5] bg-white">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-[#DFD6C5] bg-[#EEE7D8]/70 text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEE7D8]">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F8F5EE]/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="h-12 w-10 object-cover"
                            />
                            <div>
                              <p className="font-medium text-[#24231F]">{p.name}</p>
                              <p className="text-xs text-[#81786B]">{p.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#81786B]">{p.category}</td>
                        <td className="px-4 py-3 font-medium text-[#073D35]">
                          {formatINR(p.price)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={p.stock <= 5 ? "font-medium text-amber-700" : ""}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleProductPublished(p.id)}
                            className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                              p.published
                                ? "bg-[#073D35]/10 text-[#073D35]"
                                : "bg-[#EEE7D8] text-[#81786B]"
                            }`}
                          >
                            {p.published ? "Published" : "Hidden"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              aria-label="Edit product"
                              className="border border-[#DFD6C5] p-1.5 text-[#073D35] hover:bg-[#EEE7D8]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProductId(p.id)}
                              aria-label="Delete product"
                              className="border border-[#DFD6C5] p-1.5 text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81786B]" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID, name, phone, email, city, PIN..."
                    className="w-full border border-[#DFD6C5] bg-white py-2 pl-9 pr-8 text-sm focus:border-[#073D35] focus:outline-none"
                  />
                  {orderSearch && (
                    <button
                      type="button"
                      onClick={() => setOrderSearch("")}
                      aria-label="Clear order search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#81786B] hover:text-[#24231F]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <span className="text-xs text-[#81786B]">
                  {filteredOrders.length} {filteredOrders.length === 1 ? "order" : "orders"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["All", ...ORDER_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderStatusFilter(status)}
                    className={`border px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] ${
                      orderStatusFilter === status
                        ? "border-[#073D35] bg-[#073D35] text-[#F8F5EE]"
                        : "border-[#DFD6C5] bg-white text-[#81786B]"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto border border-[#DFD6C5] bg-white">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-[#DFD6C5] bg-[#EEE7D8]/70 text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEE7D8]">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#F8F5EE]/60">
                        <td className="px-4 py-3 font-medium text-[#073D35]">{order.id}</td>
                        <td className="px-4 py-3">
                          <p>{order.customer.fullName}</p>
                          <p className="text-xs text-[#81786B]">{order.customer.city}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#81786B]">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-3 font-medium">{formatINR(order.total)}</td>
                        <td className="px-4 py-3">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="border border-[#DFD6C5] bg-[#F8F5EE] px-2.5 py-1.5 text-xs focus:border-[#073D35] focus:outline-none"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(order.id)}
                            className="text-xs uppercase tracking-[0.14em] text-[#073D35] underline"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {activeTab === "categories" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <form
                onSubmit={handleSaveCategory}
                className="h-fit space-y-4 border border-[#DFD6C5] bg-white p-6"
              >
                <h2 className="font-serif text-xl text-[#073D35]">
                  {editingCatId ? "Edit Category" : "Add Category"}
                </h2>
                <input
                  placeholder="Category Name *"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <textarea
                  placeholder="Short Description"
                  rows={3}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-3">
                  {newCatImg ? (
                    <img
                      src={newCatImg}
                      alt="Category preview"
                      className="h-14 w-12 shrink-0 border border-[#DFD6C5] object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-12 shrink-0 items-center justify-center border border-dashed border-[#DFD6C5] bg-[#F8F5EE] text-[10px] text-[#81786B]">
                      None
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer border border-[#073D35] px-3 py-2.5 text-center text-xs uppercase tracking-[0.14em] text-[#073D35] hover:bg-[#073D35] hover:text-white">
                    {newCatImg ? "Change Category Photo" : "Upload Category Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void readFileAsDataUrl(e, setNewCatImg, "categories")}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#073D35] py-2.5 text-xs uppercase tracking-[0.16em] text-[#F8F5EE]"
                  >
                    {editingCatId ? "Update" : "Add Category"}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setNewCatName("");
                        setNewCatDesc("");
                      }}
                      className="border border-[#DFD6C5] px-3 text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-start gap-4 border border-[#DFD6C5] bg-white p-4"
                  >
                    <img src={cat.image} alt={cat.name} className="h-20 w-16 object-cover" />
                    <div className="flex-1">
                      <h3 className="font-serif text-lg text-[#073D35]">{cat.name}</h3>
                      <p className="mt-1 text-xs text-[#81786B]">{cat.description}</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setNewCatName(cat.name);
                            setNewCatDesc(cat.description);
                            setNewCatImg(cat.image);
                          }}
                          className="text-[11px] uppercase tracking-[0.12em] text-[#073D35] underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          className="text-[11px] uppercase tracking-[0.12em] text-red-700 underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COLLECTIONS */}
          {activeTab === "collections" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newColTitle.trim()) return;
                  if (!newColImg) {
                    showToast("Please upload a collection cover image.", "error");
                    return;
                  }
                  if (editingColId) {
                    updateCollection(editingColId, {
                      title: newColTitle.trim(),
                      subtitle: newColSubtitle.trim(),
                      image: newColImg,
                    });
                    setEditingColId(null);
                  } else {
                    addCollection({
                      title: newColTitle.trim(),
                      subtitle: newColSubtitle.trim() || "Curated luxury jewellery edit.",
                      image: newColImg,
                    });
                  }
                  setNewColTitle("");
                  setNewColSubtitle("");
                  setNewColImg("");
                }}
                className="h-fit space-y-4 border border-[#DFD6C5] bg-white p-6"
              >
                <h2 className="font-serif text-xl text-[#073D35]">
                  {editingColId ? "Edit Collection" : "Add Collection"}
                </h2>
                <input
                  placeholder="Collection Title *"
                  value={newColTitle}
                  onChange={(e) => setNewColTitle(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <textarea
                  placeholder="Subtitle / Description"
                  rows={3}
                  value={newColSubtitle}
                  onChange={(e) => setNewColSubtitle(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-3">
                  {newColImg ? (
                    <img
                      src={newColImg}
                      alt="Collection cover preview"
                      className="h-14 w-12 shrink-0 border border-[#DFD6C5] object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-12 shrink-0 items-center justify-center border border-dashed border-[#DFD6C5] bg-[#F8F5EE] text-[10px] text-[#81786B]">
                      None
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer border border-[#073D35] px-3 py-2.5 text-center text-xs uppercase tracking-[0.14em] text-[#073D35] hover:bg-[#073D35] hover:text-white">
                    {newColImg ? "Change Cover Photo" : "Upload Cover Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void readFileAsDataUrl(e, setNewColImg, "collections")}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#073D35] py-2.5 text-xs uppercase tracking-[0.16em] text-[#F8F5EE]"
                  >
                    {editingColId ? "Update Collection" : "Add Collection"}
                  </button>
                  {editingColId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingColId(null);
                        setNewColTitle("");
                        setNewColSubtitle("");
                      }}
                      className="border border-[#DFD6C5] px-3 text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
                {collections.map((col) => (
                  <div
                    key={col.id}
                    className="flex items-start gap-4 border border-[#DFD6C5] bg-white p-4"
                  >
                    <img src={col.image} alt={col.title} className="h-24 w-20 object-cover" />
                    <div className="flex-1">
                      <h3 className="font-serif text-lg text-[#073D35]">{col.title}</h3>
                      <p className="mt-1 text-xs text-[#81786B]">{col.subtitle}</p>
                      <div className="mt-3 flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingColId(col.id);
                            setNewColTitle(col.title);
                            setNewColSubtitle(col.subtitle);
                            setNewColImg(col.image);
                          }}
                          className="text-[11px] uppercase tracking-[0.12em] text-[#073D35] underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCollection(col.id)}
                          className="text-[11px] uppercase tracking-[0.12em] text-red-700 underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HERO SLIDES */}
          {activeTab === "hero" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newHeroImg) {
                    showToast("Please upload a wide hero image first.", "error");
                    return;
                  }
                  addHeroSlide({
                    desktopSrc: newHeroImg,
                    mobileSrc: newHeroImg,
                    alt: newHeroAlt.trim() || "Velora Aabarna featured jewellery showcase",
                  });
                  setNewHeroAlt("");
                  setNewHeroImg("");
                }}
                className="h-fit space-y-4 border border-[#DFD6C5] bg-white p-6"
              >
                <h2 className="font-serif text-xl text-[#073D35]">Add Hero Slide</h2>
                <p className="text-xs text-[#81786B]">
                  Upload wide landscape hero campaign images (recommended 16:9 ratio).
                </p>
                <div className="flex items-center gap-3">
                  {newHeroImg ? (
                    <img
                      src={newHeroImg}
                      alt="Hero slide preview"
                      className="h-14 w-24 shrink-0 border border-[#DFD6C5] bg-[#04211c] object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-24 shrink-0 items-center justify-center border border-dashed border-[#DFD6C5] bg-[#F8F5EE] text-[10px] text-[#81786B]">
                      16:9
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer border border-[#073D35] px-3 py-2.5 text-center text-xs uppercase tracking-[0.14em] text-[#073D35] hover:bg-[#073D35] hover:text-white">
                    {newHeroImg ? "Change Hero Image" : "Upload Hero Image"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void readFileAsDataUrl(e, setNewHeroImg, "hero")}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  placeholder="Image Alt / Caption"
                  value={newHeroAlt}
                  onChange={(e) => setNewHeroAlt(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#073D35] py-2.5 text-xs uppercase tracking-[0.16em] text-[#F8F5EE]"
                >
                  Add to Hero Carousel
                </button>
              </form>

              <div className="space-y-3 lg:col-span-2">
                {heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="flex flex-wrap items-center gap-4 border border-[#DFD6C5] bg-white p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#073D35] text-xs font-medium text-[#F8F5EE]">
                      #{idx + 1}
                    </span>
                    <img
                      src={slide.desktopSrc}
                      alt={slide.alt}
                      className="h-16 w-24 shrink-0 border border-[#DFD6C5] bg-[#04211c] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#073D35]">
                        Slide {idx + 1}
                      </p>
                      <p className="truncate text-xs text-[#81786B]">{slide.alt}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveHeroSlide(slide.id, "up")}
                        aria-label="Move slide up"
                        className="border border-[#DFD6C5] p-2 text-[#073D35] hover:bg-[#EEE7D8] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === heroSlides.length - 1}
                        onClick={() => moveHeroSlide(slide.id, "down")}
                        aria-label="Move slide down"
                        className="border border-[#DFD6C5] p-2 text-[#073D35] hover:bg-[#EEE7D8] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={heroSlides.length <= 1}
                        onClick={() => deleteHeroSlide(slide.id)}
                        aria-label="Delete slide"
                        className="border border-[#DFD6C5] p-2 text-red-700 hover:bg-red-50 disabled:opacity-35"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT ENQUIRIES */}
          {activeTab === "enquiries" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border border-[#DFD6C5] bg-white px-5 py-3.5">
                <p className="text-xs text-[#81786B]">
                  Live customer enquiries from the Contact page (auto-updates in real time).
                </p>
                <button
                  type="button"
                  onClick={() => void refreshAdminData()}
                  className="inline-flex items-center gap-1.5 border border-[#073D35] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#073D35] hover:bg-[#073D35] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Refresh</span>
                </button>
              </div>
              {contactSubmissions.length === 0 ? (
                <div className="border border-[#DFD6C5] bg-white p-12 text-center text-sm text-[#81786B]">
                  No customer enquiries yet. Submissions from the Contact Us page will appear here.
                </div>
              ) : (
                contactSubmissions.map((entry) => (
                  <div
                    key={entry.id}
                    className="border border-[#DFD6C5] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEE7D8] pb-3">
                      <div>
                        <p className="font-serif text-xl text-[#073D35]">{entry.name}</p>
                        <p className="text-xs text-[#81786B]">
                          {entry.email} {entry.phone ? `• ${entry.phone}` : ""} &bull;{" "}
                          {formatDate(entry.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteContactSubmission(entry.id)}
                        aria-label="Delete enquiry"
                        className="border border-[#DFD6C5] p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#24231F]">
                      {entry.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* DELETED / TRASH */}
          {activeTab === "trash" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DFD6C5] bg-white p-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#073D35]">Deleted Items (Trash)</h2>
                  <p className="text-xs text-[#81786B]">
                    Restore accidentally deleted products, categories, collections, or hero slides — or remove them permanently.
                  </p>
                </div>
                {trash.length > 0 && (
                  <button
                    type="button"
                    onClick={emptyTrash}
                    className="border border-red-300 bg-red-50 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-red-700 hover:bg-red-700 hover:text-white"
                  >
                    Empty Trash
                  </button>
                )}
              </div>

              {trash.length === 0 ? (
                <div className="border border-[#DFD6C5] bg-white p-14 text-center text-sm text-[#81786B]">
                  Trash is empty. Deleted products, categories, collections, and hero slides will appear here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {trash.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 border border-[#DFD6C5] bg-white p-4"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-16 shrink-0 border border-[#DFD6C5] bg-[#EEE7D8] object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="inline-block bg-[#EEE7D8] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#073D35]">
                          {item.kind}
                        </span>
                        <h3 className="mt-1 truncate font-serif text-lg text-[#24231F]">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-[#81786B]">
                          Deleted {formatDate(item.deletedAt)}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => restoreFromTrash(item.id)}
                            className="inline-flex items-center gap-1.5 bg-[#073D35] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F8F5EE] hover:bg-[#102A25]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => permanentlyDeleteFromTrash(item.id)}
                            className="inline-flex items-center gap-1.5 border border-red-300 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-red-700 hover:bg-red-700 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete Forever</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === "customers" && (
            <div className="overflow-x-auto border border-[#DFD6C5] bg-white">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-[#DFD6C5] bg-[#EEE7D8]/70 text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Orders</th>
                    <th className="px-4 py-3">Total Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE7D8]">
                  {customers.map((c) => {
                    const custOrders = orders.filter(
                      (o) =>
                        o.customerId === c.id ||
                        o.customer.email.toLowerCase() === c.email.toLowerCase()
                    );
                    const total = custOrders.reduce((s, o) => s + o.total, 0);
                    return (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-medium text-[#073D35]">{c.fullName}</td>
                        <td className="px-4 py-3 text-[#81786B]">{c.email}</td>
                        <td className="px-4 py-3 text-[#81786B]">{c.phone}</td>
                        <td className="px-4 py-3">{custOrders.length}</td>
                        <td className="px-4 py-3 font-medium">{formatINR(total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-[#F8F5EE] p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#073D35]">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button type="button" onClick={() => setProductModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Product Name *
                </label>
                <input
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Category
                </label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Collection
                </label>
                <select
                  value={pCollection}
                  onChange={(e) => setPCollection(e.target.value as Product["collection"])}
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Price (INR) *
                </label>
                <input
                  type="number"
                  min={0}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Previous Price (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pPrevPrice}
                  onChange={(e) => setPPrevPrice(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  min={0}
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  required
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Variants (comma-separated)
                </label>
                <input
                  value={pVariants}
                  onChange={(e) => setPVariants(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Product Photos (Upload Photo 1, then Photo 2 appears automatically)
                </label>
                <div className="space-y-2.5">
                  {Array.from({ length: Math.min(6, pImages.length + 1) }).map((_, slotIdx) => {
                    const currentUrl = pImages[slotIdx];
                    return (
                      <div
                        key={slotIdx}
                        className="flex items-center gap-3 border border-[#DFD6C5] bg-white p-2.5"
                      >
                        <span className="w-16 shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-[#073D35]">
                          Photo {slotIdx + 1}
                        </span>
                        {currentUrl ? (
                          <img
                            src={currentUrl}
                            alt={`Product photo ${slotIdx + 1}`}
                            className="h-12 w-10 shrink-0 border border-[#DFD6C5] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-10 shrink-0 items-center justify-center border border-dashed border-[#DFD6C5] bg-[#F8F5EE] text-[10px] text-[#81786B]">
                            —
                          </div>
                        )}
                        <label className="flex-1 cursor-pointer border border-[#073D35] px-3 py-2 text-center text-xs uppercase tracking-[0.14em] text-[#073D35] hover:bg-[#073D35] hover:text-white">
                          {currentUrl ? `Replace Photo ${slotIdx + 1}` : `Upload Photo ${slotIdx + 1}`}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => void handleProductPhotoUpload(e, slotIdx)}
                            className="hidden"
                          />
                        </label>
                        {currentUrl && (
                          <button
                            type="button"
                            onClick={() => removeProductPhoto(slotIdx)}
                            aria-label={`Remove photo ${slotIdx + 1}`}
                            className="border border-red-200 p-2 text-red-700 hover:bg-red-50"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Short Description
                </label>
                <input
                  value={pShortDesc}
                  onChange={(e) => setPShortDesc(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#81786B]">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full border border-[#DFD6C5] bg-white px-3 py-2 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={pPublished}
                  onChange={(e) => setPPublished(e.target.checked)}
                  className="accent-[#073D35]"
                />
                <span>Published in storefront</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="border border-[#DFD6C5] px-5 py-2.5 text-xs uppercase tracking-[0.16em]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#073D35] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F8F5EE]"
              >
                {editingProduct ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg bg-[#F8F5EE] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#DFD6C5] pb-4">
              <h2 className="font-serif text-2xl text-[#073D35]">Order {selectedOrder.id}</h2>
              <button type="button" onClick={() => setSelectedOrderId(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">Customer</p>
                <p className="font-medium">{selectedOrder.customer.fullName}</p>
                <p className="text-[#81786B]">
                  {selectedOrder.customer.email} &bull; {selectedOrder.customer.phone}
                </p>
                <p className="mt-1 text-[#81786B]">
                  {selectedOrder.customer.addressLine1}, {selectedOrder.customer.street},{" "}
                  {selectedOrder.customer.city}, {selectedOrder.customer.state} —{" "}
                  {selectedOrder.customer.pinCode}
                </p>
              </div>
              <div className="divide-y divide-[#EEE7D8] border-y border-[#DFD6C5] py-2">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2">
                    <span>
                      {item.name} &times; {item.quantity}
                    </span>
                    <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-base font-medium text-[#073D35]">
                <span>Total ({selectedOrder.paymentMethod})</span>
                <span>{formatINR(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm bg-[#F8F5EE] p-6 text-center shadow-xl">
            <AlertTriangle className="mx-auto h-9 w-9 text-red-700" />
            <h3 className="mt-3 font-serif text-xl text-[#073D35]">Delete Product?</h3>
            <p className="mt-2 text-xs text-[#81786B]">
              This removes the product from the demo storefront immediately.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteProductId(null)}
                className="border border-[#DFD6C5] px-4 py-2 text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(confirmDeleteProductId);
                  setConfirmDeleteProductId(null);
                }}
                className="bg-red-700 px-4 py-2 text-xs uppercase text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
