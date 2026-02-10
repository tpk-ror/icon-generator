import { GoogleGenAI } from "@google/genai";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ---------------------------------------------------------------------------
// Read GEMINI_API_KEY from .env (no dotenv dependency)
// ---------------------------------------------------------------------------
function loadApiKey() {
  const envPath = resolve(ROOT, ".env");
  let content;
  try {
    content = readFileSync(envPath, "utf-8");
  } catch {
    console.error("Missing .env file. Copy .env.example → .env and add your API key.");
    process.exit(1);
  }

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#") || !trimmed) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (key === "GEMINI_API_KEY") return value;
  }

  console.error("GEMINI_API_KEY not found in .env file.");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Image prompts
// ---------------------------------------------------------------------------
const BASE_PROMPT =
  "A sleek, modern hero banner for a developer tool called 'Icon Generator'. " +
  "The banner shows a single app icon being transformed into a grid of platform-specific icons " +
  "(iOS, Android, macOS, Windows, Web) in various sizes. Clean, minimal design with subtle gradients. " +
  "No text or typography — visual only. 16:9 aspect ratio.";

const variants = [
  {
    name: "hero-dark",
    prompt: `${BASE_PROMPT} Dark background (#0a0a0a) with soft glowing edges and cool blue-purple accent lighting.`,
  },
  {
    name: "hero-light",
    prompt: `${BASE_PROMPT} Light background (#fafafa) with soft shadows and warm accent colors.`,
  },
];

// ---------------------------------------------------------------------------
// Generate images
// ---------------------------------------------------------------------------
async function main() {
  const apiKey = loadApiKey();
  const ai = new GoogleGenAI({ apiKey });

  const assetsDir = resolve(ROOT, "assets");
  mkdirSync(assetsDir, { recursive: true });

  for (const { name, prompt } of variants) {
    console.log(`Generating ${name}…`);

    const response = await ai.models.generateImages({
      model: "imagen-3.0-generate-002",
      prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: "16:9",
      },
    });

    const image = response.generatedImages?.[0];
    if (!image?.image?.imageBytes) {
      console.error(`Failed to generate ${name} — no image data returned.`);
      process.exit(1);
    }

    const outPath = resolve(assetsDir, `${name}.png`);
    writeFileSync(outPath, Buffer.from(image.image.imageBytes, "base64"));
    console.log(`  → ${outPath}`);
  }

  console.log("\nDone! Hero images saved to assets/");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
