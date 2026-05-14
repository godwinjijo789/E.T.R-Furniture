import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-luxury-dark text-white pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 border-b border-white/10 pb-12 mb-12">
        <div className="space-y-6">
          <Link to="/" className="text-2xl font-serif font-bold tracking-tighter">
            E.T.R <span className="text-luxury-gold"> FURNITURE</span>
          </Link>
          <p className="text-white/60 text-sm leading-relaxed">
            Crafting elegance since 1995. We bring you the finest furniture 
            pieces that redefine luxury and comfort in your living space.
          </p>
          <div className="flex gap-4">
            {[Facebook, Instagram, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-luxury-gold transition-colors"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-serif font-bold text-xl mb-6">Quick Links</h4>
          <ul className="space-y-4 text-sm text-white/60">
            {["Home", "About", "Products", "Gallery", "Contact"].map((item) => (
              <li key={item}>
                <Link to={item === "Home" ? "/" : `/${item.toLowerCase()}`} className="hover:text-luxury-gold transition-colors">
                  {item}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-serif font-bold text-xl mb-6">Support</h4>
          <ul className="space-y-4 text-sm text-white/60">
            <li><Link to="/privacy" className="hover:text-luxury-gold transition-colors">Privacy Policy</Link></li>
            <li><Link to="/admin/login" className="hover:text-luxury-gold transition-colors">Admin Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif font-bold text-xl mb-6">Contact Us</h4>
          <ul className="space-y-4 text-sm text-white/60">
            <li className="flex gap-3 text-xs">
              <MapPin size={18} className="text-luxury-gold shrink-0" />
              <span>Near Munchirai Govt. school, Munchirai, Kanyakumari, TamilNadu.</span>
            </li>
            <li className="flex gap-3 items-center">
              <Phone size={18} className="text-luxury-gold shrink-0" />
              <span>+91 93455 25709</span>
            </li>
            <li className="flex gap-3 items-center">
              <Mail size={18} className="text-luxury-gold shrink-0" />
              <span>windevelopings@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/30 tracking-widest uppercase font-bold">
        <p>© 2026 E.T.R FURNITURE. ALL RIGHTS RESERVED.</p>
        <p>DESIGNED FOR MODERN LIVING</p>
      </div>
    </footer>
  );
}
