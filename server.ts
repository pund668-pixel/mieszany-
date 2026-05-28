import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { MenuItem, Order, TableReservation, Review, Coupon } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to data store file
const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

// Default seed menu items (direct translation of PDF & requested structure)
const DEFAULT_MENU: MenuItem[] = [
  // Pizza
  {
    id: "pizza-1",
    name: "Classic Neapolitan Pizza",
    namePl: "Klasyczna Pizza Neapolitańska",
    description: "San Marzano tomatoes, fresh mozzarella, extra virgin olive oil, and fresh basil.",
    descriptionPl: "Pomidory San Marzano, świeża mozzarella, oliwa z oliwek najwyższej jakości, świeża bazylia.",
    price: 32,
    category: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false,
    options: [
      {
        name: "Size",
        choices: [
          { name: "Regular (32cm)", extraPrice: 0 },
          { name: "Family (42cm)", extraPrice: 12 }
        ]
      }
    ]
  },
  {
    id: "pizza-2",
    name: "Spicy Diavola Pizza",
    namePl: "Piekielna Pizza Diavola",
    description: "Spicy Italian salami, mozzarella, chili flakes, and red onions with artisanal tomato sauce.",
    descriptionPl: "Ostre włoskie salami, mozzarella, płatki chilli, czerwona cebula, tradycyjny sos pomidorowy.",
    price: 36,
    category: "Pizza",
    image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: true
  },

  // Burger
  {
    id: "burger-1",
    name: "Classic Smash Burger",
    namePl: "Klasyczny Smash Burger",
    description: "Two crispy beef smash patties, melted cheddar, pickles, and our signature burger sauce on a buttered brioche bun.",
    descriptionPl: "Dwa chrupiące kotlety wołowe smash, roztopiony cheddar, ogórki kiszone i nasz autorski sos burgerowy w maślanej bułce brioche.",
    price: 29,
    category: "Burger",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false
  },

  // Kebab & Rolls (From uploaded PDF Menu)
  {
    id: "kebab-1",
    name: "Pita Roll",
    namePl: "Pita Roll",
    description: "Freshly custom baked pita roll, choice of high quality meats, delicious fresh raw carrots, cabbage, cucumbers, peppers, lettuce and sauces.",
    descriptionPl: "Świeżo wypiekany pita roll z wybranym mięsem, surówkami (marchewka, ogórek, papryka, sałata) i sosami.",
    price: 18,
    category: "Kebab & Rolls",
    image: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false,
    options: [
      {
        name: "Size",
        choices: [
          { name: "Small (Mały)", extraPrice: -5 },
          { name: "Medium (Średni)", extraPrice: 0 },
          { name: "Large (Duży)", extraPrice: 5 }
        ]
      },
      {
        name: "Meat Choice",
        choices: [
          { name: "Mixed (Mieszane)", extraPrice: 0 },
          { name: "Chicken (Kurczak)", extraPrice: 0 },
          { name: "Beef (Wołowina)", extraPrice: 1 }
        ]
      }
    ]
  },
  {
    id: "kebab-2",
    name: "American Pita Roll with Fries",
    namePl: "Pita Amerykańska z frytkami Roll",
    description: "Warm pita enclosing seasoned mixed kebab meat, crispy gold french fries, and rich creamy sauces.",
    descriptionPl: "Ciepła pita wypełniona soczystym kebabem mieszanym, chrupiącymi frytkami i gęstym sosem.",
    price: 20,
    category: "Kebab & Rolls",
    image: "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false,
    options: [
      {
        name: "Size",
        choices: [
          { name: "Small (Mały)", extraPrice: -5 },
          { name: "Medium (Średni)", extraPrice: 0 },
          { name: "Large (Duży)", extraPrice: 5 }
        ]
      }
    ]
  },
  {
    id: "kebab-3",
    name: "Thin Tortilla Roll",
    namePl: "Cienki Tortilla Roll",
    description: "Thin toasted flour tortilla packed with delicious meat, peppers, onions, carrots, cucumbers, and cabbage.",
    descriptionPl: "Cienka zapiekana tortilla z soczystym mięsem, papryką, ogórkiem, marchewką, sałatą i surówką.",
    price: 21,
    category: "Kebab & Rolls",
    image: "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false,
    options: [
      {
        name: "Size",
        choices: [
          { name: "Small (Mały)", extraPrice: -5 },
          { name: "Medium (Średni)", extraPrice: 0 },
          { name: "Large (Duży)", extraPrice: 5 }
        ]
      }
    ]
  },
  {
    id: "kebab-4",
    name: "Kebab on a Plate",
    namePl: "Kebab na talerzu",
    description: "A colossal portion of premium kebab meat served with deep-fried fries, juicy tomato, crisp pepper, cucumbers, carrots and homemade garlic sauce.",
    descriptionPl: "Olbrzymia porcja wyśmienitego mięsa kebab podawana ze złocistymi frytkami, świeżym pomidorem, ogórkiem, papryką, marchewką i sosem.",
    price: 30,
    category: "Kebab & Rolls",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false,
    options: [
      {
        name: "Size",
        choices: [
          { name: "Regular (Standard)", extraPrice: -4 },
          { name: "Premium Big (Duży)", extraPrice: 0 }
        ]
      }
    ]
  },
  {
    id: "kebab-5",
    name: "Thick Kebab in Bread",
    namePl: "Gruby kebab w bułce",
    description: "Freshly custom baked thick pocket bread packed with kebab meat, green salads, carrots, cucumbers, peppers and specialty sauces.",
    descriptionPl: "Chrupiący gruby chleb kieszeniowy obficie napełniony kebabem, świeżą sałatą, marchewką, ogórkiem, papryką i zestawem sosów.",
    price: 27,
    category: "Kebab & Rolls",
    image: "https://images.unsplash.com/photo-1509724124924-ac15582f337b?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: true,
    options: [
      {
        name: "Size",
        choices: [
          { name: "Regular (Średni)", extraPrice: -7 },
          { name: "Huge (Gruby)", extraPrice: 0 }
        ]
      }
    ]
  },

  // Nepali Food & Momo (From PDF Menu)
  {
    id: "momo-1",
    name: "Steamed Momo Dumplings",
    namePl: "Gotować na parze Momo",
    description: "Nepalese handcrafted dumplings stuffed with spiced chicken or vegetables cooked perfectly on steam. Served with traditional tangy sesame-tomato tomato dip.",
    descriptionPl: "Ręcznie lepione nepalskie pierożki momo nadziewane przyprawionym kurczakiem lub warzywami, gotowane na parze. Podawane z tradycyjnym sosem pomidorowo-sezamowym.",
    price: 26,
    category: "Momo",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false,
    options: [
      {
        name: "Steamer Size",
        choices: [
          { name: "10 Pieces (10 szt.)", extraPrice: 0 },
          { name: "15 Pieces (15 szt.)", extraPrice: 9 }
        ]
      },
      {
        name: "Filling Choice",
        choices: [
          { name: "Spiced Chicken (Z Kurczakiem)", extraPrice: 0 },
          { name: "Cottage Cheese & Spinach (Ser i Szpinak)", extraPrice: 0 },
          { name: "Garden Vegetable (Z Warzywami)", extraPrice: 0 }
        ]
      }
    ]
  },
  {
    id: "momo-2",
    name: "Crispy Fried Momo",
    namePl: "Smażone Momo",
    description: "Crispy, deep-fried Nepalese momo dumplings filled with seasoned chicken, served with a spiced aromatic chili & sesame sauce.",
    descriptionPl: "Chrupiące, głęboko smażone nepalskie pierożki momo z kurczakiem, podawane z ostrym, aromatycznym sosem pomidorowym.",
    price: 28,
    category: "Momo",
    image: "https://images.unsplash.com/photo-1625220194771-7ebded0d90ae?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: true,
    options: [
      {
        name: "Quantity",
        choices: [
          { name: "10 Pieces (10 szt.)", extraPrice: 0 },
          { name: "15 Pieces (15 szt.)", extraPrice: 10 }
        ]
      }
    ]
  },
  {
    id: "momo-3",
    name: "Momo Himalayan Vegetable Soup",
    namePl: "Zupa Momo (10szt)",
    description: "Comforting, aromatic Nepalese vegetable broth filled with 10 luscious momo dumplings and mountain herbs.",
    descriptionPl: "Egzotyczna, rozgrzewająca nepalska zupa warzywna z 10 sztukami pierożków momo i świeżymi ziołami himalajskimi.",
    price: 30,
    category: "Momo",
    image: "https://images.unsplash.com/photo-1547928500-349f2b8bbca2?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false
  },
  {
    id: "momo-4",
    name: "Mieszany Mieszany Chef Special Momo",
    namePl: "Mieszany mieszany Momo",
    description: "The ultimate culinary fusion! Deep-fried momo sautéed with bell peppers, sweet chili sauce, caramelized onions, tomatoes and garlic sauce.",
    descriptionPl: "Najlepsza kulinarna fuzja! Smażone pierożki momo duszone z cebulą, papryką, świeżym pomidorem w słodko-pikantnym sosie szefa kuchni.",
    price: 32,
    category: "Momo",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: true,
    options: [
      {
        name: "Size Selection",
        choices: [
          { name: "10 Pieces (10 szt.)", extraPrice: 0 },
          { name: "15 Pieces (15 szt.)", extraPrice: 8 }
        ]
      }
    ]
  },
  {
    id: "nepali-1",
    name: "Nepali Spiced Spaghetti",
    namePl: "Nepali Spaghetti",
    description: "Classic noodles stir-fried with traditional Nepalese holy herbs, cumin, fresh garden vegetables and choice of tender chicken.",
    descriptionPl: "Smażony makaron spaghetti przyprawiony nepalskimi ziołami, kuminem, warzywami ogrodowymi i kurczakiem.",
    price: 25,
    category: "Nepali Food",
    image: "https://images.unsplash.com/photo-1588001832198-c15cff59b078?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: true,
    options: [
      {
        name: "Protein",
        choices: [
          { name: "Vegetable (Warzywa)", extraPrice: 0 },
          { name: "Chicken (Kurczak)", extraPrice: 5 }
        ]
      }
    ]
  },
  {
    id: "nepali-2",
    name: "Pad Thai Mieszany",
    namePl: "Pad Thai (mięso / warzywa)",
    description: "Famous stir-fried Thai rice noodles tossed in a homebrewed sweet and salty tamarind sauce, with crushed roasted peanuts, fresh tofu, sprouts, lime, and optional shrimp or chicken.",
    descriptionPl: "Słynny smażony makaron ryżowy Pad Thai w słodko-słonym sosie tamaryndowym ze zmielonymi orzeszkami ziemnymi, tofu, limonką i kurczakiem lub warzywami.",
    price: 30,
    category: "Nepali Food",
    image: "https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false,
    options: [
      {
        name: "Toss Option",
        choices: [
          { name: "Fresh Vegetables (Warzywa)", extraPrice: -5 },
          { name: "Chicken Meat (Z Kurczakiem)", extraPrice: 0 }
        ]
      }
    ]
  },

  // Poke Bowl & Kapsalon (From PDF Menu)
  {
    id: "poke-1",
    name: "Poke Bowl Mega Big",
    namePl: "Poke bowl duży",
    description: "A huge nutritious rice bowl crowned with mixed premium kebab meat, ripe tomatoes, cucumbers, peppers, crispy salad, carrots, and sweet drench dressing.",
    descriptionPl: "Duża bogata miska ryżowa wypełniona kebabem mieszanym, pomidorkami koktajlowymi, ogórkiem, marchewką, sałatą i sosem firmowym.",
    price: 27,
    category: "Nepali Food",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false,
    options: [
      {
        name: "Base selection",
        choices: [
          { name: "French Fries (Z frytkami)", extraPrice: 0 },
          { name: "Fit Garden Salad (Z sałatą bez frytek)", extraPrice: 0 }
        ]
      }
    ]
  },
  {
    id: "poke-2",
    name: "Kapsalon Cheese Overload",
    namePl: "Kapsalon duży",
    description: "A high-load Dutch-Polish street food masterpiece! Thick layer of seasoned crispy french fries, layered with kebab meat, completely smothered with melted cheese and fresh salad.",
    descriptionPl: "Duży Kapsalon - zapiekane złociste frytki z mięsem kebab, pokryte grubą warstwą cudownie ciągnącego się sera i świeżą surówką.",
    price: 30,
    category: "Nepali Food",
    image: "https://images.unsplash.com/photo-1518492104633-130d0cc84637?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false,
    options: [
      {
        name: "Style",
        choices: [
          { name: "Cheese & Fries & Salad (Z serem, frytkami i sałatą)", extraPrice: 0 },
          { name: "American Style - High Meat (Amerykańska z serem i frytkami)", extraPrice: 0 }
        ]
      }
    ]
  },

  // Combo Meals & Kids
  {
    id: "combo-1",
    name: "Feast For Two (Momo + Roll)",
    namePl: "Radość dla dwojga (Momo + Roll)",
    description: "10 pcs of Steamed Momo Dumplings, 1 Large Pita Roll of your choice, large crispy french fries, 2 premium Turkish juices.",
    descriptionPl: "10 szt. Momo na parze, 1 duża Pita Roll z wybranym mięsem, duże chrupiące frytki, 2 soki tureckie.",
    price: 52,
    category: "Combo Meals",
    image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false
  },
  {
    id: "kids-1",
    name: "Crispy Chicken Nuggets Combo",
    namePl: "Dla Dzieci - Nuggets (7 szt)",
    description: "7 pieces of crispy golden chicken nuggets served with golden french fries and mild tomato dip.",
    descriptionPl: "7 sztuk chrupiących nuggetsów z kurczaka, podawanych ze złotymi frytkami i łagodnym dipem.",
    price: 20,
    category: "Combo Meals",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false
  },

  // Drinks
  {
    id: "drink-1",
    name: "Himalayan Mango Lassi",
    namePl: "Mango Shake (lassy)",
    description: "Thick, creamy traditional yogurt drink blended with pulpy ripe mangoes, cardamom, and saffron.",
    descriptionPl: "Gęsty, kremowy tradycyjny koktajl jogurtowy z dojrzałym mango, kardamonem i szafranem.",
    price: 10,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false
  },
  {
    id: "drink-2",
    name: "Turkish Peach Juice",
    namePl: "Sok turecki brzoskwiniowy",
    description: "Chilled imports of rich traditional Turkish peach nectar, naturally sweet and highly refreshing.",
    descriptionPl: "Chłodzący, importowany naturalny turecki nektar brzoskwiniowy lub morelowy.",
    price: 6,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false
  },
  {
    id: "drink-3",
    name: "Artisanal Ayran",
    namePl: "Ayran",
    description: "Traditional savory yogurt beverage with custom mineral salts and frothy foam.",
    descriptionPl: "Słony, tradycyjny orzeźwiający turecki napój jogurtowy z solą morską.",
    price: 4,
    category: "Drinks",
    image: "https://images.unsplash.com/photo-1571115177098-24ec42ed635d?auto=format&fit=crop&q=80&w=600",
    isPopular: false,
    isSpicy: false
  },

  // Dessert
  {
    id: "dessert-1",
    name: "Golden Baklava Delights",
    namePl: "Złota Bakława",
    description: "Layers of crisp golden phyllo dough packed with chopped pistachios, completely soaked in sweet honey syrup.",
    descriptionPl: "Tradycyjne listkowe ciasto faszerowane kruszonymi pistacjami i zalane miodowo-różanym syropem.",
    price: 12,
    category: "Desserts",
    image: "https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&q=80&w=600",
    isPopular: true,
    isSpicy: false
  }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: "rev-1",
    dishId: "momo-1",
    name: "Krzysztof Kowalski",
    rating: 5,
    comment: "Prawdziwe nepalskie pierożki momo w sercu Polski! Sos pomidorowo-sezamowy to kompletny majstersztyk, smakuje dokladnie tak jak w Kathmandu.",
    createdAt: "2026-05-12T14:22:00Z"
  },
  {
    id: "rev-2",
    dishId: "kebab-1",
    name: "Raju Pun",
    rating: 5,
    comment: "Amazing giant Pita Roll. The bread is freshly baked and soft. Perfect meat options and very fast delivery too!",
    createdAt: "2026-05-20T11:45:00Z"
  },
  {
    id: "rev-3",
    dishId: "kebab-4",
    name: "Anna Nowak",
    rating: 5,
    comment: "Kebab na talerzu amerykański to gigantyczna porcja. Mięso doprawione perfekcyjnie, a frytki chrupiące i gorące. Polecam!",
    createdAt: "2026-05-25T18:03:00Z"
  },
  {
    id: "rev-4",
    dishId: "drink-1",
    name: "Wojtek",
    rating: 5,
    comment: "Mango lassi jest mega kremowe, nie za słodkie. Idealny napój gaszący pragnienie po pikantnym Spaghetti!",
    createdAt: "2026-05-26T09:15:00Z"
  }
];

const DEFAULT_COUPONS: Coupon[] = [
  { code: "MIESZANY10", discountPercent: 10, description: "Get 10% off your first order!", descriptionPl: "Zyskaj 10% zniżki na pierwsze zamówienie!" },
  { code: "MOMOLOVE", discountPercent: 15, description: "15% off delicious Momo Dumplings!", descriptionPl: "15% zniżki na legendarne pierożki Momo!" }
];

// Helper functions to manage read/write
function readStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const data = fs.readFileSync(STORE_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading JSON data store:", error);
  }

  // Fallback initial data
  const initialData = {
    menu: DEFAULT_MENU,
    orders: [
      {
        id: "ORDER-7701",
        customerName: "Raju Pun",
        customerEmail: "rajupun002@gmail.com",
        customerPhone: "+48 732 623 867",
        items: [
          { menuItemId: "momo-1", name: "Steamed Momo Dumplings", namePl: "Gotować na parze Momo", quantity: 1, price: 26 },
          { menuItemId: "drink-1", name: "Himalayan Mango Lassi", namePl: "Mango Shake (lassy)", quantity: 2, price: 10 }
        ],
        summary: { subtotal: 46, deliveryFee: 5, discount: 0, total: 51 },
        type: "delivery",
        status: "preparing",
        address: "Złota 44, Warsaw, Poland",
        deliveryInstructions: "Please ring the bell at the gate.",
        paymentMethod: "blik",
        createdAt: new Date().toISOString()
      },
      {
        id: "ORDER-7702",
        customerName: "Magda Gessler",
        customerEmail: "magda@kuchennerewolucje.pl",
        customerPhone: "+48 501 234 567",
        items: [
          { menuItemId: "kebab-1", name: "Pita Roll", namePl: "Pita Roll", quantity: 2, price: 18 }
        ],
        summary: { subtotal: 36, deliveryFee: 0, discount: 3.6, total: 32.4 },
        type: "pickup",
        status: "completed",
        paymentMethod: "card",
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ],
    reservations: [
      {
        id: "RES-209",
        name: "Jan Kowalski",
        email: "jan@kowalski.pl",
        phone: "+48 999 888 777",
        guests: 4,
        date: "2026-05-30",
        time: "19:00",
        notes: "Urodziny, proszę o stolik przy oknie",
        status: "confirmed",
        createdAt: new Date().toISOString()
      }
    ],
    reviews: DEFAULT_REVIEWS,
    coupons: DEFAULT_COUPONS,
    settings: {
      deliveryFee: 5,
      freeDeliveryMin: 60,
      bannerText: "✨ FUSION CRUSH: Nepali Spiced Momo & Turkish Authentic Kebab under one roof! Free Warsaw delivery on all orders over 60 PLN!",
      bannerTextPl: "✨ FUZJA SMAKÓW: Nepalskie Momo na parze i oryginalny Turecki Kebab pod jednym dachem! Darmowa dostawa od 60 zł!",
      showBanner: true,
      rewardPointsRatio: 1 // 1 point per 1 PLN spent
    }
  };

  fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2), "utf8");
  return initialData;
}

function writeStore(data: any) {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing to JSON store:", error);
  }
}

// REST APIs
app.get("/api/menu", (req, res) => {
  const store = readStore();
  res.json(store.menu);
});

app.post("/api/menu", (req, res) => {
  const store = readStore();
  const newItem = { ...req.body, id: "menu-" + Math.random().toString(36).substring(2, 9) };
  store.menu.push(newItem);
  writeStore(store);
  res.status(201).json(newItem);
});

app.put("/api/menu/:id", (req, res) => {
  const store = readStore();
  const index = store.menu.findIndex((item: any) => item.id === req.params.id);
  if (index !== -1) {
    store.menu[index] = { ...store.menu[index], ...req.body };
    writeStore(store);
    res.json(store.menu[index]);
  } else {
    res.status(404).json({ error: "Menu item not found" });
  }
});

app.delete("/api/menu/:id", (req, res) => {
  const store = readStore();
  const filtered = store.menu.filter((item: any) => item.id !== req.params.id);
  store.menu = filtered;
  writeStore(store);
  res.json({ success: true });
});

// Orders APIs
app.get("/api/orders", (req, res) => {
  const store = readStore();
  res.json(store.orders);
});

app.post("/api/orders", (req, res) => {
  const store = readStore();
  const orderId = "ORDER-" + Math.floor(1000 + Math.random() * 9000);
  const newOrder: Order = {
    ...req.body,
    id: orderId,
    createdAt: new Date().toISOString(),
    status: req.body.status || "pending"
  };
  store.orders.unshift(newOrder); // Add to beginning
  writeStore(store);
  res.status(201).json(newOrder);
});

app.put("/api/orders/:id", (req, res) => {
  const store = readStore();
  const index = store.orders.findIndex((ord: any) => ord.id === req.params.id);
  if (index !== -1) {
    store.orders[index] = { ...store.orders[index], ...req.body };
    writeStore(store);
    res.json(store.orders[index]);
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

// Reservations APIs
app.get("/api/reservations", (req, res) => {
  const store = readStore();
  res.json(store.reservations);
});

app.post("/api/reservations", (req, res) => {
  const store = readStore();
  const resId = "RES-" + Math.floor(100 + Math.random() * 900);
  const newRes: TableReservation = {
    ...req.body,
    id: resId,
    createdAt: new Date().toISOString(),
    status: "pending"
  };
  store.reservations.push(newRes);
  writeStore(store);
  res.status(201).json(newRes);
});

app.put("/api/reservations/:id", (req, res) => {
  const store = readStore();
  const index = store.reservations.findIndex((r: any) => r.id === req.params.id);
  if (index !== -1) {
    store.reservations[index] = { ...store.reservations[index], ...req.body };
    writeStore(store);
    res.json(store.reservations[index]);
  } else {
    res.status(404).json({ error: "Reservation not found" });
  }
});

// Settings API
app.get("/api/settings", (req, res) => {
  const store = readStore();
  res.json(store.settings);
});

app.post("/api/settings", (req, res) => {
  const store = readStore();
  store.settings = { ...store.settings, ...req.body };
  writeStore(store);
  res.json(store.settings);
});

// Coupons API
app.get("/api/coupons", (req, res) => {
  const store = readStore();
  res.json(store.coupons);
});

app.post("/api/coupons", (req, res) => {
  const store = readStore();
  const newCoupon: Coupon = req.body;
  store.coupons.push(newCoupon);
  writeStore(store);
  res.status(201).json(newCoupon);
});

app.delete("/api/coupons/:code", (req, res) => {
  const store = readStore();
  store.coupons = store.coupons.filter((c: any) => c.code !== req.params.code);
  writeStore(store);
  res.json({ success: true });
});

// Reviews API
app.get("/api/reviews", (req, res) => {
  const store = readStore();
  res.json(store.reviews);
});

app.post("/api/reviews", (req, res) => {
  const store = readStore();
  const newReview: Review = {
    id: "rev-" + Math.random().toString(36).substring(2, 9),
    dishId: req.body.dishId,
    name: req.body.name || "Anonymous",
    rating: req.body.rating || 5,
    comment: req.body.comment || "",
    createdAt: new Date().toISOString()
  };
  store.reviews.unshift(newReview);
  writeStore(store);
  res.status(201).json(newReview);
});

// AI Chatbot Helper Endpoint
app.post("/api/chatbot", async (req, res) => {
  const { message, history } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      text: "Hello! I am the Mieszany Mieszany AI Host. (Notice: GEMINI_API_KEY is not configured yet on my server, but I am ready! How can I assist you today? We serve incredible fusion Nepalese Steamed Momos and authentic flame-grilled Turkish Kebab!)",
      textPl: "Cześć! Jestem asystentem AI Mieszany Mieszany. (Uwaga: Klucz GEMINI_API_KEY nie został jeszcze skonfigurowany, ale chętnie pomogę! Jak mogę pomóc? Serwujemy nepalskie Momo na parze i oryginalne tureckie kebaby!)"
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const store = readStore();
    const menuSummary = store.menu.map((m: any) => `${m.name} (${m.namePl}) - Category: ${m.category}, Price: ${m.price} PLN, Description: ${m.description} (${m.descriptionPl}). spicy: ${m.isSpicy}, popular: ${m.isPopular}`).join("\n");

    const systemInstruction = `You are "Mieszany Mieszany AI Assistant", a friendly, premium restaurant concierge. 
    The restaurant brand name is "Mieszany Mieszany" (which means Mixed Mixed in Polish, reflecting our delicious mixed kebab meat options and our spectacular Polish-Nepalese culinary fusion!).
    We combine authentic Turkish Flame-Grilled Kebabs, Rolls, Kapsalon and robust healthy Poke Bowls with handcrafted Nepalese Steamed, Fried, and Mieszany Chef Special Momo Dumplings, comforting Spiced Himalayan Noodle soup, and cold peach juices and lassi.
    
    Here is our current restaurant menu with accurate pricing in Polish Zlotys (PLN):\n${menuSummary}\n
    
    Our restaurant phone: +48 732 623 867
    Our location: Złota 44, Warsaw, Poland
    Delivery charges details: Base Delivery Fee is ${store.settings.deliveryFee} PLN, but it's completely FREE for orders above ${store.settings.freeDeliveryMin} PLN!
    Available Promo coupon codes: Use 'MIESZANY10' for 10% off or 'MOMOLOVE' for 15% off Momo!
    We accept Cash on Delivery (COD), Card, BLIK, Google Pay/Apple Pay, and fast bank transfers.
    
    GUIDELINES:
    1. Respond concisely and elegantly like a high-end restaurant host.
    2. Give helpful answers regarding food ingredients, spice levels, recommended combinations, price calculations, and table reservations.
    3. You must respond in the language of the user's message (either Polish or English).
    4. Speak in warm, humble, human-like words, completely free of corporate or robotic buzzwords.
    5. Mention chef specials (Steamed Momo on steam or Kapsalon duży with melted cheese!).`;

    // Format chat history for SDK
    // SDK chat expects chat configuration or sendMessage
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
        temperature: 0.7,
      },
      history: history ? history.map((h: any) => ({
        role: h.role, // 'user' or 'model'
        parts: [{ text: h.text }]
      })) : []
    });

    const result = await chat.sendMessage({ message });
    res.json({ text: result.text });

  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.json({
      text: `Hello! I received your message, but error occurred contacting my AI core. I can still tell you that Mieszany Mieszany serves legendary Momo and Kebab at Złota 44! Let me know if you would like me to answer manually.`,
      textPl: `Cześć! Otrzymałem Twoją wiadomość, lecz wystąpił błąd komunikacji z procesorem AI. Mieszany Mieszany zaprasza na legendarne Momo i Kebab na Złotą 44!`
    });
  }
});

// Setup Vite & App Server
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mieszany Mieszany Server running on http://localhost:${PORT}`);
  });
}

setupServer().catch(err => {
  console.error("Failed to start Mieszany Mieszany Server:", err);
});
