/**
 * Fetches menu from Buddy House's public ordering API,
 * downloads item images to public/menu/, and writes src/data/menu.json
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = "https://app1.restolabs.com/";
const profileId = "1400252";
const menuDir = path.join(__dirname, "../public/menu");

async function post(pathname, body) {
  const res = await fetch(base + pathname, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

function pickImageUrl(item) {
  if (item.zoomed_image_url) return item.zoomed_image_url;
  if (item.image_set && item.image_url) return item.image_url;
  if (item.image_url) return item.image_url;
  return null;
}

function extFromContentType(type) {
  if (!type) return ".jpg";
  if (type.includes("png")) return ".png";
  if (type.includes("webp")) return ".webp";
  if (type.includes("gif")) return ".gif";
  return ".jpg";
}

async function downloadImage(url, destBase) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "BuddyHouseMenuScraper/1.0" },
    });
    if (!res.ok) return null;
    const ext = extFromContentType(res.headers.get("content-type"));
    const dest = destBase + ext;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    return `/menu/${path.basename(dest)}`;
  } catch {
    return null;
  }
}

async function mapPool(items, limit, fn) {
  const results = [];
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: limit }, () => worker()));
  return results;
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

fs.mkdirSync(menuDir, { recursive: true });

const categories = [];

for (const cat of location.menu) {
  const available = (cat.menu_item || []).filter((i) => i.item_availability === 1);
  const items = await mapPool(available, 6, async (i) => {
    const remoteUrl = pickImageUrl(i);
    let image = remoteUrl;
    if (remoteUrl) {
      const local = await downloadImage(
        remoteUrl,
        path.join(menuDir, String(i.id))
      );
      if (local) image = local;
    }
    return {
      id: i.id,
      name: i.title,
      description: i.description || "",
      price: Math.round(i.price * 100) / 100,
      image,
      imageRemote: remoteUrl,
    };
  });

  categories.push({
    id: cat.id,
    name: cat.title,
    image: cat.image_url,
    items: items.map(({ imageRemote: _, ...rest }) => rest),
  });
}

let existingContact = {};
const menuJsonPath = path.join(__dirname, "../src/data/menu.json");
if (fs.existsSync(menuJsonPath)) {
  try {
    const existing = JSON.parse(fs.readFileSync(menuJsonPath, "utf8"));
    existingContact = {
      phone: existing.restaurant?.phone,
      mapsUrl: existing.restaurant?.mapsUrl,
      hours: existing.restaurant?.hours,
    };
  } catch {
    /* ignore */
  }
}

const output = {
  restaurant: {
    name: location.title,
    logo: "/logo.jpg",
    address: location.address?.trim() || "2228 McAllister Ave, Port Coquitlam, BC",
    phone: existingContact.phone || "+16049418777",
    mapsUrl:
      existingContact.mapsUrl ||
      "https://www.google.com/maps/place/Buddy+House/@49.2616255,-122.7785468,17z",
    hours: existingContact.hours || [],
  },
  categories: categories.filter((c) => c.items.length > 0),
};

const withLocal = output.categories.reduce(
  (s, c) => s + c.items.filter((i) => i.image?.startsWith("/menu/")).length,
  0
);
const totalItems = output.categories.reduce((s, c) => s + c.items.length, 0);

const outPath = path.join(__dirname, "../src/data/menu.json");
fs.writeFileSync(outPath, JSON.stringify(output, null, 2));
console.log(
  `Wrote ${output.categories.length} categories, ${totalItems} items`
);
console.log(`Local images: ${withLocal}/${totalItems} in public/menu/`);
