import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Phone, ArrowRight, Heart } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useWishlist } from "@/context/WishlistContext";
import { trackProductView } from "@/lib/tracking";

import { Product } from "@/lib/firestoreService";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isWishlisted = isInWishlist(product.id || "");
  const whatsappUrl = `https://wa.me/919345525709?text=Hi, I'm interested in the ${product.name}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-white rounded-3xl overflow-hidden border border-luxury-dark/5 hover:shadow-2xl transition-all duration-500"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={product.imageUrls?.[0] || ""}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className="bg-luxury-gold/90 text-white text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full backdrop-blur-sm">
            {product.category}
          </span>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id || "");
          }}
          className={cn(
            "absolute top-4 right-4 p-3 rounded-full backdrop-blur-sm transition-all duration-300",
            isWishlisted ? "bg-red-500 text-white" : "bg-white/50 text-luxury-dark hover:bg-white"
          )}
        >
          <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-serif font-bold text-luxury-dark">{product.name}</h3>
          <span className="text-luxury-gold font-bold">{formatCurrency(product.price)}</span>
        </div>
        <p className="text-sm text-luxury-dark/60 mb-6 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
        
        <div className="flex gap-2">
          <Link 
            to={`/product/${product.id}`}
            onClick={() => product.id && trackProductView(product.id)}
            className="flex-grow bg-luxury-dark text-white text-xs font-bold py-3 rounded-xl hover:bg-luxury-gold transition-colors flex items-center justify-center gap-2 group/btn"
          >
            VIEW DETAILS
            <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-green-500/10 text-green-600 p-3 rounded-xl hover:bg-green-500 hover:text-white transition-all"
            title="WhatsApp Enquiry"
          >
            <Phone size={18} />
          </a>
        </div>
      </div>
    </motion.div>
  );
}
