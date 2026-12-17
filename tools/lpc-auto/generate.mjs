import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "../lpc-upstream/node_modules/playwright/index.mjs";

const root = process.cwd();
const generatorDir = path.join(root, "tools/lpc-upstream");
const outputDir = path.join(root, "generated/lpc");
const base = "sex=male&body=Body_Color_{skin}&head=Human_Male_{skin}&hair={hair}&jacket=Iverness_cloak_black&legs=Long_Pants_{pants}&shoes=Revised_Shoes_bluegray&weapon=Longsword_longsword";

const characters = [
  { id: "01", skin: "light",  hair: "Natural_violet", pants: "orange" },
  { id: "02", skin: "amber",  hair: "Bob_black",      pants: "navy" },
  { id: "03", skin: "olive",  hair: "Braid_blonde",   pants: "tan" },
  { id: "04", skin: "taupe",  hair: "Spiked_red",     pants: "gray" },
  { id: "05", skin: "bronze", hair: "Long_blue",      pants: "green" },
  { id: "06", skin: "brown",  hair: "Plain_white",    pants: "bluegray" },
  { id: "07", skin: "black",  hair: "Cowlick_orange", pants: "red" },
  { id: "08", skin: "light",  hair: "Natural_purple", pants: "black" },
  { id: "09", skin: "amber",  hair: "Bob_gray",       pants: "yellow" },
  { id: "10", skin: "olive",  hair: "Braid_dark_brown", pants: "purple" }
];

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const manifest = [];
const hashes = new Set();

try {
  for (const character of characters) {
    const selectionHash = base
      .replaceAll("{skin}", character.skin)
      .replace("{hair}", character.hair)
      .replace("{pants}", character.pants);
    const url = "http://127.0.0.1:4173/#" + selectionHash;
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

    page.on("console", msg => {
      if (msg.type() === "error" || msg.type() === "warning") {
        console.error("[" + character.id + "] [browser]", msg.text());
      }
    });
    page.on("response", response => {
      if (response.status() >= 400) {
        console.error("[" + character.id + "] HTTP " + response.status() + " " + response.url());
      }
    });
    page.on("pageerror", error => console.error("[" + character.id + "] [pageerror]", error.message));

    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForFunction(
        () => typeof window.__LPC_waitCatalogAllReady === "function",
        null,
        { timeout: 120000 }
      );
      await page.evaluate(() => window.__LPC_waitCatalogAllReady());
      await page.waitForFunction(() => {
        const renderer = window.canvasRenderer;
        if (!renderer || !renderer.canvas || !renderer.drawCalls || !renderer.drawCalls.length) return false;
        const canvas = renderer.canvas;
        if (!canvas.width || !canvas.height) return false;
        const ctx = canvas.getContext("2d");
        if (!ctx) return false;
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let alpha = 3; alpha < pixels.length; alpha += 4) {
          if (pixels[alpha] > 0) return true;
        }
        return false;
      }, null, { timeout: 180000 });

      const png = await page.evaluate(() => {
        const canvas = window.canvasRenderer.canvas;
        return {
          data: canvas.toDataURL("image/png").split(",")[1],
          width: canvas.width,
          height: canvas.height,
          drawCalls: window.canvasRenderer.drawCalls.length
        };
      });
      if (png.width !== 1536 || png.height !== 5760) {
        throw new Error("Unexpected sheet dimensions for character " + character.id + ": " + png.width + "x" + png.height);
      }
      if (png.drawCalls < 80) {
        throw new Error("Incomplete character " + character.id + ": only " + png.drawCalls + " draw calls; expected at least 80.");
      }
      const bytes = Buffer.from(png.data, "base64");
      const digest = createHash("sha256").update(bytes).digest("hex");
      hashes.add(digest);
      const filename = "character-" + character.id + ".png";
      fs.writeFileSync(path.join(outputDir, filename), bytes);
      manifest.push({
        id: character.id,
        filename: filename,
        selection: character,
        selectionHash: selectionHash,
        width: png.width,
        height: png.height,
        drawCalls: png.drawCalls,
        sha256: digest
      });
      console.log("Generated complete " + filename + ": " + png.width + "x" + png.height + "; draw calls=" + png.drawCalls + "; sha256=" + digest);
    } finally {
      await page.close();
    }
  }

  if (manifest.length !== 10) throw new Error("Expected 10 characters, generated " + manifest.length + ".");
  if (hashes.size !== 10) throw new Error("Expected 10 unique character sheets, got " + hashes.size + ".");

  const credits = path.join(generatorDir, "CREDITS.csv");
  if (!fs.existsSync(credits)) throw new Error("Official CREDITS.csv was not generated by the upstream build.");
  fs.copyFileSync(credits, path.join(outputDir, "CREDITS.csv"));
  fs.writeFileSync(path.join(outputDir, "characters.json"), JSON.stringify(manifest, null, 2) + "\n");
  fs.writeFileSync(path.join(outputDir, "generation.txt"), [
    "10 complete characters generated by the official Liberated Pixel Cup Universal LPC Spritesheet Character Generator.",
    "The set combines seven official hairstyles (Natural, Bob, Braid, Spiked, Long, Plain, Cowlick), verified skin/hair/cloth palettes, and shared official cloak, shoes and longsword layers.",
    "Every character passed the renderer completeness check (at least 80 draw calls) and has a unique SHA-256.",
    "Walk animation uses official LPC walk rows: north=7, west=8, south=9, east=10 (64px frames).",
    "Source: https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator",
    "See CREDITS.csv for upstream artwork credits and licenses."
  ].join("\n") + "\n");
  console.log("Completed " + manifest.length + " complete characters (" + hashes.size + " unique sprite sheets).");
} finally {
  await browser.close();
}
