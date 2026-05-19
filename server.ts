import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import * as cheerio from "cheerio";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import https from "https";

dotenv.config();

const app = express();
const PORT = 3000;

// Create an https agent that ignores certificate errors
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

app.use(express.json({ limit: '10mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes

// 1. Fetch Sitemap and extract URLs
app.post("/api/parse-sitemap", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "Sitemap URL is required" });

  try {
    const response = await axios.get(url, { 
      timeout: 30000,
      httpsAgent,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    const $ = cheerio.load(response.data, { xmlMode: true });
    const urls: string[] = [];
    
    $('loc').each((i, el) => {
      urls.push($(el).text().trim());
    });

    if (urls.length === 0) {
      // Try parsing as a regular XML
      $('url loc').each((i, el) => {
        urls.push($(el).text().trim());
      });
    }

    res.json({ urls });
  } catch (error: any) {
    console.error("Sitemap error:", error.message);
    res.status(500).json({ error: "Failed to parse sitemap: " + error.message });
  }
});

// 2. Batch scrape H1s
app.post("/api/batch-scrape-h1", async (req, res) => {
  const { urls } = req.body;
  if (!urls || !Array.isArray(urls)) return res.status(400).json({ error: "URLs array is required" });

  const results: { url: string; h1: string | null; snippet: string | null; error?: string }[] = [];
  
  // Scrape with concurrency limit (e.g., 5 at a time)
  const concurrency = 5;
  for (let i = 0; i < urls.length; i += concurrency) {
    const chunk = urls.slice(i, i + concurrency);
    const chunkPromises = chunk.map(async (url) => {
      try {
        const response = await axios.get(url, { 
          timeout: 15000,
          httpsAgent,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });
        const $ = cheerio.load(response.data);
        const h1 = $("h1").first().text().trim() || null;
        
        // Extract a snippet of the page text (excluding scripts/styles)
        $('script, style, nav, footer, header').remove();
        const snippet = $('body').text().replace(/\s\s+/g, ' ').trim().slice(0, 3000) || null;
        
        return { url, h1, snippet };
      } catch (error: any) {
        return { url, h1: null, snippet: null, error: error.message };
      }
    });
    
    const chunkResults = await Promise.all(chunkPromises);
    results.push(...chunkResults);
  }

  res.json({ results });
});

// 3. Generate Tag via Gemini
app.post("/api/generate-tags", async (req, res) => {
  const { h1, url, snippet, model } = req.body;
  if (!h1) return res.status(400).json({ error: "H1 title is required" });

  const modelName = model || "gemini-3-flash-preview";

  try {
    const prompt = `
      You are a World-Class Travel Researcher and SEO Architect specializing in the Iranian market.
      Your mission is to perform LIVE RESEARCH for the following tour and generate the most accurate, 
      up-to-date, and professional tags based on verified online data.

      Target Data Source: ${url}
      Tour Title (H1): ${h1}
      Page Content: ${snippet || "No description provided"}

      CORE MANDATE:
      1. RESEARCH PERSONA: Act as a meticulous researcher. Search for live data regarding flight routes, visa rules, and current 1405 SH (2026/2027 AD) economic conditions in Iran.
      2. TAG FREQUENCY LOGIC: Each tag must be shared across 2 to 500 pages. 
         - NOT TOO SPECIFIC: Avoid tags like "Hotel X on May 15th".
         - NOT TOO GENERAL: Avoid tags like "Travel" or "Tour".
      3. ACCURACY: Data must be 100% accurate and verified against real-world tourism facts for the specified destination.
      4. CATEGORIES: You MUST provide tags for all 13 categories listed below.

      TAG CATEGORIES (Output in Persian):
      1. geographic: Continent, Region, Country, Area, Province, City, Coastal/Mountainous status, nearby cities (within 100km).
      2. temporal: Persian month/season (1405 SH), Tourism Season (Peak/Shoulder/Off), Holidays (Nawruz, Eids, etc.), duration.
      3. flights: Origin/Dest airports, Active Airlines on this route (RESEARCH THIS), Direct/Transit, Fly time, Charter/Systemic.
      4. tourism_type: Beach, Cultural, Nature, Urban, Adventure, Health, Shopping, Religious, Food, Cruise, Luxury, Budget.
      5. activities: Swimming, Diving, Waterpark, Hiking, Biking, Paragliding, Museum, Historical sites, Local Bazaar, Spa, Nightlife, Desert tour.
      6. audience: Families, Couples, Honeymoon, Solo, Seniors, Kids, Teens, Youth, First-timers.
      7. accommodation: Type (Resort/Boutique/Villa), Star rating, All-Inclusive/BB/HB, Beachfront/CityCenter, Kid-friendly features.
      8. visa_admin: Requirement (Yes/No), Type (Arrival/E-Visa/Sticker), Difficulty level.
      9. budget: Range (Lux/Mid/Budget) based on 1405 SH Iran economy, Unit of currency, daily cost estimate.
      10. weather: Climate type, Temperature/Rainfall range for the month, Humidity, Safety concerns (Monsoon/Storm).
      11. cultural: Language, Religion, Cultural similarity to Iran, Halal food quality, Time difference from Tehran.
      12. security: SafetyLevel, Vaccine requirements.
      13. transport: Train/Bus/Flight options, Main terminals/stations.

      SCHEMA RULES:
      - Language: Persian.
      - Each Category (e.g. geographic, temporal) MUST be an object containing a "tags" array.
      - Each tag object: { "val": "Tag Name", "reason": "Short research-based logic" }.
      - For "geographic", you can also include a "category" field for each tag if needed.
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 5000,
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }],
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            geographic: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { 
                      val: { type: Type.STRING }, 
                      category: { type: Type.STRING, description: "Sub-category like 'Continent' or 'Nearby'" },
                      reason: { type: Type.STRING } 
                    }, 
                    required: ["val", "category", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            temporal: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            flights: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            tourism_type: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            activities: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            audience: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            accommodation: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            visa_admin: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            budget: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            weather: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            cultural: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            security: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            },
            transport: {
              type: Type.OBJECT,
              properties: {
                tags: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.OBJECT, 
                    properties: { val: { type: Type.STRING }, reason: { type: Type.STRING } }, 
                    required: ["val", "reason"] 
                  } 
                }
              },
              required: ["tags"]
            }
          },
          required: [
            "geographic", "temporal", "flights", "tourism_type", "activities", 
            "audience", "accommodation", "visa_admin", "budget", "weather", 
            "cultural", "security", "transport"
          ]
        }
      }
    });

    if (!response.text) {
        throw new Error("AI پاسخ خالی ارسال کرد. لطفا دوباره تلاش کنید.");
    }

    const data = JSON.parse(response.text);
    res.json(data);
  } catch (error: any) {
    console.error("Gemini error details:", {
      message: error.message,
      status: error.status,
      stack: error.stack,
      response: error.response?.data
    });
    const isQuota = error.status === 429 || (error.message && (error.message.includes("429") || error.message.includes("RESOURCE_EXHAUSTED")));
    const isUnavailable = error.status === 503 || (error.message && (error.message.includes("503") || error.message.includes("UNAVAILABLE")));

    if (isQuota || isUnavailable) {
      let retryAfter = 60;
      let detailedMessage = isUnavailable 
        ? "مدل در حال حاضر ترافیک بالایی دارد (503). لطفا کمی بعد تلاش کنید." 
        : "محدودیت تعداد درخواست هوش مصنوعی (Quota Exceeded).";
      
      try {
        const match = error.message.match(/\{.*\}/s);
        if (match) {
          const errorBody = JSON.parse(match[0]);
          if (errorBody.error?.message) {
            detailedMessage = errorBody.error.message;
          }
          const retryInfo = errorBody.error?.details?.find((d: any) => d['@type'] === 'type.googleapis.com/google.rpc.RetryInfo');
          if (retryInfo?.retryDelay) {
            retryAfter = Math.ceil(parseFloat(retryInfo.retryDelay.replace('s', ''))) || 60;
          }
        }
      } catch (e) {
        console.error("Failed to parse Gemini error JSON:", e);
      }

      return res.status(429).json({ 
        error: detailedMessage,
        retryAfter,
        model: modelName,
        isQuotaError: true
      });
    }
    res.status(500).json({ error: "خطای پردازش هوش مصنوعی: " + (error.message || "Unknown error") });
  }
});

// 4. Check Quota / Model Status
app.get("/api/check-quota", async (req, res) => {
  const modelsToTest = [
    "gemini-3.1-pro-preview",
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite-preview",
  ];
  const results = [];

  for (const modelName of modelsToTest) {
    try {
      await ai.models.generateContent({
        model: modelName,
        contents: [{ role: 'user', parts: [{ text: 'hi' }] }],
        config: { maxOutputTokens: 1 }
      });
      
      results.push({
        model: modelName,
        status: "available",
        message: "سرویس فعال",
        limitInfo: modelName.includes("pro") ? "سهمیه Pro (سنگین)" : "سهمیه Flash (سریع)"
      });
    } catch (error: any) {
      console.error(`Quota check result for ${modelName}:`, error.message);
      const errStr = JSON.stringify(error).toLowerCase();
      const isQuota = error.message?.includes("429") || 
                     error.message?.includes("RESOURCE_EXHAUSTED") || 
                     error.status === 429 ||
                     errStr.includes("429") ||
                     errStr.includes("quota");

      const isNotFound = error.message?.includes("404") || 
                        error.message?.includes("not found") || 
                        errStr.includes("not_found") || 
                        errStr.includes("not supported");
                     
      results.push({
        model: modelName,
        status: isQuota ? "exhausted" : isNotFound ? "unsupported" : "error",
        message: isQuota ? "اتمام سهمیه" : isNotFound ? "مدل ناموجود" : "خطای اتصال",
        error: error.message,
        limitInfo: isQuota ? "سهمیه محدود است" : isNotFound ? "در این نسخه در دسترس نیست" : "خطای فنی"
      });
    }
  }
  res.json({ models: results });
});

// Vite Middleware & Production setup
async function startServer() {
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
