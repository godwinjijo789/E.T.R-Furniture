import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, Loader2 } from "lucide-react";
import { addEnquiry, getSettings, type Settings } from "@/lib/firestoreService";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";

// Fix for default marker icons in Leaflet
// @ts-ignore
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const data = await getSettings();
        if (data) setSettings(data);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addEnquiry({
        ...formData,
        status: "new"
      });
      setIsSuccess(true);
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      console.error("Enquiry failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-luxury-offwhite">
        <Loader2 className="animate-spin text-luxury-gold" size={48} />
      </div>
    );
  }

  const contactInfo = [
    { 
      icon: MapPin, 
      title: "Our Location", 
      value: settings?.address || "Near Munchirai Govt. school, Munchirai, Kanyakumari, TamilNadu." 
    },
    { 
      icon: Phone, 
      title: "Call Us", 
      value: settings?.phone || "+91 93455 25709" 
    },
    { 
      icon: Mail, 
      title: "Email Us", 
      value: settings?.email || "windevelopings@gmail.com" 
    },
    { 
      icon: Clock, 
      title: "Working Hours", 
      value: settings?.workingHours || "Tue - Sun: 10:00 - 20:00" 
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          <div className="space-y-12">
            <div>
              <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm mb-4 block">Get in Touch</span>
              <h1 className="text-5xl md:text-7xl font-serif leading-tight">Let's Design Your <br /><span className="italic">Dream Space</span></h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {contactInfo.map((item, i) => (
                <div key={i} className="p-8 bg-white rounded-3xl border border-luxury-dark/5 shadow-sm hover:border-luxury-gold/20 transition-colors">
                  <item.icon size={24} className="text-luxury-gold mb-4" />
                  <h4 className="font-bold text-luxury-dark mb-1">{item.title}</h4>
                  <p className="text-sm text-luxury-dark/60 leading-relaxed">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[40px] overflow-hidden aspect-video bg-luxury-offwhite border border-luxury-dark/10 shadow-lg z-0">
              {settings?.latitude && settings?.longitude ? (
                <MapContainer 
                  center={[settings.latitude, settings.longitude]} 
                  zoom={15} 
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={[settings.latitude, settings.longitude]} />
                </MapContainer>
              ) : (
                <iframe
                  title="Google Maps"
                  src={settings?.mapEmbedUrl || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15790.697412850734!2d77.1923055!3d8.243544!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b05b10b00000001%3A0x0!2sMunchirai!5e0!3m2!1sen!2sin!4v1715655555555!5m2!1sen!2sin"}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                ></iframe>
              )}
            </div>
          </div>

          <div className="bg-luxury-dark rounded-[60px] p-12 md:p-16 text-white h-fit shadow-2xl">
            <div className="mb-10">
              <MessageSquare className="text-luxury-gold mb-6" size={48} />
              <h2 className="text-4xl font-serif leading-tight mb-4">Send us an Enquiry</h2>
              <p className="text-white/40">Expected response time: within 24 hours.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold opacity-40 ml-2">Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold opacity-40 ml-2">Email</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold opacity-40 ml-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                  />
                </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold opacity-40 ml-2">Message</label>
                <textarea
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all resize-none"
                />
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-luxury-gold text-white font-bold tracking-widest uppercase py-5 rounded-2xl hover:bg-white hover:text-luxury-dark transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
                {!isSubmitting && <Send size={18} />}
              </button>

              {isSuccess && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center text-green-400 font-medium pt-4"
                >
                  Thank you! We'll get back to you shortly.
                </motion.p>
              )}
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
