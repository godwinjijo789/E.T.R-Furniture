import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Maximize2, Loader2 } from "lucide-react";
import { getProducts, type Product } from "@/lib/firestoreService";

export default function Gallery() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<null | { url: string; title: string }>(null);

  useEffect(() => {
    async function fetchImages() {
      try {
        const prodData = await getProducts();
        setProducts(prodData);
      } catch (error) {
        console.error("Gallery fetch failed:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchImages();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-luxury-offwhite">
        <Loader2 className="animate-spin text-luxury-gold" size={48} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24"
    >
      <div className="max-w-7xl mx-auto px-6">
        <header className="mb-16 text-center">
          <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm mb-4 block">Visual Experience</span>
          <h1 className="text-5xl md:text-7xl font-serif">Showroom Gallery</h1>
        </header>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
          {products.map((p, i) => (
            <motion.div
              key={p.id || i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative rounded-3xl overflow-hidden cursor-pointer shadow-lg"
              onClick={() => setSelectedImage({ url: p.imageUrls?.[0] || "", title: p.name })}
            >
              <img
                src={p.imageUrls?.[0] || ""}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-luxury-dark/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-6 text-center">
                <Maximize2 size={32} className="mb-4 translate-y-4 group-hover:translate-y-0 transition-transform" />
                <p className="font-serif text-xl translate-y-4 group-hover:translate-y-0 transition-transform delay-75">{p.name}</p>
                <p className="text-[10px] uppercase tracking-widest mt-2 opacity-60 translate-y-4 group-hover:translate-y-0 transition-transform delay-100">{p.category}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-luxury-dark/5">
            <p className="text-luxury-dark/40 font-serif text-xl">The gallery is currently empty.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-luxury-dark/95 flex items-center justify-center p-6"
            onClick={() => setSelectedImage(null)}
          >
            <button className="absolute top-10 right-10 text-white hover:text-luxury-gold">
              <X size={40} />
            </button>
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="max-w-5xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedImage.url}
                alt={selectedImage.title}
                className="w-full h-full object-contain rounded-2xl shadow-2xl"
              />
              <p className="text-white font-serif text-2xl mt-6 text-center">{selectedImage.title}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
