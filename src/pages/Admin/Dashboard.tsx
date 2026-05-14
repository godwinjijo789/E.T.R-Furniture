import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Package, 
  MessageSquare, 
  Star, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  Users, 
  Eye,
  Check,
  X,
  Settings,
  Database,
  MapPin,
  Clock,
  Save,
  Phone,
  Mail,
  Upload,
  Image as LucideImage
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DUMMY_PRODUCTS, PRODUCT_CATEGORIES, REVIEWS as STATIC_REVIEWS } from "@/constants";
import { formatCurrency, cn } from "@/lib/utils";
import { 
  getProducts, 
  getEnquiries, 
  getReviews, 
  addProduct, 
  addReview,
  updateProduct,
  deleteProduct,
  updateEnquiry,
  deleteEnquiry,
  updateReview,
  deleteReview,
  getSettings,
  updateSettings,
  type Product,
  type Enquiry,
  type Review,
  type Settings as SiteSettings
} from "@/lib/firestoreService";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Fix for default marker icons in Leaflet
// @ts-ignore
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function LocationPicker({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function AdminDashboard() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  // Real State
  const [products, setProducts] = useState<Product[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>({
    workingHours: "",
    address: "",
    phone: "",
    email: "",
    mapEmbedUrl: "",
    latitude: 8.2435, // Default near Kanyakumari area
    longitude: 77.2023
  });
  
  // Form State
  const [productForm, setProductForm] = useState<Omit<Product, "id">>({
    name: "",
    category: "Sofas",
    price: 0,
    description: "",
    imageUrls: [],
    woodType: "",
    isFeatured: false
  });

  const [uploading, setUploading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setUploading(true);
    const newImages: string[] = [...productForm.imageUrls];
    
    Array.from(files).slice(0, 5 - productForm.imageUrls.length).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        if (newImages.length === files.length + productForm.imageUrls.length || newImages.length === 5) {
          setProductForm(prev => ({ ...prev, imageUrls: newImages.slice(0, 5) }));
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setProductForm(prev => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index)
    }));
  };

  useEffect(() => {
    if (!loading && !user) navigate("/admin/login");
    if (user) fetchData();
  }, [user, loading, navigate]);

  const fetchData = async () => {
    setIsDataLoading(true);
    try {
      const [prodData, enqData, revData, settingsData] = await Promise.all([
        getProducts(),
        getEnquiries(),
        getReviews(false),
        getSettings()
      ]);
      setProducts(prodData);
      setEnquiries(enqData);
      setReviews(revData);
      if (settingsData) {
        setSettings(settingsData);
        setSettingsForm(settingsData);
      }
    } catch (error) {
      console.error("Error fetching admin data:", error);
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteProduct(id);
      await fetchData();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      imageUrls: product.imageUrls || [],
      woodType: product.woodType || "",
      isFeatured: product.isFeatured || false
    });
    setIsAddingProduct(true);
  };

  const resetForm = () => {
    setProductForm({
      name: "",
      category: "Sofas",
      price: 0,
      description: "",
      imageUrls: [],
      woodType: "",
      isFeatured: false
    });
    setEditingProduct(null);
    setIsAddingProduct(false);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct?.id) {
        await updateProduct(editingProduct.id, productForm);
      } else {
        await addProduct(productForm);
      }
      await fetchData();
      resetForm();
    } catch (error) {
      console.error("Submit failed:", error);
    }
  };

  const handleEnquiryStatus = async (id: string, status: "read" | "responded") => {
    try {
      await updateEnquiry(id, { status });
      await fetchData();
    } catch (error) {
      console.error("Enquiry update failed:", error);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!confirm("Delete this enquiry?")) return;
    try {
      await deleteEnquiry(id);
      await fetchData();
    } catch (error) {
      console.error("Enquiry delete failed:", error);
    }
  };

  const handleReviewAction = async (id: string, approved: boolean) => {
    try {
      await updateReview(id, { isApproved: approved });
      await fetchData();
    } catch (error) {
      console.error("Review update failed:", error);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview(id);
      await fetchData();
    } catch (error) {
      console.error("Review delete failed:", error);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { id, ...dataToUpdate } = settingsForm as any;
      await updateSettings(dataToUpdate);
      await fetchData();
      alert("Settings updated successfully!");
    } catch (error) {
      console.error("Settings update failed:", error);
      alert("Failed to update settings. Please try again.");
    }
  };

  const handleSeed = async () => {
    if (!confirm("This will seed the database with demo products and reviews. Continue?")) return;
    setIsDataLoading(true);
    try {
      // Seed products if empty
      if (products.length === 0) {
        for (const p of DUMMY_PRODUCTS) {
          const { id, ...rest } = p;
          await addProduct({ ...rest, isFeatured: true });
        }
      }
      // Seed reviews if empty
      if (reviews.length === 0) {
        for (const r of STATIC_REVIEWS) {
          await addReview({ ...r, isApproved: true });
        }
      }
      await fetchData();
      alert("Database seeded successfully!");
    } catch (error) {
      console.error("Seeding failed:", error);
    } finally {
      setIsDataLoading(false);
    }
  };

  if (loading || !user) return null;

  const unreadEnquiries = enquiries.filter(e => e.status === "new").length;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-luxury-dark text-white p-8 flex flex-col shrink-0">
        <div className="mb-12">
          <p className="text-xl font-serif font-bold tracking-tighter">
            E.T.R <span className="text-luxury-gold"> ADMIN</span>
          </p>
        </div>

        <nav className="space-y-2 flex-grow">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "products", label: "Products", icon: Package },
            { id: "enquiries", label: "Enquiries", icon: MessageSquare, badge: unreadEnquiries },
            { id: "reviews", label: "Reviews", icon: Star },
            { id: "settings", label: "Settings", icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium relative group",
                activeTab === item.id ? "bg-luxury-gold text-white" : "text-white/40 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={18} />
              {item.label}
              {"badge" in item && item.badge > 0 && (
                <span className="absolute right-4 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse group-hover:animate-none">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-white/10">
          <div className="flex items-center gap-3 mb-6 px-4">
            <img src={user.photoURL || ""} className="w-10 h-10 rounded-full border-2 border-luxury-gold" alt="" />
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate">{user.displayName}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-widest truncate">Administrator</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all text-sm font-bold uppercase tracking-wider"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-12 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          <header className="flex justify-between items-end mb-12">
            <div>
              <p className="text-luxury-dark/40 text-xs font-bold uppercase tracking-[0.2em] mb-2 font-sans">Dashboard</p>
              <h1 className="text-4xl font-serif">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
            </div>
            <div className="flex gap-4">
              {products.length === 0 && (
                <button 
                  onClick={handleSeed}
                  className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold text-xs tracking-widest uppercase flex items-center gap-2 hover:bg-purple-700 transition-colors"
                >
                  <Database size={16} /> Seed Database
                </button>
              )}
              {activeTab === "products" && (
                <button 
                  onClick={() => setIsAddingProduct(true)}
                  className="bg-luxury-dark text-white px-6 py-3 rounded-xl font-bold text-xs tracking-widest uppercase flex items-center gap-2 hover:bg-luxury-gold transition-colors"
                >
                  <Plus size={16} /> Add New Product
                </button>
              )}
            </div>
          </header>

          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: "Active Enquiries", value: enquiries.length, icon: MessageSquare, color: "text-blue-600" },
                    { label: "Catalog Size", value: products.length, icon: Package, color: "text-orange-600" },
                    { label: "Direct Reviews", value: reviews.length, icon: Star, color: "text-purple-600" },
                    { label: "Store Visits", value: "892", icon: Eye, color: "text-purple-600" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-8 rounded-3xl border border-luxury-dark/5 shadow-sm">
                      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6", stat.color.replace("text-", "bg-").replace("600", "50"))}>
                        <stat.icon className={stat.color} size={24} />
                      </div>
                      <p className="text-3xl font-serif mb-1">{stat.value}</p>
                      <p className="text-xs font-bold text-luxury-dark/30 uppercase tracking-widest">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white p-8 rounded-3xl border border-luxury-dark/5 shadow-sm">
                  <h3 className="text-xl font-serif mb-8 underline decoration-luxury-gold underline-offset-8">Recent Enquiries</h3>
                   <div className="space-y-6">
                    {enquiries.slice(0, 5).map((enq) => (
                      <div key={enq.id} className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-luxury-offwhite rounded-xl flex items-center justify-center text-luxury-gold font-bold">
                            {enq.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-sm">New enquiry from {enq.name}</p>
                            <p className="text-xs text-luxury-dark/40 italic">
                              {enq.email} • {enq.phone}
                            </p>
                          </div>
                        </div>
                        <span className={cn(
                          "text-[10px] uppercase font-bold px-2 py-1 rounded",
                          enq.status === "new" ? "bg-red-50 text-red-500" : "bg-gray-50 text-gray-400"
                        )}>
                          {enq.status}
                        </span>
                      </div>
                    ))}
                    {enquiries.length === 0 && (
                      <p className="text-center py-10 text-gray-400 italic">No enquiries yet</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "products" && (
              <motion.div
                key="products"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-3xl border border-luxury-dark/5 shadow-sm overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-[10px] uppercase tracking-[0.2em] font-bold text-luxury-dark/40">
                      <tr>
                        <th className="px-8 py-6">Product</th>
                        <th className="px-8 py-6">Category</th>
                        <th className="px-8 py-6">Price</th>
                        <th className="px-8 py-6">Status</th>
                        <th className="px-8 py-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <img src={p.imageUrls?.[0]} className="w-12 h-12 rounded-lg object-cover" alt="" />
                              <span className="font-bold text-sm">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-xs font-bold text-luxury-dark/60">{p.category}</span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="font-serif text-sm font-bold text-luxury-gold">{formatCurrency(p.price)}</span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold tracking-widest uppercase rounded-full">In Stock</span>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleEditProduct(p)}
                                className="p-2 hover:bg-luxury-dark hover:text-white transition-all rounded-lg"
                              >
                                <Edit3 size={16} />
                              </button>
                              <button 
                                onClick={() => p.id && handleDeleteProduct(p.id)}
                                className="p-2 hover:bg-red-500 hover:text-white transition-all rounded-lg"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {isAddingProduct && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl"
                >
                  <div className="p-8 bg-luxury-dark text-white flex justify-between items-center">
                    <h2 className="text-2xl font-serif">{editingProduct ? "Edit Product" : "Add New Product"}</h2>
                    <button onClick={resetForm} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                      <X />
                    </button>
                  </div>
                  <form onSubmit={handleProductSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/40">Product Name</label>
                        <input 
                          required
                          value={productForm.name}
                          onChange={e => setProductForm({...productForm, name: e.target.value})}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-luxury-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/40">Category</label>
                        <select 
                          value={productForm.category}
                          onChange={e => setProductForm({...productForm, category: e.target.value})}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-luxury-gold"
                        >
                          {PRODUCT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/40">Price (INR)</label>
                        <input 
                          type="number"
                          required
                          value={productForm.price}
                          onChange={e => setProductForm({...productForm, price: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-luxury-gold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/40">Wood Type</label>
                        <input 
                          value={productForm.woodType}
                          onChange={e => setProductForm({...productForm, woodType: e.target.value})}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-luxury-gold"
                          placeholder="Teak, Mahogany, etc."
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/40 block">Product Images (Max 5)</label>
                      <div className="grid grid-cols-5 gap-4">
                        {productForm.imageUrls.map((url, i) => (
                          <div key={i} className="relative aspect-square group">
                            <img src={url} className="w-full h-full object-cover rounded-xl border border-luxury-dark/5" alt="" />
                            <button 
                              type="button"
                              onClick={() => removeImage(i)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        {productForm.imageUrls.length < 5 && (
                          <label className="aspect-square rounded-xl border-2 border-dashed border-luxury-dark/10 flex flex-col items-center justify-center cursor-pointer hover:border-luxury-gold transition-colors text-luxury-dark/30 hover:text-luxury-gold">
                            <Upload size={20} className="mb-1" />
                            <span className="text-[8px] font-bold uppercase tracking-widest">Upload</span>
                            <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                          </label>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/40">Description</label>
                      <textarea 
                        required
                        rows={3}
                        value={productForm.description}
                        onChange={e => setProductForm({...productForm, description: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-luxury-gold"
                      />
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={productForm.isFeatured}
                        onChange={e => setProductForm({...productForm, isFeatured: e.target.checked})}
                        className="w-5 h-5 accent-luxury-gold"
                      />
                      <span className="text-sm font-bold text-luxury-dark/60 italic">Featured on Homepage</span>
                    </label>

                    <div className="flex gap-4 pt-4">
                      <button 
                        type="button"
                        onClick={resetForm}
                        className="flex-grow py-4 border border-gray-100 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-grow py-4 bg-luxury-dark text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-luxury-gold transition-colors"
                      >
                        {editingProduct ? "Update Product" : "Save Product"}
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
            
            {activeTab === "enquiries" && (
              <motion.div
                key="enquiries"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-luxury-dark/5 shadow-sm overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-[10px] uppercase tracking-[0.2em] font-bold text-luxury-dark/40">
                      <tr>
                        <th className="px-8 py-6">Customer</th>
                        <th className="px-8 py-6">Message</th>
                        <th className="px-8 py-6">Date</th>
                        <th className="px-8 py-6">Status</th>
                        <th className="px-8 py-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {enquiries.map((enq) => (
                        <tr key={enq.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-8 py-6">
                            <div className="font-bold text-sm">{enq.name}</div>
                            <div className="text-[10px] text-gray-400">{enq.email}</div>
                          </td>
                          <td className="px-8 py-6">
                            <p className="text-xs text-gray-600 max-w-sm truncate">{enq.message}</p>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-[10px] font-bold text-luxury-dark/60">
                              {enq.createdAt?.toDate().toLocaleDateString() || "Just now"}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <span className={cn(
                              "px-3 py-1 text-[10px] font-bold tracking-widest uppercase rounded-full",
                              enq.status === "new" ? "bg-red-50 text-red-500" : "bg-green-50 text-green-500"
                            )}>
                              {enq.status}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex gap-2">
                              {enq.id && (
                                <>
                                  <button 
                                    onClick={() => handleEnquiryStatus(enq.id!, "read")}
                                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-luxury-dark"
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteEnquiry(enq.id!)}
                                    className="p-2 hover:bg-red-50 rounded-lg text-red-400 hover:text-red-600"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === "reviews" && (
                <motion.div
                    key="reviews"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                    {reviews.map((review) => (
                        <div key={review.id} className="bg-white p-8 rounded-3xl border border-luxury-dark/5 shadow-sm">
                            <div className="flex justify-between items-start mb-6">
                                <div className="flex gap-1">
                                    {Array.from({ length: 5 }).map((_, j) => (
                                        <Star key={j} className={cn("size-4", j < review.rating ? "text-luxury-gold fill-luxury-gold" : "text-gray-200")} />
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    {review.id && (
                                      <>
                                        <button 
                                          onClick={() => handleReviewAction(review.id!, !review.isApproved)}
                                          className={cn(
                                            "p-2 rounded-lg transition-colors",
                                            review.isApproved ? "text-red-600 hover:bg-red-50" : "text-green-600 hover:bg-green-50"
                                          )}
                                          title={review.isApproved ? "Hide Review" : "Approve Review"}
                                        >
                                          {review.isApproved ? <X size={18} /> : <Check size={18} />}
                                        </button>
                                        <button 
                                          onClick={() => handleDeleteReview(review.id!)}
                                          className="p-2 text-red-400 hover:bg-red-50 rounded-lg"
                                        >
                                          <Trash2 size={18} />
                                        </button>
                                      </>
                                    )}
                                </div>
                            </div>
                            <p className="text-sm italic text-luxury-dark/60 mb-6 leading-relaxed">"{review.comment}"</p>
                            <div className="flex items-center gap-3">
                                <img src={review.userImage} className="w-8 h-8 rounded-full border border-luxury-gold" alt="" />
                                <span className="text-xs font-bold uppercase tracking-widest">{review.userName}</span>
                            </div>
                        </div>
                    ))}
                </motion.div>
            )}

            {activeTab === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl"
              >
                <div className="bg-white rounded-[40px] border border-luxury-dark/5 shadow-sm overflow-hidden">
                  <div className="p-10 border-b border-gray-50 flex items-center gap-4 bg-gray-50/50">
                    <div className="w-12 h-12 bg-luxury-gold text-white rounded-2xl flex items-center justify-center shadow-lg shadow-luxury-gold/20">
                      <Settings size={22} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-serif">Showroom Information</h2>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-luxury-dark/40">Manage your business details</p>
                    </div>
                  </div>
                  
                  <form onSubmit={handleSettingsSubmit} className="p-10 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-luxury-dark/40 ml-1 flex items-center gap-2">
                          <Phone size={10} /> Phone Number
                        </label>
                        <input 
                          type="text"
                          value={settingsForm.phone}
                          onChange={e => setSettingsForm({...settingsForm, phone: e.target.value})}
                          className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                          placeholder="+91 9XXXX XXXXX"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-widest font-bold text-luxury-dark/40 ml-1 flex items-center gap-2">
                          <Mail size={10} /> Email Address
                        </label>
                        <input 
                          type="email"
                          value={settingsForm.email}
                          onChange={e => setSettingsForm({...settingsForm, email: e.target.value})}
                          className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                          placeholder="shop@email.com"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-luxury-dark/40 ml-1 flex items-center gap-2">
                        <Clock size={10} /> Working Hours
                      </label>
                      <input 
                        type="text"
                        value={settingsForm.workingHours}
                        onChange={e => setSettingsForm({...settingsForm, workingHours: e.target.value})}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                        placeholder="e.g. Mon - Sat: 09:00 - 20:00"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-luxury-dark/40 ml-1 flex items-center gap-2">
                        <MapPin size={10} /> Showroom Address
                      </label>
                      <textarea 
                        rows={3}
                        value={settingsForm.address}
                        onChange={e => setSettingsForm({...settingsForm, address: e.target.value})}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all resize-none"
                        placeholder="Enter full address..."
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-luxury-dark/40 ml-1 flex items-center gap-2">
                        <MapPin size={10} /> Pin Shop Location on Map
                      </label>
                      <div className="h-[300px] rounded-2xl overflow-hidden border border-gray-100 shadow-inner z-0">
                        <MapContainer 
                          center={[settingsForm.latitude || 8.2435, settingsForm.longitude || 77.2023]} 
                          zoom={13} 
                          style={{ height: "100%", width: "100%" }}
                        >
                          <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          />
                          <LocationPicker 
                            onLocationSelect={(lat, lng) => setSettingsForm({ ...settingsForm, latitude: lat, longitude: lng })} 
                          />
                          {settingsForm.latitude && settingsForm.longitude && (
                            <Marker position={[settingsForm.latitude, settingsForm.longitude]} />
                          )}
                        </MapContainer>
                      </div>
                      <p className="text-[9px] text-luxury-dark/40 italic px-2">
                        Click on the map to place the location marker for your shop.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-luxury-dark/40 ml-1 flex items-center gap-2">
                        Optional: Custom Map Embed Link
                      </label>
                      <div className="space-y-3">
                        <input 
                          type="text"
                          value={settingsForm.mapEmbedUrl}
                          onChange={e => setSettingsForm({...settingsForm, mapEmbedUrl: e.target.value})}
                          className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                          placeholder="Paste Google Maps iframe src URL here..."
                        />
                        <p className="text-[9px] text-luxury-dark/40 italic px-2">
                          1. Go to Google Maps. 2. Find your shop. 3. Share {">"} Embed a map. 4. Copy the URL inside 'src="..."'. 
                        </p>
                      </div>
                    </div>

                    <div className="pt-4">
                      <button 
                        type="submit"
                        className="w-full bg-luxury-dark text-white py-5 rounded-2xl font-bold text-xs tracking-widest uppercase hover:bg-luxury-gold transition-all flex items-center justify-center gap-3 shadow-xl shadow-luxury-dark/10"
                      >
                        <Save size={18} /> Update All Settings
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
