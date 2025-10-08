import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Shop } from '../models/Shop';
import { Product } from '../models/Product';
import { Wallet, CommissionSetting } from '../models/Wallet';

dotenv.config();

const sampleUsers = [
  {
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah@pottery.com',
    password: 'password123',
    role: 'seller'
  },
  {
    firstName: 'Mike',
    lastName: 'Craftsman',
    email: 'mike@leather.com',
    password: 'password123',
    role: 'seller'
  },
  {
    firstName: 'Emily',
    lastName: 'Vintage',
    email: 'emily@vintage.com',
    password: 'password123',
    role: 'seller'
  },
  {
    firstName: 'John',
    lastName: 'Buyer',
    email: 'john@example.com',
    password: 'password123',
    role: 'buyer'
  }
];

const sampleShops = [
  {
    name: "Sarah's Pottery Studio",
    description: "Handcrafted ceramic pieces made with love and traditional techniques.",
    address: {
      street: "123 Craft Street",
      city: "Portland",
      state: "Oregon",
      country: "USA",
      zipCode: "97201"
    },
    phone: "+1-555-0101",
    email: "sarah@pottery.com",
    isApproved: true,
    isActive: true,
    rating: 4.8,
    totalReviews: 124
  },
  {
    name: "Craftsman Leather",
    description: "Premium leather goods handcrafted using traditional methods.",
    address: {
      street: "456 Artisan Ave",
      city: "Austin",
      state: "Texas",
      country: "USA",
      zipCode: "73301"
    },
    phone: "+1-555-0102",
    email: "mike@leather.com",
    isApproved: true,
    isActive: true,
    rating: 4.9,
    totalReviews: 89
  },
  {
    name: "Vintage Crafts Co.",
    description: "Unique vintage-style handmade items with modern functionality.",
    address: {
      street: "789 Heritage Lane",
      city: "Brooklyn",
      state: "New York",
      country: "USA",
      zipCode: "11201"
    },
    phone: "+1-555-0103",
    email: "emily@vintage.com",
    isApproved: true,
    isActive: true,
    rating: 4.7,
    totalReviews: 67
  }
];

const sampleProducts = [
  {
    name: "Handwoven Ceramic Bowl",
    description: "Beautiful handwoven ceramic bowl perfect for serving salads or decorative purposes. Each piece is unique and made with sustainable clay materials.",
    category: "Home & Living",
    subcategory: "Kitchen & Dining",
    price: 45.00,
    comparePrice: 55.00,
    sku: "POT-BOWL-001",
    trackQuantity: true,
    quantity: 15,
    images: ["/images/ceramic-bowl-1.jpg", "/images/ceramic-bowl-2.jpg"],
    materials: ["Ceramic", "Natural Clay"],
    colors: ["Earthtone", "Natural"],
    tags: ["handmade", "ceramic", "kitchen", "bowl", "sustainable"],
    isHandmade: true,
    processingTime: "3-5 business days",
    rating: 4.8,
    totalReviews: 32,
    totalSales: 156
  },
  {
    name: "Custom Leather Wallet",
    description: "Premium handcrafted leather wallet with multiple card slots and bill compartments. Can be personalized with initials.",
    category: "Accessories",
    subcategory: "Wallets",
    price: 85.00,
    sku: "LEA-WAL-001",
    trackQuantity: true,
    quantity: 25,
    images: ["/images/leather-wallet-1.jpg", "/images/leather-wallet-2.jpg"],
    materials: ["Genuine Leather", "Cotton"],
    colors: ["Brown", "Black", "Tan"],
    customizations: [
      {
        name: "Initials",
        options: ["2 Letters", "3 Letters"],
        required: false
      }
    ],
    tags: ["leather", "wallet", "custom", "accessories", "men", "women"],
    isHandmade: true,
    processingTime: "5-7 business days",
    rating: 4.9,
    totalReviews: 45,
    totalSales: 89
  },
  {
    name: "Vintage Style Jewelry Box",
    description: "Elegant vintage-style jewelry box with multiple compartments and soft velvet lining. Perfect for organizing your precious jewelry.",
    category: "Storage",
    subcategory: "Jewelry Storage",
    price: 120.00,
    sku: "VIN-JB-001",
    trackQuantity: true,
    quantity: 8,
    images: ["/images/jewelry-box-1.jpg", "/images/jewelry-box-2.jpg"],
    materials: ["Wood", "Velvet", "Metal"],
    colors: ["Antique Brown", "Cream"],
    tags: ["vintage", "jewelry", "storage", "wooden", "elegant"],
    isHandmade: true,
    processingTime: "7-10 business days",
    rating: 4.7,
    totalReviews: 23,
    totalSales: 67
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Shop.deleteMany({});
    await Product.deleteMany({});
    await Wallet.deleteMany({});
    await CommissionSetting.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = new User({
        ...userData,
        password: hashedPassword,
        isEmailVerified: true
      });
      
      const savedUser = await user.save();
      createdUsers.push(savedUser);
      
      // Create wallet for sellers
      if (userData.role === 'seller') {
        const wallet = new Wallet({
          seller: savedUser._id,
          balance: 0,
          pendingBalance: 0,
          totalEarnings: 0,
          totalWithdrawn: 0,
          currency: 'USD',
          transactions: [],
          withdrawalMethods: []
        });
        await wallet.save();
      }
    }

    console.log('Created users and wallets');

    // Create shops
    const sellers = createdUsers.filter(user => user.role === 'seller');
    const createdShops = [];
    
    for (let i = 0; i < sampleShops.length; i++) {
      const shop = new Shop({
        ...sampleShops[i],
        seller: sellers[i]._id
      });
      const savedShop = await shop.save();
      createdShops.push(savedShop);
    }

    console.log('Created shops');

    // Create products
    for (let i = 0; i < sampleProducts.length; i++) {
      const product = new Product({
        ...sampleProducts[i],
        seller: sellers[i]._id,
        shop: createdShops[i]._id
      });
      await product.save();
    }

    console.log('Created products');

    // Create commission settings
    const commissionSetting = new CommissionSetting({
      commissionRate: 0.05, // 5%
      fixedFee: 0,
      minCommission: 0.50,
      maxCommission: 100,
      isActive: true
    });
    await commissionSetting.save();

    console.log('Created commission settings');
    console.log('Database seeded successfully!');
    
    console.log('\\nSample login credentials:');
    console.log('Seller 1: sarah@pottery.com / password123');
    console.log('Seller 2: mike@leather.com / password123');
    console.log('Seller 3: emily@vintage.com / password123');
    console.log('Buyer: john@example.com / password123');

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
if (require.main === module) {
  seedDatabase();
}

export { seedDatabase };