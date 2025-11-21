# Sales Horizon CRM

A modern Customer Relationship Management system with AI-powered features built on [Next.js](https://nextjs.org). This application helps businesses manage customer interactions, track sales opportunities, and leverage AI to enhance productivity across multiple business units.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [User Roles & Permissions](#user-roles--permissions)
- [Database Models](#database-models)
- [AI Features](#ai-features)
- [Integrations](#integrations)

## Features

### Core CRM Functionality

- **Dashboard** - Real-time metrics including:
  - Total contacts (monthly and overall)
  - Active and non-active deals count
  - Expected and realized revenue tracking
  - Revenue time-series charts

- **Contact Management**
  - Create, update, and organize contacts
  - Track contact details (name, email, phone, LinkedIn, job title)
  - Associate contacts with companies
  - View contact activity history
  - Link deals to contacts

- **Company Management**
  - Manage company information (name, industry, website, address, registration number)
  - View all contacts within a company
  - Track company-related activities
  - Access deals linked to company contacts

- **Deal Pipeline**
  - Track sales opportunities through a 12-stage pipeline:
    - **Non-Active:** NEW, CONTACTED, INTERESTED, DELAYED, LOST
    - **Active:** QUALIFIED, FOLLOW_UP, MEETING_PRESENTATION, DEMO_POC, PROPOSAL_SENT, NEGOTIATION
    - **Closed:** WON
  - Kanban-style board for visual pipeline management
  - Track expected and actual values
  - Monitor close dates

- **Activity Tracking**
  - Log customer interactions with 8 activity types:
    - CALL, EMAIL, MEETING, PROPOSAL_SENT, FOLLOW_UP, DEMO_POC, COMMERCIAL_SCHEDULE_SENT, PO_ISSUED
  - Link activities to contacts and deals
  - Maintain comprehensive interaction history

- **Task Management**
  - Create and assign tasks with 8 status levels:
    - NOT_STARTED, PLANNING, IN_PROGRESS, ON_HOLD, REVIEW, COMPLETED, KIV, CANCELLED
  - Drag-and-drop task status updates
  - Track start and due dates

- **Calendar Integration**
  - Google Calendar integration (read-only)
  - View upcoming events with timezone support

### Manager & Admin Features

- **Sales KPI Dashboard** - Comprehensive sales metrics and performance tracking
- **User Management** - Create team members, assign roles and sales targets
- **System Logs** - Audit trail of all system changes (CREATE, UPDATE, DELETE)

### User Features

- **Settings Page**
  - Update username and email
  - Change password
  - Configure Gemini AI API key for OCR features
  - View personal statistics

### AI-Powered Features

- **Business Card OCR** - Upload business card images to automatically extract:
  - Contact details (name, email, phone, job title, LinkedIn)
  - Company information (name, industry, registration number)
  - Optimized for Malaysian company formats (Sdn Bhd)

## Technology Stack

### Frontend

- **Next.js 16.0.3** - React framework with App Router
- **React 19.2.0** - UI library with React Compiler enabled
- **TypeScript 5.x** - Type-safe development
- **Tailwind CSS 4.x** - Utility-first CSS framework
- **Radix UI** - Headless component library
- **Recharts** - Data visualization and charts
- **React Hook Form + Zod** - Form handling and validation
- **Lucide React** - Icon library

### Backend

- **Next.js API Routes & Server Actions** - Backend API
- **Prisma 6.19.0** - Type-safe ORM with Accelerate extension
- **PostgreSQL/MySQL** - Relational database
- **bcryptjs** - Password hashing

### State Management & Utilities

- **Zustand** - Client-side state management
- **date-fns** - Date manipulation with timezone support
- **@dnd-kit/core** - Drag and drop functionality
- **react-dropzone** - File upload handling

### Integrations

- **Google Generative AI (Gemini)** - Business card OCR processing
- **Google Calendar API** - Event fetching and display
- **Google OAuth** - Social authentication support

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

```env
NODE_ENV=development                      # Environment (development or production)
DATABASE_URL=                             # Your database connection string
ADMIN_PASSWORD=                           # Password for the admin account
GOOGLE_PUBLIC_CALENDAR_ID=               # (Optional) Google Calendar ID for calendar integration
GOOGLE_API_KEY=                          # (Optional) Google Calendar API key
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

Push the Prisma schema to your database:

```bash
npm run db:push
```

Seed the database with the admin user:

```bash
npm run db:seed
```

This creates an admin account with:

- Email: `admin@sales.com`
- Password: The value you set in `ADMIN_PASSWORD`
- Role: ADMIN

### 4. (Optional) Seed Development Data

To populate the database with sample companies and contacts for development:

```bash
npm run db:seed-dev
```

This will create:

- A sample company (Fake Company)
- Two sample contacts (Alice Tan and David Wong)

**Note:** The development seed requires the admin user to exist first, so run `npm run db:seed` before `npm run db:seed-dev`.

### 5. Run the Development Server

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
- `npm run db:seed` - Seed the database with admin user
- `npm run db:seed-dev` - Seed with sample development data (companies and contacts)
- `npm run db:reset` - Reset the database (WARNING: deletes all data)
- `npm run db:format` - Format the Prisma schema file

### Code Quality

- `npm run prettier` - Check code formatting
- `npm run prettier:fix` - Automatically fix code formatting
- `npm run format` - Format both Prisma schema and code files
- `npm run knip` - Find unused files, dependencies, and exports

## Project Structure

```
crm/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── actions/            # Server actions for data operations
│   │   ├── api/                # API routes (OCR endpoint)
│   │   ├── calendar/           # Calendar page
│   │   ├── companies/          # Company management
│   │   ├── contacts/           # Contact management
│   │   ├── dashboard/          # Main dashboard
│   │   ├── deals/              # Deal/opportunity pipeline
│   │   ├── logs/               # System logs (managers only)
│   │   ├── sales-kpi/          # Sales KPI dashboard (managers only)
│   │   ├── settings/           # User settings
│   │   ├── tasks/              # Task management
│   │   ├── users/              # User management (managers only)
│   │   └── page.tsx            # Login page
│   ├── components/             # React components
│   │   ├── ui/                 # Radix UI components (shadcn ui)
│   │   └── [feature]/          # Feature-specific components
│   ├── hooks/                  # React hooks
│   ├── lib/                    # Utilities and helpers
│   │   ├── auth.ts             # Authentication utilities
│   │   ├── prisma.ts           # Prisma client
│   │   ├── prompts/            # AI prompts
│   │   └── utils.ts            # Helper functions
│   ├── schemas/                # Zod validation schemas
│   ├── stores/                 # Zustand state management
│   └── types/                  # TypeScript type definitions
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── seed.ts                 # Initial seed (admin user)
│   └── seed-dev.ts             # Development seed (sample data)
├── public/                     # Static assets
├── .env.example                # Environment variables template
├── next.config.ts              # Next.js configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

## User Roles & Permissions

The application supports three user roles with different access levels:

### MEMBER (Standard User)

- Access to: Dashboard, Contacts, Companies, Deals, Tasks, Calendar, Settings
- Can manage their own contacts and deals
- Cannot access: User Management, Sales KPI Dashboard, System Logs

### MANAGER

- All MEMBER permissions
- Additional access to:
  - Sales KPI Dashboard
  - User Management (create and manage team members)
  - System Logs (audit trail)

### ADMIN

- Full system access
- All MANAGER permissions
- Highest level of control

## Database Models

All details can be found in schema.prisma in the prisma folder

### Core Entities

- **User** - System users with role-based permissions
  - Roles: MEMBER, MANAGER, ADMIN
  - Business Units: ASPL_DIGITALISATION, ASPL_AUTOMATION, ASPL_ELECTRIFICATION, PIXEVISION, OPENRE
  - Tracks sales targets and personal Gemini API keys

- **Company** - Organizations and businesses
  - Includes industry, website, address, registration number
  - Linked to multiple contacts

- **Contact** - Individual contacts
  - Personal details (name, email, phone, LinkedIn, job title)
  - Linked to a company and owner (user)
  - Associated with deals and activities

- **Deal** - Sales opportunities
  - 12-stage pipeline (NEW → WON/LOST)
  - Expected and actual values
  - Linked to contact and owner
  - Activity tracking

- **Activity** - Customer interactions
  - 8 activity types (CALL, EMAIL, MEETING, etc.)
  - Linked to users, contacts, and deals

- **Task** - Work items
  - 8 status levels (NOT_STARTED → COMPLETED)
  - Start and due dates
  - Assigned to users

- **Session** - User authentication sessions
  - Cookie-based with 7-day expiration

- **Log** - Audit trail
  - Tracks CREATE, UPDATE, DELETE actions
  - Records entity changes with user attribution

## AI Features

### Business Card OCR

The application includes AI-powered business card scanning using Google's Gemini AI:

1. **Setup**: Users configure their Gemini API key in Settings
2. **Usage**: Upload a business card image when creating a contact
3. **Processing**: Gemini extracts contact and company information
4. **Result**: Pre-populated contact form with extracted data

**Supported Data Extraction:**

- Contact: Name, email, phone, job title, LinkedIn
- Company: Name, industry, registration number (optimized for Malaysian formats)

**API Endpoint:** `src/app/api/ocr/route.ts`

## Integrations

### Google Calendar

Displays events from a PUBLIC Google Calendar:

1. Set `GOOGLE_PUBLIC_CALENDAR_ID` and `GOOGLE_API_KEY` in `.env`
2. Access the calendar view at `/calendar`
3. View upcoming events with timezone support

**Configuration:** Read-only access to public calendars

## Development

The project uses:

- **React Compiler** for automatic optimizations
- **Server Actions** for type-safe data mutations
- **Zod validation** for runtime type checking
- **Prisma** for type-safe database queries
- **ESLint** and **Prettier** for code quality

## Deployment

The application is configured for standalone deployment (Docker-ready):

```bash
npm run build
npm run start
```

Ensure all environment variables are set in production.

## License

This project is private and proprietary.
