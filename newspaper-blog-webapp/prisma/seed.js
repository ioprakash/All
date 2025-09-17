const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@newspaper.com' },
    update: {},
    create: {
      email: 'admin@newspaper.com',
      username: 'admin',
      password: hashedPassword,
      role: 'ADMINISTRATOR'
    }
  })

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'politics' },
      update: {},
      create: { name: 'Politics', slug: 'politics', description: 'Political news and analysis' }
    }),
    prisma.category.upsert({
      where: { slug: 'business' },
      update: {},
      create: { name: 'Business', slug: 'business', description: 'Business and economic news' }
    }),
    prisma.category.upsert({
      where: { slug: 'technology' },
      update: {},
      create: { name: 'Technology', slug: 'technology', description: 'Tech news and innovations' }
    }),
    prisma.category.upsert({
      where: { slug: 'sports' },
      update: {},
      create: { name: 'Sports', slug: 'sports', description: 'Sports news and updates' }
    })
  ])

  // Create sample posts
  await prisma.post.create({
    data: {
      title: 'Welcome to The Daily Herald',
      slug: 'welcome-to-daily-herald',
      content: 'This is your first post. Welcome to The Daily Herald, your trusted source for news and insights.',
      excerpt: 'Welcome to our new newspaper blog platform.',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      authorId: admin.id,
      categoryId: categories[0].id,
      seoTitle: 'Welcome to The Daily Herald - Your News Source',
      seoDescription: 'The Daily Herald brings you the latest news and insights from around the world.'
    }
  })

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })