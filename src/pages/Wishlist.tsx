import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowRight, HeartOff, Loader2 } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { getProducts, type Product } from "@/lib/firestoreService";
import ProductCard from "@/components/ProductCard";

export default function Wishlist() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);
  
  const wishlistedProducts = products.filter(p => p.id && wishlist.includes(p.id));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24 min-h-screen bg-luxury-offwhite"
    >
      <div className="max-w-7xl mx-auto px-6">
        <header className="mb-16 text-center">
          <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
            Your Selection
          </span>
          <h1 className="text-5xl md:text-7xl font-serif">My Wishlist</h1>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-luxury-gold mb-4" size={40} />
            <p className="text-luxury-dark/40 font-serif">Retrieving your favorites...</p>
          </div>
        ) : wishlistedProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <AnimatePresence mode="popLayout">
              {wishlistedProducts.map((product) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 bg-white rounded-[40px] border border-luxury-dark/5 shadow-sm"
          >
            <div className="w-20 h-20 bg-luxury-offwhite rounded-full flex items-center justify-center mx-auto mb-8 text-luxury-gold">
              <HeartOff size={40} />
            </div>
            <h2 className="text-3xl font-serif mb-6 text-luxury-dark">Your wishlist is empty</h2>
            <p className="text-luxury-dark/60 mb-10 max-w-md mx-auto">
              Save your favorite furniture pieces to track them easily and get inspired for your dream home.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-3 bg-luxury-dark text-white px-10 py-5 rounded-full font-bold hover:bg-luxury-gold transition-all group"
            >
              BROWSE PRODUCTS
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
