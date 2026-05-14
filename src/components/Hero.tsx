import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative h-screen flex items-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=2000"
          alt="Luxury Interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-luxury-dark/40" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl text-white"
        >
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-luxury-gold font-medium tracking-[0.3em] uppercase mb-4"
          >
            Exquisite Craftsmanship
          </motion.p>
          <h1 className="text-6xl md:text-8xl font-serif mb-6 leading-tight">
            Quality Furniture for <br />
            <span className="italic font-normal">Modern Living</span>
          </h1>
          <p className="text-lg text-white/80 mb-10 max-w-lg leading-relaxed">
            Experience the perfect blend of modern aesthetics and traditional luxury. 
            Handcrafted pieces designed to elevate your home.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Link
              to="/products"
              className="bg-luxury-gold text-white px-10 py-5 rounded-full font-medium flex items-center gap-3 hover:bg-white hover:text-luxury-dark transition-all group"
            >
              VIEW PRODUCTS
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/contact"
              className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-5 rounded-full font-medium hover:bg-white/20 transition-all"
            >
              CONTACT US
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Vertical Rail Text */}
      <div className="absolute right-10 bottom-20 hidden lg:block">
        <p className="writing-vertical-rl text-white/30 text-xs tracking-[0.5em] uppercase pointer-events-none">
          SINCE 1995 • LUXURY SHOWROOM
        </p>
      </div>
    </section>
  );
}
