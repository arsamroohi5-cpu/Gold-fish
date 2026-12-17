
// ARSAM SHOP Backend
// Node.js + Express

"use strict";

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_CODE = process.env.ADMIN_CODE || "2580";
const DATA_FILE = path.join(__dirname, "products.json");

app.use(express.json({ limit: "12mb" }));

// اتصال فرانت‌اند به بک‌اند (CORS)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,DELETE,OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type,x-admin-code"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// محصولات اولیه
const seedProducts = [
  {id:1,name:"هدفون بلوتوثی",category:"دیجیتال",price:850000,stock:12,description:"هدفون با طراحی مدرن",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",badge:"پرفروش"},
  {id:2,name:"ساعت هوشمند",category:"اکسسوری",price:1250000,stock:8,description:"ساعت هوشمند با طراحی زیبا",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",badge:"ویژه"},
  {id:3,name:"کفش ورزشی",category:"ورزشی",price:2100000,stock:6,description:"کفش مناسب استفاده روزمره",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",badge:"محبوب"},
  {id:4,name:"عینک آفتابی",category:"اکسسوری",price:650000,stock:10,description:"عینک با طراحی جذاب",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500",badge:"جدید"},
  {id:5,name:"تی‌شرت اسپرت",category:"پوشاک",price:490000,stock:15,description:"تی‌شرت مناسب استایل روزانه",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",badge:"جدید"},
  {id:6,name:"کوله پشتی",category:"پوشاک",price:980000,stock:7,description:"کوله مناسب استفاده روزانه",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",badge:"محبوب"},
  {id:7,name:"اسپیکر بلوتوثی",category:"دیجیتال",price:1150000,stock:9,description:"اسپیکر قابل حمل",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500",badge:"ویژه"},
  {id:8,name:"کفش روزمره",category:"ورزشی",price:1750000,stock:5,description:"کفش راحت و سبک",image:"https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=500",badge:"محبوب"}
];

// خواندن محصولات از فایل
function readProducts() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(seedProducts, null, 2),
        "utf8"
      );
      return seedProducts;
    }

    const parsed = JSON.parse(
      fs.readFileSync(DATA_FILE, "utf8")
    );

    return Array.isArray(parsed) ? parsed : seedProducts;

  } catch (error) {
    console.error("خطا در خواندن محصولات:", error.message);
    return seedProducts;
  }
}

// ذخیره محصولات
function writeProducts(items) {
  const tempFile = DATA_FILE + ".tmp";

  fs.writeFileSync(
    tempFile,
    JSON.stringify(items, null, 2),
    "utf8"
  );

  fs.renameSync(tempFile, DATA_FILE);
}

// بررسی رمز مدیریت
function adminOnly(req, res, next) {
  if (!ADMIN_CODE || req.get("x-admin-code") !== ADMIN_CODE) {
    return res.status(401).json({
      error: "رمز مدیریت معتبر نیست."
    });
  }

  next();
}

// اعتبارسنجی اطلاعات محصول
function validateProduct(body) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim();
  const price = Number(body.price);
  const stock = Number(body.stock);
  const image = String(body.image || "").trim();
  const badge = String(body.badge || "").trim();
  const description = String(body.description || "").trim();

  if (!name || name.length > 120) {
    return "نام محصول الزامی است و باید کمتر از ۱۲۰ نویسه باشد.";
  }

  if (!category || category.length > 80) {
    return "دسته‌بندی معتبر نیست.";
  }

  if (!Number.isSafeInteger(price) || price < 0) {
    return "قیمت باید عدد صحیح و غیرمنفی باشد.";
  }

  if (!Number.isSafeInteger(stock) || stock < 0) {
    return "موجودی باید عدد صحیح و غیرمنفی باشد.";
  }

  if (image.length > 10500000) {
    return "تصویر بیش از حد بزرگ است.";
  }

  if (
    image &&
    !/^https?:\/\//i.test(image) &&
    !/^data:image\/(jpeg|png|webp|gif);base64,/i.test(image)
  ) {
    return "آدرس تصویر معتبر نیست.";
  }

  if (badge.length > 50 || description.length > 1000) {
    return "توضیحات یا برچسب بیش از حد طولانی است.";
  }

  return null;
}

// صفحه اصلی API
app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "ARSAM SHOP API is running"
  });
});

// دریافت محصولات
app.get("/api/products", (req, res) => {
  res.json(readProducts());
});

// افزودن محصول
app.post("/api/products", adminOnly, (req, res) => {
  const error = validateProduct(req.body || {});

  if (error) {
    return res.status(400).json({ error });
  }

  const products = readProducts();

  const id =
    products.reduce(
      (max, p) => Math.max(max, Number(p.id) || 0),
      0
    ) + 1;

  const item = {
    id,
    name: String(req.body.name).trim(),
    category: String(req.body.category).trim(),
    price: Number(req.body.price),
    stock: Number(req.body.stock),
    description: String(req.body.description || "").trim(),
    image: String(req.body.image || "").trim(),
    badge: String(req.body.badge || "").trim()
  };

  products.unshift(item);

  try {
    writeProducts(products);
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({
      error: "ذخیره محصول روی سرور ناموفق بود."
    });
  }
});

// ویرایش محصول
app.put("/api/products/:id", adminOnly, (req, res) => {
  const error = validateProduct(req.body || {});

  if (error) {
    return res.status(400).json({ error });
  }

  const products = readProducts();
  const id = Number(req.params.id);

  const index = products.findIndex(
    p => Number(p.id) === id
  );

  if (index < 0) {
    return res.status(404).json({
      error: "محصول پیدا نشد."
    });
  }

  products[index] = {
    id,
    name: String(req.body.name).trim(),
    category: String(req.body.category).trim(),
    price: Number(req.body.price),
    stock: Number(req.body.stock),
    description: String(req.body.description || "").trim(),
    image: String(req.body.image || "").trim(),
    badge: String(req.body.badge || "").trim()
  };

  try {
    writeProducts(products);
    res.json(products[index]);
  } catch (error) {
    res.status(500).json({
      error: "ویرایش محصول روی سرور ناموفق بود."
    });
  }
});

// حذف محصول
app.delete("/api/products/:id", adminOnly, (req, res) => {
  const products = readProducts();
  const id = Number(req.params.id);

  const filtered = products.filter(
    p => Number(p.id) !== id
  );

  if (filtered.length === products.length) {
    return res.status(404).json({
      error: "محصول پیدا نشد."
    });
  }

  try {
    writeProducts(filtered);

    res.json({
      ok: true,
      deletedId: id
    });

  } catch (error) {
    res.status(500).json({
      error: "حذف محصول از سرور ناموفق بود."
    });
  }
});

// مدیریت خطاها
app.use((err, req, res, next) => {
  console.error(err);

  res.status(400).json({
    error: "درخواست نامعتبر یا بیش از حد بزرگ است."
  });
});

// اجرای سرور
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `ARSAM SHOP API running on http://127.0.0.1:${PORT}`
  );
});
