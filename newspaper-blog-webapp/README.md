# Newspaper Blog WebApp

A modern, newspaper-style blog platform built with Next.js 14, TypeScript, and Tailwind CSS. Features a WordPress-like CMS with role-based permissions and AWS-ready architecture.

## Features

### Public Site
- 📰 Newspaper-style homepage with hero grid layout
- 🏷️ Category and tag-based article organization
- 📱 Responsive design with dark mode support
- 🔍 Search functionality
- 💬 Comment system
- 📊 SEO optimization with meta tags

### CMS (Admin Panel)
- ✍️ Rich text post editor with Markdown support
- 📂 Category and tag management
- 🖼️ Media library with image upload
- 💬 Comment moderation
- ⏰ Scheduled publishing
- 🎯 SEO fields (title, description, Open Graph)
- 👥 User role management

### User Roles (WordPress-like)
- **Administrator**: Full system access
- **Editor**: Publish posts, edit others' posts, moderate comments
- **Author**: Publish own posts
- **Contributor**: Edit own posts (requires approval)
- **Subscriber**: Read access only

## Tech Stack

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT with role-based permissions
- **Styling**: Tailwind CSS with newspaper-inspired design

## Quick Start

1. **Clone and install dependencies**
   ```bash
   cd newspaper-blog-webapp
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database URL and JWT secret
   ```

3. **Set up database**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

4. **Start development servers**
   ```bash
   # Terminal 1: Backend API
   npm run server

   # Terminal 2: Frontend
   npm run dev
   ```

5. **Access the application**
   - Public site: http://localhost:3000
   - Admin panel: http://localhost:3000/admin

## Project Structure

```
newspaper-blog-webapp/
├── app/                    # Next.js 14 app directory
│   ├── components/         # Reusable React components
│   ├── admin/             # CMS admin panel
│   └── globals.css        # Global styles
├── server/                # Express.js backend API
├── prisma/               # Database schema and migrations
└── README.md
```

## AWS Deployment Ready

This project is designed for AWS deployment with:
- **Amazon RDS** for PostgreSQL database
- **Amazon S3** for media storage
- **Amazon CloudFront** for CDN
- **Amazon Cognito** for authentication (optional)
- **Amazon OpenSearch** for advanced search
- **AWS CDK** for infrastructure as code

## Development

### Adding New Features
1. Update Prisma schema for database changes
2. Add API endpoints in `server/index.js`
3. Create React components in `app/components/`
4. Update TypeScript interfaces as needed

### Role Permissions
The system uses WordPress-like capabilities:
- `publish_posts`: Can publish posts
- `edit_others_posts`: Can edit posts by other users
- `moderate_comments`: Can approve/reject comments
- `manage_categories`: Can create/edit categories

## License

MIT License - see LICENSE file for details.