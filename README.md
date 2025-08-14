# Next.js + PostgreSQL Auth Starter

This is a [Next.js](https://nextjs.org/) starter kit that uses [NextAuth.js](https://next-auth.js.org/) for simple email + password login, [Drizzle](https://orm.drizzle.team) as the ORM, and a [Neon Postgres](https://vercel.com/postgres) database to persist the data.

## Database Schema

This project includes a comprehensive database schema with the following tables:
- `users` - User authentication and profile data
- `contact_submissions` - Contact form submissions
- `newsletter_subscriptions` - Newsletter email subscriptions  
- `workshop_registrations` - Workshop registration data with optional friend referrals

## Getting Started

### 1. Install Dependencies

```bash
npm install
# or
pnpm install
```

### 2. Setup Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:
- `POSTGRES_URL` - Your PostgreSQL connection string
- `AUTH_SECRET` - Secret for NextAuth.js (generate at https://generate-secret.vercel.app/32)
- `DEVELOPER_TOKEN` - Token for developer/admin API endpoints
- `DELETE_TOKEN` - Separate token for delete operations
- `SMTP_*` - Email configuration for workshop confirmations

### 3. Setup Database

Run the database migration and seed scripts:

```bash
# Create tables and indexes
npm run db:migrate

# Seed with sample data
npm run db:seed

# Or do both at once
npm run db:setup
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Database Scripts

- `npm run db:migrate` - Create all database tables and indexes
- `npm run db:seed` - Populate database with sample data
- `npm run db:reset` - Drop all tables and recreate with sample data
- `npm run db:setup` - Run migrate then seed (recommended for first setup)

## Database Schema Details

### Users Table
- Supports both `username` and `email` login
- Password hashing with bcrypt
- Compatible with NextAuth.js

### Contact Submissions Table
- Name, organization, email, phone, interest, message
- Automatic timestamp tracking

### Newsletter Subscriptions Table
- Email-only subscription tracking
- Unique constraint on email addresses

### Workshop Registrations Table
- Main participant details (name, email, phone)
- Payment method ('venue' or 'online')
- Bundle selection ('89' or '199')
- Optional friend referral fields (up to 2 friends)
- Automatic timestamp tracking

## API Endpoints (Future)

The schema supports the following API endpoints:
- `POST /api/contact` - Submit contact form
- `POST /api/newsletter` - Subscribe to newsletter
- `POST /api/workshop` - Register for workshop
- `GET /api/*` - Admin endpoints (require `DEVELOPER_TOKEN`)
- `DELETE /api/*` - Delete operations (require `DELETE_TOKEN`)

## Deploy Your Own

You can clone & deploy it to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?demo-title=Next.js%20Prisma%20PostgreSQL%20Auth%20Starter&demo-description=Simple%20Next.js%2013%20starter%20kit%20that%20uses%20Next-Auth%20for%20auth%20and%20Prisma%20PostgreSQL%20as%20a%20database.&demo-url=https%3A%2F%2Fnextjs-postgres-auth.vercel.app%2F&demo-image=%2F%2Fimages.ctfassets.net%2Fe5382hct74si%2F7rsVQ1ZBSiWe9JGO6FUeZZ%2F210cba91036ca912b2770e0bd5d6cc5d%2Fthumbnail.png&project-name=Next.js%%20Prisma%20PostgreSQL%20Auth%20Starter&repository-name=nextjs-postgres-auth-starter&repository-url=https%3A%2F%2Fgithub.com%2Fvercel%2Fnextjs-postgres-auth-starter&from=templates&skippable-integrations=1&env=AUTH_SECRET&envDescription=Generate%20a%20random%20secret%3A&envLink=https://generate-secret.vercel.app/&stores=%5B%7B"type"%3A"postgres"%7D%5D)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
