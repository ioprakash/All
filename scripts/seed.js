require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['superuser', 'admin', 'user', 'guest'], default: 'user' },
  isActive: { type: Boolean, default: true },
  refreshTokens: [{ token: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard');
    
    // Clear existing users
    await User.deleteMany({});
    
    const users = [
      {
        username: 'superuser',
        email: 'super@example.com',
        password: await bcrypt.hash('SuperUser123!', 12),
        role: 'superuser'
      },
      {
        username: 'admin',
        email: 'admin@example.com',
        password: await bcrypt.hash('Admin123!', 12),
        role: 'admin'
      },
      {
        username: 'user',
        email: 'user@example.com',
        password: await bcrypt.hash('User123!', 12),
        role: 'user'
      },
      {
        username: 'guest',
        email: 'guest@example.com',
        password: await bcrypt.hash('Guest123!', 12),
        role: 'guest'
      }
    ];
    
    await User.insertMany(users);
    
    console.log('Database seeded successfully!');
    console.log('Demo accounts:');
    console.log('- superuser / SuperUser123!');
    console.log('- admin / Admin123!');
    console.log('- user / User123!');
    console.log('- guest / Guest123!');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedUsers();
