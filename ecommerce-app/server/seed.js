const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const sampleProducts = [
  {
    name: 'Apple iPhone 15 Pro',
    description: 'Latest iPhone with A17 Pro chip, titanium design, and advanced camera system',
    price: 129999,
    originalPrice: 149999,
    discount: 13,
    category: 'Electronics',
    subcategory: 'Smartphones',
    brand: 'Apple',
    stock: 50,
    images: [
      { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500', public_id: 'iphone15' }
    ],
    specifications: [
      { key: 'Display', value: '6.1-inch Super Retina XDR' },
      { key: 'Chip', value: 'A17 Pro' },
      { key: 'Camera', value: '48MP Main | 12MP Ultra Wide' },
      { key: 'Storage', value: '256GB' }
    ],
    isFeatured: true
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Flagship Samsung phone with S Pen, 200MP camera, and AI features',
    price: 119999,
    originalPrice: 139999,
    discount: 14,
    category: 'Electronics',
    subcategory: 'Smartphones',
    brand: 'Samsung',
    stock: 45,
    images: [
      { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500', public_id: 'galaxy-s24' }
    ],
    specifications: [
      { key: 'Display', value: '6.8-inch Dynamic AMOLED 2X' },
      { key: 'Processor', value: 'Snapdragon 8 Gen 3' },
      { key: 'Camera', value: '200MP Main' },
      { key: 'Storage', value: '512GB' }
    ],
    isFeatured: true
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise canceling wireless headphones',
    price: 34999,
    originalPrice: 39999,
    discount: 13,
    category: 'Electronics',
    subcategory: 'Audio',
    brand: 'Sony',
    stock: 100,
    images: [
      { url: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500', public_id: 'sony-headphones' }
    ],
    isFeatured: true
  },
  {
    name: 'MacBook Pro 14" M3',
    description: 'Powerful laptop with M3 chip, stunning Liquid Retina XDR display',
    price: 199999,
    originalPrice: 219999,
    discount: 9,
    category: 'Electronics',
    subcategory: 'Laptops',
    brand: 'Apple',
    stock: 30,
    images: [
      { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500', public_id: 'macbook-pro' }
    ],
    isFeatured: true
  },
  {
    name: 'Nike Air Max 270',
    description: 'Comfortable running shoes with Max Air cushioning',
    price: 8999,
    originalPrice: 12999,
    discount: 31,
    category: 'Fashion',
    subcategory: 'Shoes',
    brand: 'Nike',
    stock: 150,
    images: [
      { url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', public_id: 'nike-shoes' }
    ],
    isFeatured: false
  },
  {
    name: 'Adidas Ultraboost 22',
    description: 'Premium running shoes with Boost technology',
    price: 9999,
    originalPrice: 14999,
    discount: 33,
    category: 'Fashion',
    subcategory: 'Shoes',
    brand: 'Adidas',
    stock: 120,
    images: [
      { url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500', public_id: 'adidas-shoes' }
    ],
    isFeatured: false
  },
  {
    name: 'Levi\'s 501 Original Jeans',
    description: 'Classic straight fit jeans, the original since 1873',
    price: 4999,
    originalPrice: 6999,
    discount: 29,
    category: 'Fashion',
    subcategory: 'Clothing',
    brand: 'Levi\'s',
    stock: 200,
    images: [
      { url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', public_id: 'levis-jeans' }
    ],
    isFeatured: false
  },
  {
    name: 'Canon EOS R6 Mark II',
    description: 'Full-frame mirrorless camera with 24.2MP sensor',
    price: 249999,
    originalPrice: 269999,
    discount: 7,
    category: 'Electronics',
    subcategory: 'Cameras',
    brand: 'Canon',
    stock: 20,
    images: [
      { url: 'https://images.unsplash.com/photo-1606980702723-59d1b2895c4c?w=500', public_id: 'canon-camera' }
    ],
    isFeatured: true
  },
  {
    name: 'PlayStation 5',
    description: 'Next-gen gaming console with ultra-high speed SSD',
    price: 54999,
    originalPrice: 59999,
    discount: 8,
    category: 'Electronics',
    subcategory: 'Gaming',
    brand: 'Sony',
    stock: 40,
    images: [
      { url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=500', public_id: 'ps5' }
    ],
    isFeatured: true
  },
  {
    name: 'Dyson V15 Detect',
    description: 'Powerful cordless vacuum with laser dust detection',
    price: 64999,
    originalPrice: 74999,
    discount: 13,
    category: 'Home & Living',
    subcategory: 'Appliances',
    brand: 'Dyson',
    stock: 35,
    images: [
      { url: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=500', public_id: 'dyson-vacuum' }
    ],
    isFeatured: false
  },
  {
    name: 'The North Face Jacket',
    description: 'Waterproof and breathable outdoor jacket',
    price: 12999,
    originalPrice: 16999,
    discount: 24,
    category: 'Fashion',
    subcategory: 'Outerwear',
    brand: 'The North Face',
    stock: 80,
    images: [
      { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500', public_id: 'north-face-jacket' }
    ],
    isFeatured: false
  },
  {
    name: 'Kindle Paperwhite',
    description: 'Waterproof e-reader with 6.8" display and adjustable warm light',
    price: 13999,
    originalPrice: 15999,
    discount: 13,
    category: 'Books & Media',
    subcategory: 'E-readers',
    brand: 'Amazon',
    stock: 100,
    images: [
      { url: 'https://images.unsplash.com/photo-1592503254549-d83d24a4dfab?w=500', public_id: 'kindle' }
    ],
    isFeatured: false
  }
];

const importData = async () => {
  try {
    await Product.deleteMany();
    await User.deleteMany();

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@ecommerce.com',
      password: 'admin123',
      role: 'admin'
    });

    // Create regular user
    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user'
    });

    // Add seller to products
    const productsWithSeller = sampleProducts.map(product => ({
      ...product,
      seller: admin._id
    }));

    await Product.insertMany(productsWithSeller);

    console.log('Data Imported Successfully!');
    console.log('Admin credentials: admin@ecommerce.com / admin123');
    console.log('User credentials: john@example.com / password123');
    process.exit();
  } catch (error) {
    console.error('Error importing data:', error);
    process.exit(1);
  }
};

importData();
