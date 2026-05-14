export const PRODUCT_CATEGORIES = [
  "Sofas",
  "Beds",
  "Dining Tables",
  "Office Furniture",
  "Cupboards",
  "Wooden Bero",
  "Chairs",
  "TV Units",
  "Customized"
];

export const GALLERY_IMAGES = [
  { url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200", title: "Modern Green Sofa" },
  { url: "https://images.unsplash.com/photo-1505691938895-1758d7eaa511?auto=format&fit=crop&q=80&w=1200", title: "Minimalist Bed" },
  { url: "https://images.unsplash.com/photo-1530018607912-eff2df114fbe?auto=format&fit=crop&q=80&w=1200", title: "Luxury Dining Table" },
  { url: "https://images.unsplash.com/photo-1517705008128-361805f42e8a?auto=format&fit=crop&q=80&w=1200", title: "Executive Office Desk" },
  { url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=1200", title: "Contemporary Wardrobe" },
  { url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1200", title: "Velvet Armchair" }
];

export const DUMMY_PRODUCTS = [
  {
    id: "1",
    name: "Emerald Velvet Sofa",
    category: "Sofas",
    price: 129900,
    description: "Handcrafted velvet sofa with solid oak legs. Perfect for modern living rooms.",
    imageUrls: ["https://images.unsplash.com/photo-1550254478-ead40cd82477?auto=format&fit=crop&q=80&w=800"],
    woodType: "Teak Wood",
    isFeatured: true
  },
  {
    id: "2",
    name: "E.T.R King Bed",
    category: "Beds",
    price: 189900,
    description: "A grand bed fit for luxury. Features an upholstered headboard and premium mahogany finish.",
    imageUrls: ["https://images.unsplash.com/photo-1505693415958-40b368172c7e?auto=format&fit=crop&q=80&w=800"],
    woodType: "Rosewood",
    isFeatured: true
  },
  {
    id: "3",
    name: "Glass Top Dining Set",
    category: "Dining Tables",
    price: 85000,
    description: "6-seater dining set with tempered glass top and black metal finish.",
    imageUrls: ["https://images.unsplash.com/photo-1577145745729-097462799748?auto=format&fit=crop&q=80&w=800"],
    woodType: "Mahogany Wood",
    isFeatured: false
  },
  {
    id: "4",
    name: "Classic Wooden Cupboard",
    category: "Cupboards",
    price: 110000,
    description: "Traditional four-door wardrobe with sliding mirrors and ample storage space.",
    imageUrls: ["https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=800"],
    woodType: "Teak Wood",
    isFeatured: false
  }
];

export const REVIEWS = [
  {
    userName: "Jijo Alex",
    rating: 5,
    comment: "The quality of the furniture is exceptional. Highly recommend E.T.R Furniture!",
    userImage: "https://i.pravatar.cc/150?u=jijo"
  },
  {
    userName: "Sarah Parker",
    rating: 4,
    comment: "Beautiful designs and great customer service. The delivery was on time.",
    userImage: "https://i.pravatar.cc/150?u=sarah"
  }
];
