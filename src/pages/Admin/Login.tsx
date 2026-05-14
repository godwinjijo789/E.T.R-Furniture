import { useEffect } from "react";
import { motion } from "motion/react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { LogIn, ShieldAlert } from "lucide-react";

export default function AdminLogin() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate("/admin/dashboard");
    }
  }, [user, loading, navigate]);

  if (loading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-luxury-offwhite p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white p-12 rounded-[3rem] shadow-2xl border border-luxury-dark/5 text-center"
      >
        <div className="w-20 h-20 bg-luxury-dark rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
          <ShieldAlert className="text-luxury-gold" size={40} />
        </div>
        <h1 className="text-4xl font-serif mb-4">Admin Access</h1>
        <p className="text-luxury-dark/40 text-sm mb-12 uppercase tracking-widest font-bold">
          Authorized Personnel Only
        </p>

        <button
          onClick={login}
          className="w-full bg-luxury-dark text-white py-5 rounded-2xl flex items-center justify-center gap-4 font-bold tracking-widest uppercase hover:bg-luxury-gold transition-all"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5 bg-white rounded-full p-0.5" alt="Google" />
          LOGIN WITH GOOGLE
        </button>
        
        <p className="mt-8 text-xs text-luxury-dark/40 leading-relaxed">
          By logging in, you agree to the administrative terms and conditions of E.T.R Furniture.
        </p>
      </motion.div>
    </div>
  );
}
