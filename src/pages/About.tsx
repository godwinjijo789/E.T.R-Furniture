import { motion } from "motion/react";
import { CheckCircle, Award, Clock, Heart } from "lucide-react";

export default function About() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-32 pb-24"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center mb-32">
          <div className="relative">
             <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              className="aspect-[4/5] rounded-[60px] overflow-hidden"
            >
              <img
                src="https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&q=80&w=1200"
                alt="Showroom"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div className="absolute -bottom-12 lg:-left-12 bg-white p-12 rounded-[40px] shadow-2xl max-w-sm hidden md:block">
              <h3 className="text-3xl font-serif mb-4">Our Mission</h3>
              <p className="text-luxury-dark/60 text-sm leading-relaxed">
                To create living spaces that inspire joy, comfort, and a sense of pride for every homeowner.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <span className="text-luxury-gold font-bold tracking-[0.2em] uppercase text-sm">Our Legacy</span>
            <h1 className="text-5xl md:text-7xl font-serif">A Journey of <br /><span className="italic">Excellence</span></h1>
            <p className="text-luxury-dark/60 text-lg leading-relaxed">
              Founded in 1995, E.T.R Furniture began as a small family-owned workshop dedicated to the art of fine woodworking. Today, we stand as one of the premier furniture destinations, known for our commitment to quality, innovation, and client satisfaction.
            </p>
            <p className="text-luxury-dark/60 text-lg leading-relaxed">
              Every piece in our collection is a testament to our passion for design. We collaborate with world-class craftsmen and use only premium materials to ensure that your furniture isn't just a purchase, but a lifelong investment.
            </p>

            <div className="grid grid-cols-2 gap-12 pt-8 border-t border-luxury-dark/5">
              {[
                { label: "Founded", value: "1995" },
                { label: "Products", value: "5000+" },
                { label: "Customers", value: "10k+" },
                { label: "Stores", value: "12" }
              ].map((stat, i) => (
                <div key={i}>
                  <p className="text-4xl font-serif text-luxury-gold">{stat.value}</p>
                  <p className="text-xs uppercase tracking-widest font-bold opacity-40">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-luxury-dark rounded-[60px] p-16 md:p-24 text-white">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-serif mb-8">Why Choose E.T.R?</h2>
            <p className="text-white/50">Experience the E.T.R difference with our comprehensive approach to home furnishing.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Award, title: "Premium Quality", desc: "Sourced from the best materials around the globe." },
              { icon: CheckCircle, title: "Expert Craft", desc: "Hand-finished by master artisans." },
              { icon: Clock, title: "Fast Delivery", desc: "Reliable logistics to get your pieces home safely." },
              { icon: Heart, title: "Client First", desc: "Personalized support and tailored recommendations." }
            ].map((feature, i) => (
              <div key={i} className="text-center p-8 bg-white/5 rounded-3xl border border-white/10">
                <feature.icon className="mx-auto text-luxury-gold mb-6" size={40} />
                <h4 className="font-serif text-2xl mb-4">{feature.title}</h4>
                <p className="text-sm text-white/40 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
