/**
 * Fetches menu from Buddy House's public ordering API and writes src/data/menu.json
 * Run from project root: node scripts/scrape-menu.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = "https://app1.restolabs.com/";
const profileId = "1400252";

async function post(pathname, body) {
  const res = await fetch(base + pathname, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

const common = {
  profile_id: profileId,
  api_key: "bypass",
  language: "en",
  app_version: "3.0.0",
};

const profile = await post("api/profile", {
  ...common,
  customize_data: false,
});

const location = profile.response?.location?.[0];
if (!location?.menu) {
  console.error("Could not load menu", profile);
  process.exit(1);
}

const categories = location.menu.map((cat) => ({
  id: cat.id,
  name: cat.title,
  image: cat.image_url,
  items: (cat.menu_item || [])
    .filter((i) => i.item_availability === 1)
    .map((i) => ({
      id: i.id,
      name: i.title,
      description: i.description || "",
      price: Math.round(i.price * 100) / 100,
      image: i.image_set ? i.image_url : null,
    })),
}));

const output = {
  restaurant: {
    name: location.title,
    logo: location.image_url,
    address: location.address || "",
  },
  categories: categories.filter((c) => c.items.length > 0),
};

const outPath = path.join(__dirname, "../src/data/menu.json");
fs.writeFileSync(outPath, JSON.stringify(output, null, 2));
console.log(
  `Wrote ${output.categories.length} categories,`,
  output.categories.reduce((s, c) => s + c.items.length, 0),
  "items to",
  outPath
);
