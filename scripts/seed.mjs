import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("MONGODB_URI is not set. Use: npm run seed");
  process.exit(1);
}

const menuPath = path.join(__dirname, "../src/data/menu.json");
const menu = JSON.parse(fs.readFileSync(menuPath, "utf8"));

const MenuSnapshotSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    restaurantName: String,
    categoryCount: Number,
    itemCount: Number,
    data: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

const OrderItemSchema = new mongoose.Schema(
  {
    productId: String,
    name: String,
    price: Number,
    quantity: Number,
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customerName: String,
    customerEmail: String,
    customerPhone: String,
    items: [OrderItemSchema],
    subtotal: Number,
    status: { type: String, enum: ["pending", "paid", "cancelled"] },
    pickupNotes: String,
    paidAt: Date,
  },
  { timestamps: true }
);

const MenuSnapshot =
  mongoose.models.MenuSnapshot ||
  mongoose.model("MenuSnapshot", MenuSnapshotSchema);
const Order =
  mongoose.models.Order || mongoose.model("Order", OrderSchema);

const itemCount = menu.categories.reduce((s, c) => s + c.items.length, 0);

await mongoose.connect(uri);

await MenuSnapshot.findOneAndUpdate(
  { key: "main" },
  {
    key: "main",
    restaurantName: menu.restaurant.name,
    categoryCount: menu.categories.length,
    itemCount,
    data: menu,
  },
  { upsert: true, new: true }
);

console.log(
  `Menu snapshot: ${menu.categories.length} categories, ${itemCount} items`
);

const existingOrders = await Order.countDocuments();
if (existingOrders === 0) {
  const sampleItem = menu.categories[0]?.items[0];
  const sampleItem2 = menu.categories[1]?.items[0];
  if (sampleItem && sampleItem2) {
    const now = new Date();
    await Order.insertMany([
      {
        orderNumber: "BH-SEED-0001",
        customerName: "Demo Customer",
        customerEmail: "demo@example.com",
        customerPhone: "+1 555 0100",
        items: [
          {
            productId: sampleItem.id,
            name: sampleItem.name,
            price: sampleItem.price,
            quantity: 2,
          },
        ],
        subtotal: sampleItem.price * 2,
        taxRate: 0.13,
        taxAmount: Math.round(sampleItem.price * 2 * 0.13 * 100) / 100,
        total:
          Math.round(sampleItem.price * 2 * 1.13 * 100) / 100,
        status: "paid",
        paidAt: now,
        pickupNotes: "Seed order for admin testing",
      },
      {
        orderNumber: "BH-SEED-0002",
        customerName: "Walk-in Test",
        customerEmail: "test@example.com",
        customerPhone: "+1 555 0101",
        items: [
          {
            productId: sampleItem2.id,
            name: sampleItem2.name,
            price: sampleItem2.price,
            quantity: 1,
          },
        ],
        subtotal: sampleItem2.price,
        taxRate: 0.13,
        taxAmount: Math.round(sampleItem2.price * 0.13 * 100) / 100,
        total: Math.round(sampleItem2.price * 1.13 * 100) / 100,
        status: "paid",
        paidAt: new Date(now.getTime() - 3600000),
      },
    ]);
    console.log("Inserted 2 sample paid orders (admin demo)");
  }
} else {
  console.log(`Orders collection already has ${existingOrders} document(s) — skipped demo orders`);
}

await mongoose.disconnect();
console.log("Seed finished.");
