/**
 * Sample catalogue for development and demos.
 * Prices here are in RUPEES for readability; seed.ts converts them to paisa.
 * Brands are made up for the demo; replace them with your real suppliers.
 */

export type SeedVariant = {
  name: string;
  size?: string;
  color?: string;
  price: number; // rupees
  salePrice?: number; // rupees
  stock: number;
  weightGrams?: number;
};

export type SeedProduct = {
  name: string;
  brand: string;
  category: string; // category slug
  description: string;
  featured?: boolean;
  status?: "DRAFT" | "ACTIVE" | "ARCHIVED";
  variants: SeedVariant[];
};

export const CATEGORIES = [
  { slug: "tea-and-coffee", name: "Tea & Coffee", description: "Orthodox teas from Ilam and Dhankuta, and coffee from the hills of Gulmi and Palpa." },
  { slug: "handicrafts", name: "Handicrafts", description: "Singing bowls, thangka, lokta paper and woodwork made by Nepali artisans." },
  { slug: "clothing", name: "Clothing & Textiles", description: "Pashmina, dhaka, allo and hemp: traditional fabrics for everyday wear." },
  { slug: "home-and-kitchen", name: "Home & Kitchen", description: "Copper, brass and clay for the kitchen, and handmade pieces for the home." },
  { slug: "spices-and-food", name: "Spices & Food", description: "Timur, jimbu, honey and pickles straight from Nepali farms." },
  { slug: "wellness", name: "Wellness & Beauty", description: "Herbal care with Himalayan ingredients like seabuckthorn and chiraito." },
] as const;

export const PRODUCTS: SeedProduct[] = [
  // ---------------------------------------------------------------- tea & coffee
  {
    name: "Ilam Golden Tips Black Tea", brand: "Kanyam Leaf", category: "tea-and-coffee", featured: true,
    description: "Hand-rolled second-flush black tea from Ilam's eastern hills. Malty, honeyed and bright, with plenty of golden buds. Brew at 95°C for 3 minutes.",
    variants: [
      { name: "50 g", size: "50 g", price: 450, stock: 60, weightGrams: 70 },
      { name: "100 g", size: "100 g", price: 850, salePrice: 750, stock: 45, weightGrams: 130 },
      { name: "250 g", size: "250 g", price: 1950, stock: 20, weightGrams: 300 },
    ],
  },
  {
    name: "Himalayan White Silver Needle", brand: "Kanyam Leaf", category: "tea-and-coffee",
    description: "Only the unopened buds, withered in the sun and dried by hand. Delicate, sweet and floral. A rare first-flush harvest.",
    variants: [
      { name: "25 g", size: "25 g", price: 1200, stock: 15, weightGrams: 40 },
      { name: "50 g", size: "50 g", price: 2200, stock: 8, weightGrams: 70 },
    ],
  },
  {
    name: "Organic Green Tea", brand: "Dhankuta Hills", category: "tea-and-coffee",
    description: "Pan-fired green tea from certified organic gardens in Dhankuta. Fresh, grassy and gentle enough for every day.",
    variants: [
      { name: "100 g", size: "100 g", price: 550, stock: 70, weightGrams: 120 },
      { name: "250 g", size: "250 g", price: 1250, stock: 30, weightGrams: 280 },
    ],
  },
  {
    name: "Masala Chiya Blend", brand: "Chiya Ghar", category: "tea-and-coffee",
    description: "CTC tea with cardamom, cinnamon, clove and ginger, ready to boil with milk the way every Nepali kitchen does.",
    variants: [
      { name: "200 g", size: "200 g", price: 380, stock: 120, weightGrams: 220 },
      { name: "500 g", size: "500 g", price: 850, salePrice: 790, stock: 50, weightGrams: 530 },
    ],
  },
  {
    name: "Gulmi Arabica Coffee Beans", brand: "Hill Roast", category: "tea-and-coffee", featured: true,
    description: "Shade-grown arabica from Gulmi, medium roasted in Kathmandu. Notes of cocoa, orange peel and brown sugar.",
    variants: [
      { name: "250 g, whole bean", size: "250 g", price: 1100, stock: 40, weightGrams: 270 },
      { name: "250 g, ground", size: "250 g", price: 1100, stock: 35, weightGrams: 270 },
      { name: "500 g, whole bean", size: "500 g", price: 2050, stock: 15, weightGrams: 530 },
    ],
  },
  {
    name: "Tulsi Herbal Infusion", brand: "Dhankuta Hills", category: "tea-and-coffee",
    description: "Caffeine-free holy basil with lemongrass and a little ginger. Calming in the evening.",
    variants: [{ name: "Default", price: 420, stock: 4, weightGrams: 90 }],
  },

  // ---------------------------------------------------------------- handicrafts
  {
    name: "Hand-Hammered Singing Bowl", brand: "Patan Metalworks", category: "handicrafts", featured: true,
    description: "Seven-metal bowl hammered by hand in Patan. Comes with a wooden striker and a cushion. Long, warm resonance.",
    variants: [
      { name: "Small (12 cm)", size: "12 cm", price: 3500, stock: 12, weightGrams: 450 },
      { name: "Medium (16 cm)", size: "16 cm", price: 5800, salePrice: 5200, stock: 9, weightGrams: 800 },
      { name: "Large (21 cm)", size: "21 cm", price: 9500, stock: 4, weightGrams: 1400 },
    ],
  },
  {
    name: "Lokta Paper Journal", brand: "Baglung Paper House", category: "handicrafts",
    description: "Journal of handmade lokta paper, made from the bark of the daphne shrub, which grows back after harvesting. 120 unlined pages.",
    variants: [
      { name: "A6, Natural", size: "A6", color: "Natural", price: 450, stock: 80, weightGrams: 150 },
      { name: "A5, Natural", size: "A5", color: "Natural", price: 750, stock: 60, weightGrams: 260 },
      { name: "A5, Indigo", size: "A5", color: "Indigo", price: 800, stock: 25, weightGrams: 260 },
    ],
  },
  {
    name: "Mandala Thangka Painting", brand: "Bhaktapur Atelier", category: "handicrafts",
    description: "Hand-painted on cotton canvas with mineral pigments and 24k gold detailing. Signed by the artist. Each piece is unique.",
    variants: [
      { name: "40 × 50 cm", size: "40 × 50 cm", price: 18000, stock: 3, weightGrams: 300 },
      { name: "60 × 80 cm", size: "60 × 80 cm", price: 32000, stock: 1, weightGrams: 500 },
    ],
  },
  {
    name: "Carved Wooden Window Frame Mirror", brand: "Bhaktapur Atelier", category: "handicrafts",
    description: "Small mirror framed in carved sal wood in the style of Newari peacock windows.",
    variants: [{ name: "Default", size: "30 × 30 cm", price: 6500, stock: 6, weightGrams: 1800 }],
  },
  {
    name: "Felt Ball Garland", brand: "Woolly Valley", category: "handicrafts",
    description: "Thirty hand-felted wool balls on a cotton string, 2 metres long. Made by a women's cooperative in Kathmandu.",
    variants: [
      { name: "Rainbow", color: "Rainbow", price: 900, stock: 40, weightGrams: 120 },
      { name: "Pastel", color: "Pastel", price: 900, stock: 30, weightGrams: 120 },
    ],
  },
  {
    name: "Brass Buddha Statue", brand: "Patan Metalworks", category: "handicrafts",
    description: "Shakyamuni Buddha in the earth-touching pose, lost-wax cast brass. 20 cm tall.",
    variants: [{ name: "Default", size: "20 cm", price: 7500, stock: 0, weightGrams: 1600 }],
  },

  // ---------------------------------------------------------------- clothing
  {
    name: "Pure Pashmina Shawl", brand: "Himal Pashmina", category: "clothing", featured: true,
    description: "100% chyangra pashmina, hand-woven and naturally dyed. Feather-light and very warm. 70 × 200 cm.",
    variants: [
      { name: "Maroon", color: "Maroon", price: 12500, salePrice: 10900, stock: 10, weightGrams: 200 },
      { name: "Charcoal", color: "Charcoal", price: 12500, stock: 8, weightGrams: 200 },
      { name: "Natural", color: "Natural", price: 11500, stock: 12, weightGrams: 200 },
    ],
  },
  {
    name: "Dhaka Topi", brand: "Palpa Weaves", category: "clothing",
    description: "The classic Nepali cap in hand-loomed dhaka cloth from Palpa.",
    variants: [
      { name: "Size 21", size: "21", price: 650, stock: 30, weightGrams: 60 },
      { name: "Size 22", size: "22", price: 650, stock: 40, weightGrams: 60 },
      { name: "Size 23", size: "23", price: 650, stock: 25, weightGrams: 60 },
    ],
  },
  {
    name: "Allo Nettle Fibre Jacket", brand: "Kirat Threads", category: "clothing",
    description: "Jacket woven from Himalayan giant nettle (allo), lined with cotton. Durable, breathable and naturally textured.",
    variants: [
      { name: "S", size: "S", price: 7800, stock: 6, weightGrams: 700 },
      { name: "M", size: "M", price: 7800, stock: 9, weightGrams: 750 },
      { name: "L", size: "L", price: 7800, stock: 7, weightGrams: 800 },
      { name: "XL", size: "XL", price: 8200, stock: 3, weightGrams: 850 },
    ],
  },
  {
    name: "Hemp Daypack", brand: "Kirat Threads", category: "clothing",
    description: "18-litre backpack in hemp canvas with a padded laptop sleeve and leather trim.",
    variants: [
      { name: "Natural", color: "Natural", price: 3900, stock: 15, weightGrams: 650 },
      { name: "Forest Green", color: "Forest Green", price: 3900, salePrice: 3400, stock: 11, weightGrams: 650 },
    ],
  },
  {
    name: "Yak Wool Socks", brand: "Woolly Valley", category: "clothing",
    description: "Thick hand-knitted socks in yak and sheep wool blend, with a fleece lining. Made for cold mornings.",
    variants: [
      { name: "M (38-41)", size: "M", price: 750, stock: 50, weightGrams: 120 },
      { name: "L (42-45)", size: "L", price: 750, stock: 45, weightGrams: 130 },
    ],
  },
  {
    name: "Cotton Kurta Suruwal Set", brand: "Palpa Weaves", category: "clothing",
    description: "Everyday daura-style kurta and suruwal in soft handloom cotton.",
    status: "DRAFT", // being photographed: not visible to customers yet
    variants: [
      { name: "M", size: "M", price: 4500, stock: 10, weightGrams: 500 },
      { name: "L", size: "L", price: 4500, stock: 10, weightGrams: 520 },
    ],
  },

  // ---------------------------------------------------------------- home & kitchen
  {
    name: "Copper Water Bottle", brand: "Tamrakar Copper", category: "home-and-kitchen", featured: true,
    description: "Seamless pure copper bottle made by Tamrakar coppersmiths in Patan. Leak-proof lid. 1 litre.",
    variants: [
      { name: "Plain", color: "Copper", price: 1800, stock: 35, weightGrams: 450 },
      { name: "Hammered", color: "Hammered Copper", price: 2200, stock: 20, weightGrams: 480 },
    ],
  },
  {
    name: "Brass Karuwa Water Jug", brand: "Tamrakar Copper", category: "home-and-kitchen",
    description: "Traditional karuwa with a spout, used for pouring water at the table and during pujas.",
    variants: [
      { name: "Small (0.5 L)", size: "0.5 L", price: 2600, stock: 12, weightGrams: 700 },
      { name: "Large (1 L)", size: "1 L", price: 3900, stock: 7, weightGrams: 1100 },
    ],
  },
  {
    name: "Thimi Clay Pot Set", brand: "Thimi Potters", category: "home-and-kitchen",
    description: "Set of three terracotta planters, hand-thrown on the wheel in Thimi and sun-dried before firing.",
    variants: [{ name: "Set of 3", price: 1500, stock: 3, weightGrams: 2500 }],
  },
  {
    name: "Bamboo Serving Tray", brand: "Doko Craft", category: "home-and-kitchen",
    description: "Woven bamboo tray with handles, finished with food-safe oil.",
    variants: [
      { name: "Round", size: "35 cm", price: 950, stock: 25, weightGrams: 400 },
      { name: "Rectangular", size: "40 × 28 cm", price: 1100, stock: 18, weightGrams: 450 },
    ],
  },
  {
    name: "Himalayan Salt Lamp", brand: "Doko Craft", category: "home-and-kitchen",
    description: "Hand-carved pink rock salt on a sal-wood base, with a 2 m cable and dimmer switch.",
    variants: [
      { name: "2-3 kg", size: "2-3 kg", price: 2200, stock: 14, weightGrams: 2800 },
      { name: "4-5 kg", size: "4-5 kg", price: 3400, stock: 6, weightGrams: 4800 },
    ],
  },
  {
    name: "Dhaka Cushion Cover", brand: "Palpa Weaves", category: "home-and-kitchen",
    description: "Cushion cover in dhaka weave with a hidden zip. 45 × 45 cm. Insert not included.",
    variants: [
      { name: "Red", color: "Red", price: 850, stock: 30, weightGrams: 150 },
      { name: "Blue", color: "Blue", price: 850, stock: 22, weightGrams: 150 },
      { name: "Black", color: "Black", price: 850, salePrice: 700, stock: 2, weightGrams: 150 },
    ],
  },

  // ---------------------------------------------------------------- spices & food
  {
    name: "Timur Sichuan Pepper", brand: "Pahadi Pantry", category: "spices-and-food", featured: true,
    description: "Wild-harvested timur from Salyan. Citrusy and tingly, essential for achar and momo chutney.",
    variants: [
      { name: "50 g", size: "50 g", price: 250, stock: 90, weightGrams: 60 },
      { name: "100 g", size: "100 g", price: 450, stock: 60, weightGrams: 115 },
    ],
  },
  {
    name: "Jimbu Himalayan Herb", brand: "Pahadi Pantry", category: "spices-and-food",
    description: "Dried jimbu from Mustang: an onion-garlic herb fried in ghee to temper dal.",
    variants: [{ name: "30 g", size: "30 g", price: 300, stock: 55, weightGrams: 40 }],
  },
  {
    name: "Wild Cliff Honey", brand: "Chitwan Bee Co.", category: "spices-and-food",
    description: "Raw, unfiltered honey from Himalayan cliff bees. Strong, floral and slightly smoky.",
    variants: [
      { name: "250 g", size: "250 g", price: 1400, stock: 20, weightGrams: 320 },
      { name: "500 g", size: "500 g", price: 2600, salePrice: 2350, stock: 12, weightGrams: 620 },
    ],
  },
  {
    name: "Gundruk (Fermented Greens)", brand: "Pahadi Pantry", category: "spices-and-food",
    description: "Sun-dried fermented mustard and radish leaves. Makes a sour, warming soup.",
    variants: [{ name: "200 g", size: "200 g", price: 350, stock: 40, weightGrams: 220 }],
  },
  {
    name: "Mixed Achar Gift Box", brand: "Aama ko Achar", category: "spices-and-food",
    description: "Four homestyle pickles: lapsi, mula, chilli and timur tomato. Small-batch, no preservatives.",
    variants: [{ name: "4 × 200 g", price: 1600, stock: 18, weightGrams: 1100 }],
  },
  {
    name: "Chhurpi Hard Yak Cheese", brand: "Solu Dairy", category: "spices-and-food",
    description: "Traditional smoked hard cheese from Solukhumbu. Chew slowly, or give it to your dog.",
    variants: [
      { name: "100 g", size: "100 g", price: 400, stock: 35, weightGrams: 110 },
      { name: "250 g", size: "250 g", price: 900, stock: 20, weightGrams: 270 },
    ],
  },

  // ---------------------------------------------------------------- wellness
  {
    name: "Seabuckthorn Face Oil", brand: "Mustang Botanicals", category: "wellness", featured: true,
    description: "Cold-pressed seabuckthorn berry oil from Mustang, rich in omega-7 and vitamin C. 30 ml glass dropper.",
    variants: [{ name: "30 ml", size: "30 ml", price: 1650, salePrice: 1450, stock: 28, weightGrams: 120 }],
  },
  {
    name: "Himalayan Herbal Soap Set", brand: "Mustang Botanicals", category: "wellness",
    description: "Three cold-process soaps: neem, wild turmeric and juniper. Palm-oil free.",
    variants: [{ name: "Set of 3", price: 950, stock: 45, weightGrams: 330 }],
  },
  {
    name: "Juniper Incense Sticks", brand: "Boudha Aroma", category: "wellness",
    description: "Hand-rolled dhoop from juniper and 25 Himalayan herbs, made near the Boudhanath stupa.",
    variants: [
      { name: "Pack of 30", price: 300, stock: 100, weightGrams: 80 },
      { name: "Pack of 90", price: 750, stock: 40, weightGrams: 230 },
    ],
  },
  {
    name: "Shilajit Resin", brand: "Mustang Botanicals", category: "wellness",
    description: "Purified Himalayan shilajit resin in a glass jar with a measuring spoon. 20 g.",
    status: "ARCHIVED", // discontinued: kept so old orders still display correctly
    variants: [{ name: "20 g", size: "20 g", price: 2800, stock: 0, weightGrams: 60 }],
  },
];
