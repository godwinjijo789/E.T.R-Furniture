import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Star, 
  ArrowLeft, 
  Heart, 
  Phone, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Loader2,
  MessageSquare,
  User,
  Send,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { getProductById, getReviews, addReview, getProducts, type Product, type Review } from "@/lib/firestoreService";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency, cn } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, login } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [direction, setDirection] = useState(0);
  
  // Recommendations state
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [recReasoning, setRecReasoning] = useState("");
  const [fetchingRecs, setFetchingRecs] = useState(false);

  // Review Form
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });

  const paginate = (newDirection: number) => {
    if (!product?.imageUrls) return;
    setDirection(newDirection);
    setActiveImage((prev) => {
      const next = prev + newDirection;
      if (next < 0) return product.imageUrls!.length - 1;
      if (next >= product.imageUrls!.length) return 0;
      return next;
    });
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0
    })
  };

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      setLoading(true);
      try {
        const [pData, rData] = await Promise.all([
          getProductById(id),
          getReviews(true, id)
        ]);
        setProduct(pData);
        if (pData?.imageUrls?.length) setActiveImage(0);
        setReviews(rData);

        // Fetch AI Recommendations
        if (pData) {
          fetchAiRecommendations(pData);
        }
      } catch (error) {
        console.error("Failed to fetch product detail:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const fetchAiRecommendations = async (currentProduct: Product) => {
    setFetchingRecs(true);
    try {
      const allProducts = await getProducts();
      const response = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentProduct, allProducts })
      });
      const data = await response.json();
      
      if (data.recommendations) {
        const recommendedProducts = allProducts.filter(p => data.recommendations.includes(p.id));
        setRecommendations(recommendedProducts);
        setRecReasoning(data.reasoning);
      }
    } catch (error) {
      console.error("AI Recommendation failed:", error);
    } finally {
      setFetchingRecs(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;
    
    setSubmittingReview(true);
    try {
      await addReview({
        userName: user.displayName || "Anonymous User",
        userImage: user.photoURL || "https://i.pravatar.cc/150",
        rating: newReview.rating,
        comment: newReview.comment,
        isApproved: false, // Wait for admin approval
        productId: id
      });
      setNewReview({ rating: 5, comment: "" });
      alert("Review submitted! It will appear once approved by the admin.");
    } catch (error) {
      console.error("Review failed:", error);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-luxury-offwhite">
        <Loader2 className="animate-spin text-luxury-gold" size={48} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-luxury-offwhite p-6">
        <h2 className="text-3xl font-serif mb-4">Product Not Found</h2>
        <Link to="/products" className="text-luxury-gold hover:underline flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id || "");
  const whatsappUrl = `https://wa.me/919345525709?text=Hi, I'm interested in the ${product.name}`;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-luxury-offwhite min-h-screen pt-32 pb-24"
    >
      <div className="max-w-7xl mx-auto px-6">
        <Link to="/products" className="inline-flex items-center gap-2 text-luxury-dark/40 hover:text-luxury-gold mb-12 transition-colors uppercase text-xs font-bold tracking-widest">
          <ArrowLeft size={14} /> Back to Collection
        </Link>

        {/* Product Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Carousel Container */}
            <div className="relative aspect-[4/5] rounded-[40px] overflow-hidden shadow-2xl bg-white group/carousel">
              <AnimatePresence initial={false} custom={direction}>
                <motion.img 
                  key={activeImage}
                  src={product.imageUrls?.[activeImage] || ""} 
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 }
                  }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={1}
                  onDragEnd={(_, info) => {
                    if (info.offset.x > 50) paginate(-1);
                    else if (info.offset.x < -50) paginate(1);
                  }}
                  className="absolute inset-0 w-full h-full object-cover cursor-grab active:cursor-grabbing"
                  alt={product.name}
                />
              </AnimatePresence>

              {/* Navigation Arrows */}
              {product.imageUrls && product.imageUrls.length > 1 && (
                <>
                  <button 
                    onClick={() => paginate(-1)}
                    className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-all hover:bg-white hover:text-luxury-dark z-10"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button 
                    onClick={() => paginate(1)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white opacity-0 group-hover/carousel:opacity-100 transition-all hover:bg-white hover:text-luxury-dark z-10"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}

              {/* Wishlist Button On Top */}
              <button 
                onClick={() => product.id && toggleWishlist(product.id)}
                className={cn(
                  "absolute top-8 right-8 p-6 rounded-full backdrop-blur-md shadow-xl transition-all duration-300 z-10",
                  isWishlisted ? "bg-red-500 text-white" : "bg-white/80 text-luxury-dark hover:bg-white"
                )}
              >
                <Heart size={24} fill={isWishlisted ? "currentColor" : "none"} />
              </button>

              {/* Pagination Dots */}
              {product.imageUrls && product.imageUrls.length > 1 && (
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                  {product.imageUrls.map((_, i) => (
                    <button 
                      key={i}
                      onClick={() => {
                        setDirection(i > activeImage ? 1 : -1);
                        setActiveImage(i);
                      }}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        activeImage === i ? "bg-white w-8" : "bg-white/40 hover:bg-white/60"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
            
            {/* Thumbnails Gallery */}
            {product.imageUrls && product.imageUrls.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {product.imageUrls.map((url, i) => (
                  <button 
                    key={i}
                    onClick={() => {
                      setDirection(i > activeImage ? 1 : -1);
                      setActiveImage(i);
                    }}
                    className={cn(
                      "w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all shrink-0 relative",
                      activeImage === i ? "border-luxury-gold ring-4 ring-luxury-gold/10" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <img src={url} className="w-full h-full object-cover" alt="" />
                    {activeImage === i && (
                      <div className="absolute inset-0 bg-luxury-gold/10" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col justify-center"
          >
            <div className="flex justify-between items-start mb-4">
              <span className="text-luxury-gold text-sm font-bold tracking-[0.3em] uppercase">
                {product.category}
              </span>
              {product.woodType && (
                <span className="px-3 py-1 bg-luxury-dark text-white text-[10px] font-bold tracking-widest uppercase rounded-lg">
                  {product.woodType}
                </span>
              )}
            </div>
            <h1 className="text-5xl md:text-7xl font-serif mb-8">{product.name}</h1>
            <p className="text-3xl text-luxury-dark font-sans mb-10">{formatCurrency(product.price)}</p>
            <p className="text-luxury-dark/60 text-lg leading-relaxed mb-12 font-light">
              {product.description}
            </p>

            <div className="flex gap-4 mb-16">
              <a 
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-grow bg-luxury-dark text-white py-6 rounded-2xl font-bold text-xs tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-luxury-gold transition-colors"
              >
                <Phone size={18} /> Enquiry on WhatsApp
              </a>
            </div>

            <div className="grid grid-cols-3 gap-6 border-t border-luxury-dark/5 pt-12">
              <div className="flex flex-col items-center text-center">
                <ShieldCheck className="text-luxury-gold mb-3" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/60">Quality Audit</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Truck className="text-luxury-gold mb-3" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/60">Priority Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <RefreshCw className="text-luxury-gold mb-3" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-luxury-dark/60">Satisfaction Guarantee</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* AI Recommendations */}
        <div className="mb-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-luxury-gold text-xs font-bold tracking-[0.4em] uppercase mb-4 block">AI Suggested</span>
              <h2 className="text-4xl font-serif">Curated Just For You</h2>
              {recReasoning && (
                <p className="text-luxury-dark/40 text-sm mt-3 font-light max-w-2xl">{recReasoning}</p>
              )}
            </div>
            {fetchingRecs && <Loader2 className="animate-spin text-luxury-gold" size={24} />}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
            {!fetchingRecs && recommendations.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white rounded-[32px] border border-dashed border-luxury-dark/10">
                <p className="text-luxury-dark/40 uppercase text-[10px] font-bold tracking-widest">No similar products found yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8">
            <h2 className="text-4xl font-serif mb-12 flex items-center gap-4">
              Customer Experiences <span className="text-luxury-gold text-lg px-4 py-1 bg-luxury-gold/10 rounded-full">{reviews.length}</span>
            </h2>
            
            <div className="space-y-8">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white p-10 rounded-[32px] border border-luxury-dark/5 shadow-sm">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <img 
                        src={review.userImage} 
                        alt={review.userName} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-luxury-gold/20"
                      />
                      <div>
                        <p className="font-bold text-luxury-dark">{review.userName}</p>
                        <p className="text-[10px] text-luxury-dark/30 uppercase tracking-widest">Verified Collector</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          size={14} 
                          className={cn(i < review.rating ? "text-luxury-gold fill-luxury-gold" : "text-luxury-dark/10")} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-luxury-dark/60 leading-relaxed italic font-light">"{review.comment}"</p>
                </div>
              ))}
              {reviews.length === 0 && (
                <div className="py-20 text-center border-2 border-dashed border-luxury-dark/5 rounded-[40px]">
                  <MessageSquare size={48} className="mx-auto text-luxury-dark/10 mb-4" />
                  <p className="text-luxury-dark/40 font-serif">No reviews yet. Be the first to share your thoughts.</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-luxury-dark text-white p-10 rounded-[40px] sticky top-32">
              <h3 className="text-2xl font-serif mb-8">Share Your Thoughts</h3>
              
              {!user ? (
                <div className="text-center py-8">
                  <p className="text-white/60 mb-6 text-sm">Please log in to submit a review.</p>
                  <button 
                    onClick={login}
                    className="w-full bg-luxury-gold text-white py-4 rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-white hover:text-luxury-dark transition-all"
                  >
                    Login with Google
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button 
                          key={num}
                          type="button"
                          onClick={() => setNewReview({ ...newReview, rating: num })}
                          className={cn(
                            "p-2 rounded-lg transition-all",
                            newReview.rating >= num ? "text-luxury-gold" : "text-white/20"
                          )}
                        >
                          <Star fill={newReview.rating >= num ? "currentColor" : "none"} size={24} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Your Message</label>
                    <textarea 
                      required
                      value={newReview.comment}
                      onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-luxury-gold h-32"
                      placeholder="Tell us about your experience..."
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={submittingReview}
                    className="w-full bg-white text-luxury-dark py-5 rounded-2xl font-bold text-xs tracking-widest uppercase hover:bg-luxury-gold hover:text-white transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {submittingReview ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
