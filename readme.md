# 🌱 EcoStudent

A location-aware, AI-powered web platform for students to buy, sell, exchange, or donate books, uniforms, and educational items.

## 🚀 Overview

EcoStudent makes it easier for students to connect with others nearby to find or offer educational resources. The platform utilizes AI for intelligent categorization and provides a secure, interactive environment for student exchanges.

## 🛠️ Tech Stack

EcoStudent is structured as a **Monorepo** using [Turborepo](https://turbo.build/).

- **Frontend (`apps/frontend`)**: Built with [Next.js](https://nextjs.org/) (App Router), React 19, Tailwind CSS 4, and Framer Motion for beautiful, responsive UI. Uses MapLibre GL for location features and Socket.io for real-time chat.
- **Backend (`apps/backend`)**: A robust [NestJS](https://nestjs.com/) REST API. Uses Prisma as the ORM with a PostgreSQL database. Features Passport.js for authentication (JWT, Local, Google OAuth), Google Cloud Storage for media, and Socket.io for real-time communication.
- **AI Integration (`apps/ai`)**: Incorporates AI features (such as Google GenAI) for smart recommendations and categorizations.

## 📁 Project Structure

```text
ecostudent/
├── apps/
│   ├── ai/            # AI services and scripts
│   ├── backend/       # NestJS backend application
│   └── frontend/      # Next.js frontend application
├── packages/
│   ├── eslint-config/ # Shared ESLint configurations
│   ├── shared/        # Shared code/types across apps
│   ├── typescript-config/ # Shared tsconfig
│   └── ui/            # Shared UI components
├── seed/              # Database seeding scripts
└── package.json       # Root package.json with Turbo scripts
```

## 🧩 Features

- **✅ User Authentication**: Secure login, signup, and role management (Local + OAuth).
- **📚 Item Listing**: Easily list books, uniforms, and other educational materials.
- **🧭 Location-Based Search**: Find listings near your location using integrated maps.
- **💬 Real-Time Chat**: Negotiate and connect instantly with Socket.io.
- **🧠 AI Recommendations**: Smart categorization and AI-assisted item features.
- **💳 Secure Payments**: Integrated payment gateways (e.g., JazzCash, Easypaisa).
- **⭐ Ratings & Feedback**: Build trust within the student community.

## 🚦 Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v11+ recommended)
- PostgreSQL (running locally or accessible via URL)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/codecraftbilal/ecostudent.git
   cd ecostudent
   ```

2. **Install dependencies:**
   Run the following from the root directory to install dependencies for all apps and packages:
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   - Create a `.env` file in `apps/backend` (copy from `.env.example` if available). You'll need to set your `DATABASE_URL`, `JWT_SECRET`, and Google/payment API keys.
   - Create a `.env.local` file in `apps/frontend` with necessary frontend environment variables (like API URL and Google Maps/MapLibre keys).

4. **Database Setup:**
   - From the `apps/backend` directory, apply Prisma migrations and generate the client:
     ```bash
     cd apps/backend
     npx prisma migrate dev
     ```
   - (Optional) Seed the database:
     ```bash
     npm run db:seed
     ```

### Running Locally

Thanks to Turborepo, you can start the entire stack with a single command from the root directory:

```bash
npm run dev
```

This will concurrently start:
- Frontend on [http://localhost:3000](http://localhost:3000)
- Backend on [http://localhost:8000](http://localhost:8000) (or whichever port is configured)

## 🛠️ Available Scripts

From the root of the project, you can run the following Turbo commands:

- `npm run dev` — Starts all applications in development mode.
- `npm run build` — Builds all apps and packages.
- `npm run lint` — Runs ESLint across the codebase.
- `npm run format` — Formats all code using Prettier.
- `npm run check-types` — Runs TypeScript compiler checks.

## ♻️ How to Contribute

1. **Fork the repo**
2. **Create a branch**: `git checkout -b feat/your-feature-name`
3. **Make your changes** and ensure they follow the formatting guidelines (`npm run format`)
4. **Test your code**: Make sure the app builds and lints successfully.
5. **Open a Pull Request** with a descriptive title and details.

*Please follow the conventional commit messages format: `type(scope): description` (e.g., `feat(auth): add google login`).*

## 🧾 License

MIT License. See [LICENSE](LICENSE) for details.

## ✉️ Contact

- **Maintainer**: Muhammad Bilal Khan
- **Email**: [bilalkhan751150@gmail.com](mailto:bilalkhan751150@gmail.com)
- **Repository**: [codecraftbilal/ecostudent](https://github.com/codecraftbilal/ecostudent)