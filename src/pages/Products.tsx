import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import ProductCard from "@/components/ProductCard";
import { PRODUCT_CATEGORIES } from "@/constants";
import { Search, SlidersHorizontal, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getProducts, type Product } from "@/lib/firestoreService";

export default function Products() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const data = await getProducts(activeCategory === "All" ? undefined : activeCategory);
        setProducts(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [activeCategory]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });
  }, [search, products]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 min-h-screen bg-luxury-offwhite"
    >
      <div className="max-w-7xl mx-auto px-6">
        <header className="mb-16">
          <h1 className="text-5xl md:text-7xl font-serif mb-6">Our Collection</h1>
          <p className="text-luxury-dark/60 max-w-2xl text-lg">
            Discover our wide range of premium furniture, meticulously designed to bring elegance and functionality to your space.
          </p>
        </header>

        {/* Filters and Search Bar */}
        <div className="bg-white p-6 rounded-3xl border border-luxury-dark/5 shadow-sm mb-12 flex flex-col lg:flex-row gap-6 lg:items-center">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-luxury-dark/30" size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-luxury-offwhite rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
              {["All", ...PRODUCT_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-6 py-3 rounded-xl text-xs font-bold tracking-widest uppercase transition-all whitespace-nowrap",
                    activeCategory === cat 
                      ? "bg-luxury-dark text-white" 
                      : "bg-luxury-offwhite text-luxury-dark/60 hover:bg-luxury-gold hover:text-white"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex justify-between items-center mb-8 px-2">
          <p className="text-sm font-medium text-luxury-dark/60 uppercase tracking-widest">
            {filteredProducts.length} PRODUCTS FOUND
          </p>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest uppercase cursor-pointer hover:text-luxury-gold">
            <SlidersHorizontal size={14} />
            SORT BY: {sortBy}
            <ChevronDown size={14} />
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-luxury-gold mb-4" size={48} />
            <p className="text-luxury-dark/40 font-serif text-xl">Loading our finest collection...</p>
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {filteredProducts.length === 0 && (
          <div className="py-24 text-center">
            <p className="text-2xl font-serif text-luxury-dark/40 mb-4">No products found matching your criteria</p>
            <button 
              onClick={() => { setSearch(""); setActiveCategory("All"); }}
              className="text-luxury-gold font-bold underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
