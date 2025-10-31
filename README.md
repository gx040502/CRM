# CRM Application

A modern Customer Relationship Management system with AI-powered features built on [Next.js](https://nextjs.org). This application helps businesses manage customer interactions, track sales, and leverage AI to enhance productivity and decision-making.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v20 or higher recommended)
- **npm** (comes with Node.js)
- **Database** - PostgreSQL, MySQL, or another Prisma-supported database
- **Git** (for version control)

## Getting Started

Follow these steps to set up the application for development:

### 1. Environment Configuration

Create a `.env` file in the root directory using the `.env.example` template:

```bash
cp .env.example .env
```

Then, open the `.env` file and fill in the required values:

- `DATABASE_URL` - Your database connection string
- `ADMIN_PASSWORD` - Password for the admin account

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

Push the Prisma schema to your database:

```bash
npm run db:push
```

Seed the database with initial data:

```bash
npm run db:seed
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Available Scripts

### Development

- `npm run dev` - Start the development server on [http://localhost:3000](http://localhost:3000)
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint to check code quality

### Database Management

- `npm run db:push` - Push the Prisma schema to your database (without migrations)
- `npm run db:migrate` - Create and apply migrations
- `npm run db:seed` - Seed the database with initial data
- `npm run db:reset` - Reset the database (WARNING: deletes all data)
- `npm run db:format` - Format the Prisma schema file

### Code Quality

- `npm run prettier` - Check code formatting
- `npm run prettier:fix` - Automatically fix code formatting
- `npm run format` - Format both Prisma schema and code files
- `npm run knip` - Find unused files, dependencies, and exports
