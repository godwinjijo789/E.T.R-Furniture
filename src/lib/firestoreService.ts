import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  getDoc
} from "firebase/firestore";
import { db } from "./firebase";

export interface Product {
  id?: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrls: string[];
  woodType?: string;
  isFeatured: boolean;
  createdAt?: any;
}

export interface Enquiry {
  id?: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  productId?: string;
  status: "new" | "read" | "responded";
  isRead: boolean;
  createdAt: any;
}

export interface Review {
  id?: string;
  userName: string;
  userImage: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  productId?: string;
  createdAt: any;
}

export interface Settings {
  id?: string;
  workingHours: string;
  address: string;
  phone: string;
  email: string;
  mapEmbedUrl?: string; // Optional: let user paste direct iframe src
  latitude?: number;
  longitude?: number;
}

// Products
export const getProducts = async (category?: string) => {
  const productsRef = collection(db, "products");
  let q = query(productsRef, orderBy("createdAt", "desc"));
  
  if (category && category !== "All") {
    q = query(productsRef, where("category", "==", category), orderBy("createdAt", "desc"));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
};

export const getFeaturedProducts = async () => {
  const productsRef = collection(db, "products");
  const q = query(productsRef, where("isFeatured", "==", true), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
};

export const addProduct = async (product: Omit<Product, "id">) => {
  return await addDoc(collection(db, "products"), {
    ...product,
    createdAt: serverTimestamp()
  });
};

export const updateProduct = async (id: string, product: Partial<Product>) => {
  const productRef = doc(db, "products", id);
  return await updateDoc(productRef, product);
};

export const deleteProduct = async (id: string) => {
  const productRef = doc(db, "products", id);
  return await deleteDoc(productRef);
};

export const getProductById = async (id: string) => {
  const productRef = doc(db, "products", id);
  const snapshot = await getDoc(productRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() } as Product;
  }
  return null;
};

// Settings
export const getSettings = async () => {
  const settingsDoc = doc(db, "site", "config");
  const snapshot = await getDoc(settingsDoc);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() } as Settings;
  }
  return null;
};

export const updateSettings = async (settings: Partial<Settings>) => {
  const settingsDoc = doc(db, "site", "config");
  const snapshot = await getDoc(settingsDoc);
  if (snapshot.exists()) {
    return await updateDoc(settingsDoc, settings);
  } else {
    // If not exists (first time), using setDoc from the top level import or imported here
    const { setDoc } = await import("firebase/firestore");
    return await setDoc(settingsDoc, settings);
  }
};

// Enquiries
export const addEnquiry = async (enquiry: Omit<Enquiry, "id" | "createdAt" | "isRead">) => {
  const docRef = await addDoc(collection(db, "enquiries"), {
    ...enquiry,
    isRead: false,
    createdAt: serverTimestamp()
  });

  // Notify server to send email (simulated)
  try {
    await fetch("/api/notify-enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, enquiryId: docRef.id })
    });
  } catch (e) {
    console.error("Notification failed:", e);
  }

  return docRef;
};

export const getEnquiries = async () => {
  const q = query(collection(db, "enquiries"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Enquiry));
};

export const updateEnquiry = async (id: string, enquiry: Partial<Enquiry>) => {
  const enquiryRef = doc(db, "enquiries", id);
  return await updateDoc(enquiryRef, enquiry);
};

export const deleteEnquiry = async (id: string) => {
  const enquiryRef = doc(db, "enquiries", id);
  return await deleteDoc(enquiryRef);
};

// Reviews
export const getReviews = async (onlyApproved = true, productId?: string) => {
  const reviewsRef = collection(db, "reviews");
  let q = query(reviewsRef, orderBy("createdAt", "desc"));
  
  if (onlyApproved && productId) {
    q = query(reviewsRef, where("isApproved", "==", true), where("productId", "==", productId), orderBy("createdAt", "desc"));
  } else if (onlyApproved) {
    q = query(reviewsRef, where("isApproved", "==", true), orderBy("createdAt", "desc"));
  } else if (productId) {
    q = query(reviewsRef, where("productId", "==", productId), orderBy("createdAt", "desc"));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
};

export const addReview = async (review: Omit<Review, "id" | "createdAt">) => {
  return await addDoc(collection(db, "reviews"), {
    ...review,
    createdAt: serverTimestamp()
  });
};

export const updateReview = async (id: string, review: Partial<Review>) => {
  const reviewRef = doc(db, "reviews", id);
  return await updateDoc(reviewRef, review);
};

export const deleteReview = async (id: string) => {
  const reviewRef = doc(db, "reviews", id);
  return await deleteDoc(reviewRef);
};
