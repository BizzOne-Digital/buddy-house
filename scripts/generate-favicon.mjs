import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logo = path.join(__dirname, "../public/logo.jpg");
const appDir = path.join(__dirname, "../src/app");
const publicDir = path.join(__dirname, "../public");

await sharp(logo)
  .resize(32, 32, { fit: "cover" })
  .png()
  .toFile(path.join(appDir, "icon.png"));

await sharp(logo)
  .resize(180, 180, { fit: "cover" })
  .png()
  .toFile(path.join(appDir, "apple-icon.png"));

await sharp(logo)
  .resize(48, 48, { fit: "cover" })
  .png()
  .toFile(path.join(publicDir, "favicon.png"));

console.log("Favicons generated: src/app/icon.png, apple-icon.png, public/favicon.png");
