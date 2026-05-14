import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ShoppingBag, Phone, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/context/WishlistContext";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { wishlist } = useWishlist();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Products", path: "/products" },
    { name: "Gallery", path: "/gallery" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 py-4",
        isScrolled ? "bg-luxury-offwhite/90 backdrop-blur-md shadow-sm py-3" : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-serif font-bold tracking-tighter text-luxury-dark">
            E.T.R <span className="text-luxury-gold"> FURNITURE</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "text-sm font-medium uppercase tracking-widest hover:text-luxury-gold transition-colors",
                location.pathname === link.path ? "text-luxury-gold" : "text-luxury-dark"
              )}
            >
              {link.name}
            </Link>
          ))}
          
          <Link 
            to="/wishlist" 
            className="relative p-2 text-luxury-dark hover:text-luxury-gold transition-colors"
          >
            <Heart size={20} fill={wishlist.length > 0 ? "currentColor" : "none"} />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlist.length}
              </span>
            )}
          </Link>

          <a
            href="https://wa.me/919345525709"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 bg-luxury-dark text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-luxury-gold transition-all"
          >
            <Phone size={16} />
            WHATSAPP
          </a>
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-4 md:hidden">
          <Link to="/wishlist" className="relative p-2 text-luxury-dark">
            <Heart size={24} fill={wishlist.length > 0 ? "currentColor" : "none"} />
            {wishlist.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlist.length}
              </span>
            )}
          </Link>
          <button
            className="text-luxury-dark"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-luxury-offwhite border-t border-luxury-dark/5 p-6 md:hidden flex flex-col gap-4 shadow-xl"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "text-lg font-serif",
                  location.pathname === link.path ? "text-luxury-gold" : "text-luxury-dark"
                )}
              >
                {link.name}
              </Link>
            ))}
            <a
              href="https://wa.me/919345525709"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 bg-luxury-dark text-white py-4 rounded-xl font-medium"
            >
              <Phone size={20} />
              WHATSAPP ENQUIRY
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
