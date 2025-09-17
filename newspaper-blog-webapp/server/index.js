const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

app.use(cors());
app.use(express.json());

// Simple file-based storage
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const loadData = (filename) => {
  try {
    const data = fs.readFileSync(path.join(dataDir, filename), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const saveData = (filename, data) => {
  fs.writeFileSync(path.join(dataDir, filename), JSON.stringify(data, null, 2));
};

// Initialize sample data
const initData = async () => {
  const users = loadData('users.json');
  const posts = loadData('posts.json');
  const categories = loadData('categories.json');

  if (users.length === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const sampleUsers = [
      {
        id: '1',
        email: 'admin@newspaper.com',
        username: 'admin',
        password: hashedPassword,
        role: 'ADMINISTRATOR'
      }
    ];
    saveData('users.json', sampleUsers);
  }

  if (categories.length === 0) {
    const sampleCategories = [
      { id: '1', name: 'Politics', slug: 'politics', description: 'Political news' },
      { id: '2', name: 'Business', slug: 'business', description: 'Business news' },
      { id: '3', name: 'Technology', slug: 'technology', description: 'Tech news' },
      { id: '4', name: 'Sports', slug: 'sports', description: 'Sports news' }
    ];
    saveData('categories.json', sampleCategories);
  }

  if (posts.length === 0) {
    const samplePosts = [
      {
        id: '1',
        title: 'Breaking: Major Economic Summit Concludes',
        slug: 'major-economic-summit-concludes',
        content: 'World leaders gathered today to discuss global economic policies and trade agreements that will shape the future of international commerce.',
        excerpt: 'World leaders discuss global economic policies in historic summit.',
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        authorId: '1',
        categoryId: '2',
        author: { username: 'admin' },
        category: { name: 'Business', slug: 'business' }
      },
      {
        id: '2',
        title: 'AI Revolution in Healthcare Shows Promise',
        slug: 'ai-revolution-healthcare-promise',
        content: 'Artificial intelligence is transforming healthcare with breakthrough technologies that promise to revolutionize patient care and medical diagnosis.',
        excerpt: 'AI breakthrough promises revolutionary healthcare advances.',
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        authorId: '1',
        categoryId: '3',
        author: { username: 'admin' },
        category: { name: 'Technology', slug: 'technology' }
      },
      {
        id: '3',
        title: 'Championship Finals Set for Weekend',
        slug: 'championship-finals-weekend',
        content: 'The most anticipated sporting event of the year is set to take place this weekend as two powerhouse teams prepare for the ultimate showdown.',
        excerpt: 'Championship finals promise exciting weekend of sports.',
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        authorId: '1',
        categoryId: '4',
        author: { username: 'admin' },
        category: { name: 'Sports', slug: 'sports' }
      },
      {
        id: '4',
        title: 'New Legislation Passes with Bipartisan Support',
        slug: 'new-legislation-bipartisan-support',
        content: 'In a rare show of unity, lawmakers from both parties came together to pass significant legislation that addresses key national priorities.',
        excerpt: 'Lawmakers unite to pass important national legislation.',
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        authorId: '1',
        categoryId: '1',
        author: { username: 'admin' },
        category: { name: 'Politics', slug: 'politics' }
      }
    ];
    saveData('posts.json', samplePosts);
  }
};

// Auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Access denied' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const users = loadData('users.json');
    req.user = users.find(u => u.id === decoded.id);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const users = loadData('users.json');
  
  const user = users.find(u => u.email === email);
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ id: user.id }, JWT_SECRET);
  res.json({ 
    token, 
    user: { id: user.id, email: user.email, username: user.username, role: user.role } 
  });
});

// Posts routes
app.get('/api/posts', (req, res) => {
  const posts = loadData('posts.json');
  const { category, status = 'PUBLISHED' } = req.query;
  
  let filteredPosts = posts.filter(post => post.status === status);
  
  if (category) {
    filteredPosts = filteredPosts.filter(post => 
      post.category && post.category.slug === category
    );
  }
  
  res.json(filteredPosts);
});

app.get('/api/posts/:slug', (req, res) => {
  const posts = loadData('posts.json');
  const post = posts.find(p => p.slug === req.params.slug);
  
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
});

app.post('/api/posts', auth, (req, res) => {
  const { title, content, excerpt, categoryId, status } = req.body;
  const posts = loadData('posts.json');
  const categories = loadData('categories.json');
  
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const category = categories.find(c => c.id === categoryId);
  
  const newPost = {
    id: String(posts.length + 1),
    title,
    slug,
    content,
    excerpt,
    status: status || 'DRAFT',
    publishedAt: status === 'PUBLISHED' ? new Date().toISOString() : null,
    authorId: req.user.id,
    categoryId,
    author: { username: req.user.username },
    category: category || null
  };
  
  posts.push(newPost);
  saveData('posts.json', posts);
  res.json(newPost);
});

// Categories routes
app.get('/api/categories', (req, res) => {
  const categories = loadData('categories.json');
  res.json(categories);
});

const PORT = process.env.PORT || 3001;

initData().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Sample login: admin@newspaper.com / admin123');
  });
});