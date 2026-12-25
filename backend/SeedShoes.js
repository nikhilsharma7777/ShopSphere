const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const Product = require("./models/Product");

const footwearCatalog = [
  // ==========================================
  // 1. RUNNING (10 Unique Pairs)
  // ==========================================
  {
    name: "Nike Air Max",
    brand: "Nike",
    category: "Running",
    price: 8495,
    stock: 20,
    color: "Crimson Red/White",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Lightweight responsive cushioning built for daily road miles.",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Adidas Ultraboost Light",
    brand: "Adidas",
    category: "Running",
    price: 11999,
    stock: 15,
    color: "Cloud White/Core Black",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "High-energy return Boost midsole with breathable Primeknit upper.",
    images: [
      "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Puma Velocity Nitro 3",
    brand: "Puma",
    category: "Running",
    price: 7999,
    stock: 18,
    color: "White/Electric Lime",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Nitrogen-infused foam delivers effortless bounce and PUMAGRIP traction.",
    images: [
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Asics Gel-Kayano 30",
    brand: "Asics",
    category: "Running",
    price: 12999,
    stock: 12,
    color: "Glacier Grey/Blue",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "4D Guidance System stability trainer engineered for long-distance support.",
    images: [
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Nike Zoom Pegasus 41",
    brand: "Nike",
    category: "Running",
    price: 9695,
    stock: 22,
    color: "Volt Green/Black",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Dual Air Zoom units paired with ReactX foam for snappy everyday runs.",
    images: [
      "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Adidas Adizero SL2",
    brand: "Adidas",
    category: "Running",
    price: 8999,
    stock: 14,
    color: "Solar Red/White",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "Lightstrike Pro core built for tempo workouts and half-marathon speed.",
    images: [
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "New Balance Fresh Foam 1080v13",
    brand: "New Balance",
    category: "Running",
    price: 13499,
    stock: 10,
    color: "Navy/Silver",
    gender: "Unisex",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Plush Fresh Foam X cushioning for maximum comfort on recovery runs.",
    images: [
      "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Asics Novablast 4",
    brand: "Asics",
    category: "Running",
    price: 10999,
    stock: 16,
    color: "Coral/White",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "Trampoline-inspired outsole geometry with FF BLAST PLUS ECO foam.",
    images: [
      "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Reebok Floatride Energy 5",
    brand: "Reebok",
    category: "Running",
    price: 6999,
    stock: 19,
    color: "Cobalt Blue/White",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Light, durable Floatride Energy foam with midfoot torsional plate.",
    images: [
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Skechers Max Cushioning Elite",
    brand: "Skechers",
    category: "Running",
    price: 6499,
    stock: 25,
    color: "Charcoal/Teal",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description: "ULTRA GO cushioned platform with Air-Cooled Goga Mat insole.",
    images: [
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80",
    ],
  },

  // ==========================================
  // 2. SNEAKERS (10 Unique Pairs)
  // ==========================================
  {
    name: "New Balance 574 Classic",
    brand: "New Balance",
    category: "Sneakers",
    price: 6999,
    stock: 24,
    color: "Grey/Navy",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Iconic suede and mesh retro runner with ENCAP midsole support.",
    images: [
      "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Converse Chuck Taylor All Star High",
    brand: "Converse",
    category: "Sneakers",
    price: 4499,
    stock: 30,
    color: "Optical White",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description: "Timeless high-top canvas sneaker with OrthoLite cushioning.",
    images: [
      "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Vans Old Skool Skate",
    brand: "Vans",
    category: "Sneakers",
    price: 4999,
    stock: 22,
    color: "Black/White",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Classic sidestripe suede and canvas low-top with signature waffle sole.",
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Nike Air Force 1 '07",
    brand: "Nike",
    category: "Sneakers",
    price: 7495,
    stock: 20,
    color: "Triple White",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description: "Crisp leather overlays with heritage Nike Air cushioning.",
    images: [
      "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Adidas Samba OG",
    brand: "Adidas",
    category: "Sneakers",
    price: 8999,
    stock: 15,
    color: "Cloud White/Core Black",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Full-grain leather upper with suede T-toe and classic gum rubber sole.",
    images: [
      "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Puma Palermo Leather",
    brand: "Puma",
    category: "Sneakers",
    price: 5999,
    stock: 18,
    color: "Emerald Green/White",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "80s terrace classic with T-toe construction and signature foil branding.",
    images: [
      "https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Nike Dunk Low Retro",
    brand: "Nike",
    category: "Sneakers",
    price: 8295,
    stock: 14,
    color: "Panda Black/White",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "80s basketball icon featuring padded low-cut collar and bold color-blocking.",
    images: [
      "https://images.unsplash.com/photo-1597045566677-8cf032ed6634?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Converse Run Star Hike Platform",
    brand: "Converse",
    category: "Sneakers",
    price: 6499,
    stock: 16,
    color: "Black/Gum",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "Chunky sawtooth platform outsole reimagining the classic Chuck Taylor.",
    images: [
      "https://images.unsplash.com/photo-1463100099107-aa0980c362e6?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Vans Sk8-Hi Classic",
    brand: "Vans",
    category: "Sneakers",
    price: 5499,
    stock: 20,
    color: "Navy/White",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Legendary lace-up high-top with reinforced toe caps and padded collars.",
    images: [
      "https://images.unsplash.com/photo-1520256862855-398228c41684?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Reebok Club C 85 Vintage",
    brand: "Reebok",
    category: "Sneakers",
    price: 6299,
    stock: 21,
    color: "Chalk/Glen Green",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Soft garment leather court sneaker with vintage terry lining.",
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    ],
  },

  // ==========================================
  // 3. TRAINING (10 Unique Pairs)
  // ==========================================
  {
    name: "Reebok Nano X3 Training",
    brand: "Reebok",
    category: "Training",
    price: 8999,
    stock: 17,
    color: "Black/Neon Red",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Lift and Run Chassis system for heavy squats and short sprint intervals.",
    images: [
      "https://images.unsplash.com/photo-1562183241-b937e95585b6?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Nike Metcon 9",
    brand: "Nike",
    category: "Training",
    price: 10795,
    stock: 14,
    color: "Anthracite/Volt",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Larger Hyperlift plate and rubber rope wrap built for cross-training.",
    images: [
      "https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Adidas Dropset 2 Trainer",
    brand: "Adidas",
    category: "Training",
    price: 9499,
    stock: 16,
    color: "Core Black/Silver",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "6mm midsole drop for grounded stability during deadlifts and kettlebell sets.",
    images: [
      "https://images.unsplash.com/photo-1584735175315-9d5df23860e6?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Puma PWRFrame TR 3",
    brand: "Puma",
    category: "Training",
    price: 6799,
    stock: 20,
    color: "Slate Grey/Orange",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "3D support frame engineered for explosive lateral agility and HIIT workouts.",
    images: [
      "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Nike Free Metcon 5",
    brand: "Nike",
    category: "Training",
    price: 8995,
    stock: 18,
    color: "Lilac/White",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "Flexible forefoot grooves combined with a wide, stable heel for gym circuits.",
    images: [
      "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Reebok Nano Gym",
    brand: "Reebok",
    category: "Training",
    price: 6499,
    stock: 22,
    color: "White/Rose Gold",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "All-in-one studio and weight-room trainer with breathable mesh bootie.",
    images: [
      "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "New Balance Minimus TR v2",
    brand: "New Balance",
    category: "Training",
    price: 7999,
    stock: 13,
    color: "Olive/Black",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Low-profile ground feel with durable TPU-infused upper for functional fitness.",
    images: [
      "https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Asics Gel-Quantum 180 VII",
    brand: "Asics",
    category: "Training",
    price: 9299,
    stock: 15,
    color: "Black/Electric Blue",
    gender: "Unisex",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "180-degree Scutoid GEL technology for shock absorption during cardio.",
    images: [
      "https://images.unsplash.com/photo-1534653299134-96a171b61581?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Skechers Stamina V2 Cross Trainer",
    brand: "Skechers",
    category: "Training",
    price: 5499,
    stock: 24,
    color: "Navy/Red",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Shock-absorbing athletic training sneaker with Air-Cooled Memory Foam.",
    images: [
      "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Adidas Rapidmove ADV Trainer",
    brand: "Adidas",
    category: "Training",
    price: 7599,
    stock: 19,
    color: "Mint/White",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "Asymmetric Torsion System keeps multi-directional HIIT movements locked in.",
    images: [
      "https://images.unsplash.com/photo-1512374382149-233c42b6a83b?auto=format&fit=crop&w=800&q=80",
    ],
  },

  // ==========================================
  // 4. CASUAL (10 Unique Pairs)
  // ==========================================
  {
    name: "Skechers Go Walk Flex",
    brand: "Skechers",
    category: "Casual",
    price: 4999,
    stock: 28,
    color: "Black/White",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Slip-on breathable mesh walking shoe with lightweight ULTRA GO cushioning.",
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Vans Classic Slip-On Checkerboard",
    brand: "Vans",
    category: "Casual",
    price: 4299,
    stock: 25,
    color: "Black/Off-White",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Effortless low-profile slip-on canvas shoe with elastic side accents.",
    images: [
      "https://images.unsplash.com/photo-1556048219-bb6978360b84?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Converse Chuck Taylor Low Top",
    brand: "Converse",
    category: "Casual",
    price: 3999,
    stock: 30,
    color: "Charcoal Black",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Everyday low-cut canvas staple with medial eyelets for airflow.",
    images: [
      "https://images.unsplash.com/photo-1521093470119-a3acdc43374a?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Puma Smash 3.0 Everyday",
    brand: "Puma",
    category: "Casual",
    price: 3799,
    stock: 26,
    color: "White/Navy",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Tennis-inspired clean daily sneaker with SoftFoam+ step-in comfort.",
    images: [
      "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Adidas Advantage Base Court",
    brand: "Adidas",
    category: "Casual",
    price: 4599,
    stock: 23,
    color: "White/Green",
    gender: "Unisex",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Minimalist perforated 3-Stripes synthetic leather shoe for all-day wear.",
    images: [
      "https://images.unsplash.com/photo-1588361861040-ac9b1018f6d5?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Nike Court Vision Low Next Nature",
    brand: "Nike",
    category: "Casual",
    price: 4995,
    stock: 21,
    color: "White/University Red",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    description:
      "Fastbreak basketball style crafted with recycled synthetic materials.",
    images: [
      "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "New Balance 327 Lifestyle",
    brand: "New Balance",
    category: "Casual",
    price: 7499,
    stock: 15,
    color: "Cream/Tan",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "70s heritage wedge silhouette with oversized N logo and trail-inspired lug outsole.",
    images: [
      "https://images.unsplash.com/photo-1560072810-1cffb09faf0f?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Skechers Arch Fit Arcade",
    brand: "Skechers",
    category: "Casual",
    price: 5299,
    stock: 20,
    color: "Off-White/Beige",
    gender: "Women",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9"],
    description:
      "Podiatrist-certified arch support hidden inside a classic canvas street sneaker.",
    images: [
      "https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Reebok Royal Glide Ripple",
    brand: "Reebok",
    category: "Casual",
    price: 4299,
    stock: 24,
    color: "Black/Gum",
    gender: "Men",
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    description:
      "Retro running silhouette with die-cut EVA midsole and rippled rubber grip.",
    images: [
      "https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    name: "Vans Authentic Canvas",
    brand: "Vans",
    category: "Casual",
    price: 3899,
    stock: 27,
    color: "True White",
    gender: "Kids",
    sizes: ["UK 6", "UK 7", "UK 8"],
    description:
      "Original heritage low-top lace-up with sturdy canvas upper and metal eyelets.",
    images: [
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80",
    ],
  },
];

const seedCatalog = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected...");

    let upsertedCount = 0;
    for (const item of footwearCatalog) {
      await Product.findOneAndUpdate(
        { name: item.name },
        { $set: item },
        { upsert: true, returnDocument: "after", runValidators: true },
      );
      upsertedCount += 1;
    }

    console.log(
      `Seeded/updated ${upsertedCount} unique footwear pairs across Running, Sneakers, Training, and Casual!`,
    );
    process.exit(0);
  } catch (error) {
    console.error("Error seeding products:", error.message);
    process.exit(1);
  }
};

seedCatalog();
