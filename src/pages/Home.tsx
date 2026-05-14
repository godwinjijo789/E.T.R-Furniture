import { useState, useEffect } from "react";
import { motion } from "motion/react";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { PRODUCT_CATEGORIES, GALLERY_IMAGES } from "@/constants";
import { ArrowRight, Star, Shield, Truck, Settings, PenTool, CheckCircle, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { getFeaturedProducts, getReviews, type Product, type Review } from "@/lib/firestoreService";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prods, revs] = await Promise.all([
          getFeaturedProducts(),
          getReviews()
        ]);
        setFeaturedProducts(prods);
        setReviews(revs);
      } catch (e) {
        console.error("Failed to load home data", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-luxury-offwhite"
    >
      <Hero />

      {/* Featured Collections */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
              Our Collections
            </span>
            <h2 className="text-4xl md:text-5xl font-serif leading-tight">
              Curated Masterpieces for <br />
              Every Corner of Your Home
            </h2>
          </div>
          <Link to="/products" className="group flex items-center gap-2 font-bold text-sm tracking-widest text-luxury-dark hover:text-luxury-gold transition-colors">
            EXPLORE ALL PRODUCTS
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {loading ? (
            <div className="col-span-full py-20 flex justify-center">
              <Loader2 className="animate-spin text-luxury-gold" size={40} />
            </div>
          ) : (
            featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product as any} />
            ))
          )}
          {!loading && featuredProducts.length === 0 && (
            <p className="col-span-full text-center text-luxury-dark/40 italic">New collections coming soon...</p>
          )}
        </div>
      </section>

      {/* About Section - Split Layout */}
      <section className="py-24 bg-luxury-dark text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
              className="aspect-[4/5] rounded-[40px] overflow-hidden"
            >
              <img
                src="https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&q=80&w=1000"
                alt="Showroom"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div className="absolute -bottom-10 -right-10 bg-luxury-gold p-10 rounded-3xl hidden lg:block">
              <p className="text-4xl font-serif font-bold">25+</p>
              <p className="text-xs tracking-widest uppercase">Years of Experience</p>
            </div>
          </div>
          
          <div className="space-y-8">
            <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm">
              Our Heritage
            </span>
            <h2 className="text-4xl md:text-5xl font-serif leading-tight">
              Where Tradition Meets <br />
              Contemporary Elegance
            </h2>
            <p className="text-white/60 leading-relaxed text-lg">
              Since 1995, E.T.R Furniture has been a beacon of luxury in the industry. 
              Our mission is to transform houses into homes with carefully curated, 
              high-quality furniture that reflects your unique personality.
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-luxury-gold font-serif text-2xl mb-2">Quality</p>
                <p className="text-sm text-white/40">Only the finest woods and fabrics sourced globally.</p>
              </div>
              <div>
                <p className="text-luxury-gold font-serif text-2xl mb-2">Craft</p>
                <p className="text-sm text-white/40">Skilled artisans with decades of experience.</p>
              </div>
            </div>
            <Link to="/about" className="inline-block bg-white text-luxury-dark px-8 py-4 rounded-full font-bold hover:bg-luxury-gold hover:text-white transition-all">
              LEARN OUR STORY
            </Link>
          </div>
        </div>
      </section>

      {/* Excellence Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto text-center">
        <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
          Our Standards
        </span>
        <h2 className="text-4xl md:text-5xl font-serif mb-16">
          Committed to Perfection
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {[
            { icon: Truck, title: "Home Delivery", desc: "Safe & Timely" },
            { icon: PenTool, title: "Custom Design", desc: "Bespoke Pieces" },
            { icon: Settings, title: "Pro Installation", desc: "Expert Setup" },
            { icon: CheckCircle, title: "Quality Check", desc: "Certified Products" }
          ].map((standard, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -10 }}
              className="p-8 bg-white rounded-3xl border border-luxury-dark/5 shadow-sm"
            >
              <div className="w-16 h-16 bg-luxury-offwhite rounded-2xl flex items-center justify-center mx-auto mb-6">
                <standard.icon className="text-luxury-gold" size={32} />
              </div>
              <h3 className="font-serif font-bold text-xl mb-2">{standard.title}</h3>
              <p className="text-xs text-luxury-dark/40 uppercase tracking-widest">{standard.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Reviews */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
           <div className="text-center mb-16">
            <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
              Client Testimonials
            </span>
            <h2 className="text-4xl md:text-5xl font-serif">
              Trusted by Hundreds of Families
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {reviews.slice(0, 4).map((review) => (
              <div key={review.id} className="p-10 rounded-[40px] bg-luxury-offwhite relative">
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: review.rating }).map((_, j) => (
                    <Star key={j} className="text-luxury-gold fill-luxury-gold" size={16} />
                  ))}
                </div>
                <p className="text-xl font-serif italic text-luxury-dark/80 mb-8 leading-relaxed">
                  "{review.comment}"
                </p>
                <div className="flex items-center gap-4">
                  <img src={review.userImage} className="w-12 h-12 rounded-full border-2 border-luxury-gold" alt="" />
                  <div>
                    <p className="font-bold text-luxury-dark">{review.userName}</p>
                    <p className="text-xs text-luxury-dark/40 uppercase tracking-widest font-bold">Happy Customer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
}
