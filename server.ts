import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini API Proxy for Recommendations
  app.post("/api/ai/recommend", async (req, res) => {
    try {
      const { currentProduct, allProducts } = req.body;
      
      const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY!,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      const systemInstruction = `You are a furniture expert. Given a current product and a list of alternative products, suggest exactly 3 similar or complementary products. 
      Consider category, wood type, style, and description.
      Return the product IDs of the 3 recommendations.`;

      const prompt = `Current Product: ${JSON.stringify(currentProduct)}
      Available Products: ${JSON.stringify(allProducts.filter((p: any) => p.id !== currentProduct.id).map((p: any) => ({ id: p.id, name: p.name, category: p.category, woodType: p.woodType, description: p.description })))}
      
      Suggest 3 similar products.`;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of recommended product IDs"
              },
              reasoning: {
                type: Type.STRING,
                description: "A brief reason why these were suggested"
              }
            },
            required: ["recommendations"]
          }
        }
      });
      
      const data = JSON.parse(result.text);
      res.json(data);
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to fetch recommendation" });
    }
  });

  // Enquiry Notification
  app.post("/api/notify-enquiry", async (req, res) => {
    const { name, email, phone, message, enquiryId } = req.body;
    console.log(`[NOTIFICATION] New enquiry from ${name} (${email}). ID: ${enquiryId}`);
    // In a real app, you'd use nodemailer or SendGrid here
    // For now, we simulate success
    res.json({ success: true, message: "Shop notified via email" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
