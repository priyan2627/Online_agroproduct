const bcrypt = require('bcryptjs');
const { query, getOne, run } = require('./db');

const initialProducts = [
  // --- FRUITS ---
  {
    name: 'Fresh Red Apple',
    category: 'fruits',
    description: 'Crisp, juicy, and naturally sweet Shimla apples delivered fresh from organic orchards.',
    image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 120,
    unit: 'kg',
    stock_quantity: 100,
    freshness: '99% Organic Fresh',
    discount_percent: 10
  },
  {
    name: 'Organic Yellow Banana',
    category: 'fruits',
    description: 'Rich in potassium, fresh Robusta bananas ripened naturally without artificial chemicals.',
    image_url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 50,
    unit: 'kg',
    stock_quantity: 120,
    freshness: '100% Farm Fresh',
    discount_percent: 0
  },
  {
    name: 'Juicy Nagpur Orange',
    category: 'fruits',
    description: 'Citrusy, Vitamin-C packed sweet oranges picked directly from Maharashtra groves.',
    image_url: 'https://images.unsplash.com/photo-1582979512210-99b6a53385f9?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 80,
    unit: 'kg',
    stock_quantity: 80,
    freshness: '97% Fresh Harvest',
    discount_percent: 5
  },
  {
    name: 'Alphonso Mango',
    category: 'fruits',
    description: 'King of fruits! Ultra-sweet, aromatic, premium Ratnagiri Alphonso mangoes.',
    image_url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 150,
    unit: 'kg',
    stock_quantity: 60,
    freshness: '100% Tree Ripe',
    discount_percent: 15
  },
  {
    name: 'Fresh Black Grapes',
    category: 'fruits',
    description: 'Seedless, extra sweet black grapes sourced from Nashik vineyards.',
    image_url: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 90,
    unit: 'kg',
    stock_quantity: 75,
    freshness: '98% Farm Fresh',
    discount_percent: 0
  },
  {
    name: 'Ruby Pomegranate',
    category: 'fruits',
    description: 'Deep red pearls bursting with antioxidant-rich juice.',
    image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 140,
    unit: 'kg',
    stock_quantity: 50,
    freshness: '99% Fresh Harvest',
    discount_percent: 10
  },
  {
    name: 'Sweet Watermelon',
    category: 'fruits',
    description: 'Hydrating, vibrant red sweet watermelon perfect for hot sunny days.',
    image_url: 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 40,
    unit: 'kg',
    stock_quantity: 90,
    freshness: '100% Field Picked',
    discount_percent: 0
  },
  {
    name: 'Ripe Papaya',
    category: 'fruits',
    description: 'Digestion-friendly, glowing yellow papayas rich in natural papain enzymes.',
    image_url: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 60,
    unit: 'kg',
    stock_quantity: 40,
    freshness: '96% Organic Fresh',
    discount_percent: 0
  },
  {
    name: 'Farm Guava (Amrood)',
    category: 'fruits',
    description: 'Crisp green skin with sweet pinkish white pulp packed with dietary fiber.',
    image_url: 'https://images.unsplash.com/photo-1536511135882-ab0611e9f1a2?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 70,
    unit: 'kg',
    stock_quantity: 65,
    freshness: '98% Farm Fresh',
    discount_percent: 5
  },
  {
    name: 'Golden Pineapple',
    category: 'fruits',
    description: 'Tangy-sweet tropical pineapples freshly harvested from Kerala farms.',
    image_url: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 90,
    unit: 'kg',
    stock_quantity: 45,
    freshness: '97% Sweet Harvest',
    discount_percent: 10
  },

  // --- VEGETABLES ---
  {
    name: 'Farm Fresh Tomato',
    category: 'vegetables',
    description: 'Firm, ripe red tomatoes perfect for curries, salads, and fresh soups.',
    image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 40,
    unit: 'kg',
    stock_quantity: 150,
    freshness: '99% Daily Harvest',
    discount_percent: 0
  },
  {
    name: 'Organic Potato',
    category: 'vegetables',
    description: 'Clean, starch-rich golden potatoes suitable for boiling, baking, or frying.',
    image_url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 35,
    unit: 'kg',
    stock_quantity: 200,
    freshness: '100% Farm Fresh',
    discount_percent: 0
  },
  {
    name: 'Red Onion',
    category: 'vegetables',
    description: 'Pungent, flavorful Nashik red onions essential for daily Indian cooking.',
    image_url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cf?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 45,
    unit: 'kg',
    stock_quantity: 180,
    freshness: '98% Farm Fresh',
    discount_percent: 0
  },
  {
    name: 'Crunchy Carrot',
    category: 'vegetables',
    description: 'Sweet Ooty orange carrots loaded with Beta-Carotene and natural juice.',
    image_url: 'https://images.unsplash.com/photo-1598170845058-12ef4a45753b?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 60,
    unit: 'kg',
    stock_quantity: 90,
    freshness: '99% Crisp Harvest',
    discount_percent: 10
  },
  {
    name: 'Fresh Purple Brinjal',
    category: 'vegetables',
    description: 'Glossy purple eggplants ideal for Bharta, curries, and grilling.',
    image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 50,
    unit: 'kg',
    stock_quantity: 70,
    freshness: '97% Farm Fresh',
    discount_percent: 5
  },
  {
    name: 'Green Cabbage',
    category: 'vegetables',
    description: 'Tightly wrapped, crisp green cabbage heads harvested daily.',
    image_url: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 30,
    unit: 'kg',
    stock_quantity: 80,
    freshness: '99% Field Fresh',
    discount_percent: 0
  },
  {
    name: 'Fresh Cauliflower',
    category: 'vegetables',
    description: 'Snow-white florets with green outer leaves, pesticide-free.',
    image_url: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 40,
    unit: 'kg',
    stock_quantity: 60,
    freshness: '98% Farm Fresh',
    discount_percent: 0
  },
  {
    name: 'French Beans',
    category: 'vegetables',
    description: 'Tender, snap-fresh green beans packed with vitamins and minerals.',
    image_url: 'https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 70,
    unit: 'kg',
    stock_quantity: 75,
    freshness: '100% Tender Fresh',
    discount_percent: 15
  },
  {
    name: 'Organic Beetroot',
    category: 'vegetables',
    description: 'Earthy red beetroots high in nitrates, iron, and fiber.',
    image_url: 'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 50,
    unit: 'kg',
    stock_quantity: 65,
    freshness: '98% Organic',
    discount_percent: 0
  },
  {
    name: 'Fresh Palak (Spinach)',
    category: 'vegetables',
    description: 'Lush green spinach leaves washed and bunched fresh from local green gardens.',
    image_url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 25,
    unit: 'kg',
    stock_quantity: 110,
    freshness: '100% Morning Picked',
    discount_percent: 0
  },

  // --- PULSES ---
  {
    name: 'Premium Toor Dal (Arhar)',
    category: 'pulses',
    description: 'Unpolished, protein-dense yellow pigeon peas for authentic Indian Dal Tadka.',
    image_url: 'https://images.unsplash.com/photo-1585994191611-726a884f2081?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 160,
    unit: 'kg',
    stock_quantity: 100,
    freshness: '100% Natural Unpolished',
    discount_percent: 5
  },
  {
    name: 'Yellow Moong Dal',
    category: 'pulses',
    description: 'Light, easy to digest split yellow mung beans rich in plant protein.',
    image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 140,
    unit: 'kg',
    stock_quantity: 90,
    freshness: '100% Pure Organic',
    discount_percent: 0
  },
  {
    name: 'Whole Black Urad Dal',
    category: 'pulses',
    description: 'Nutritious black gram beans perfect for preparing rich Dal Makhani and batter.',
    image_url: 'https://images.unsplash.com/photo-1585994191611-726a884f2081?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 150,
    unit: 'kg',
    stock_quantity: 85,
    freshness: '100% Natural',
    discount_percent: 10
  },
  {
    name: 'Chana Dal',
    category: 'pulses',
    description: 'Split Bengal gram pulses ideal for savory snacks, curries, and sweets.',
    image_url: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 110,
    unit: 'kg',
    stock_quantity: 95,
    freshness: '99% Cleaned & Sorted',
    discount_percent: 0
  },
  {
    name: 'Red Masoor Dal',
    category: 'pulses',
    description: 'Fast-cooking split red lentils with rich flavor and smooth texture.',
    image_url: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 120,
    unit: 'kg',
    stock_quantity: 110,
    freshness: '100% Unpolished',
    discount_percent: 5
  },
  {
    name: 'Organic Green Gram (Whole Moong)',
    category: 'pulses',
    description: 'Whole green mung beans excellent for sprouting and healthy salads.',
    image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 130,
    unit: 'kg',
    stock_quantity: 80,
    freshness: '100% Sprout-Ready',
    discount_percent: 0
  },
  {
    name: 'Kabuli Chickpeas (Chole)',
    category: 'pulses',
    description: 'Large, creamy white chickpeas for delicious North Indian Chole Bhature.',
    image_url: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 140,
    unit: 'kg',
    stock_quantity: 120,
    freshness: '100% Premium Quality',
    discount_percent: 10
  },
  {
    name: 'Split White Urad Dal',
    category: 'pulses',
    description: 'Skinless split black gram pulses for fluffy Idlis, crisp Dosas, and Vadas.',
    image_url: 'https://images.unsplash.com/photo-1585994191611-726a884f2081?auto=format&fit=crop&w=600&q=80',
    price_per_kg: 145,
    unit: 'kg',
    stock_quantity: 70,
    freshness: '99% Cleaned',
    discount_percent: 0
  }
];

const seedDatabase = async () => {
  try {
    // 1. Seed Users (Admin & Sample User)
    const adminExists = await getOne(`SELECT * FROM users WHERE email = ?`, ['admin@agroweb.com']);
    if (!adminExists) {
      const adminPassHash = await bcrypt.hash('admin123', 10);
      await run(`
        INSERT INTO users (name, email, phone, password_hash, role)
        VALUES (?, ?, ?, ?, ?)
      `, ['Agro Admin', 'admin@agroweb.com', '9876543210', adminPassHash, 'admin']);
      console.log('Seeded default Admin user: admin@agroweb.com / admin123');
    }

    const demoUserExists = await getOne(`SELECT * FROM users WHERE email = ?`, ['user@agroweb.com']);
    if (!demoUserExists) {
      const userPassHash = await bcrypt.hash('user123', 10);
      const res = await run(`
        INSERT INTO users (name, email, phone, password_hash, role)
        VALUES (?, ?, ?, ?, ?)
      `, ['Rahul Sharma', 'user@agroweb.com', '9812345678', userPassHash, 'customer']);
      
      // Seed initial default address for user
      await run(`
        INSERT INTO addresses (user_id, full_name, phone, house_no, street, area, city, state, pincode, landmark, is_default)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `, [res.id, 'Rahul Sharma', '9812345678', 'Flat 402, Green Acres', 'MG Road', 'Indiranagar', 'Bengaluru', 'Karnataka', '560038', 'Near Metro Station']);
      console.log('Seeded default Demo user: user@agroweb.com / user123');
    }

    // 2. Seed Products if count is 0
    const countRow = await getOne(`SELECT COUNT(*) as count FROM products`);
    if (countRow && countRow.count === 0) {
      for (const p of initialProducts) {
        await run(`
          INSERT INTO products (name, category, description, image_url, price_per_kg, unit, stock_quantity, freshness, is_available, discount_percent)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        `, [p.name, p.category, p.description, p.image_url, p.price_per_kg, p.unit, p.stock_quantity, p.freshness, p.discount_percent]);
      }
      console.log(`Seeded ${initialProducts.length} initial produce products into database.`);
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
};

module.exports = { seedDatabase };
