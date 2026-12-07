# Milicsi AI

**An AI-powered workspace for intelligent conversations, image generation, and image editing.**

[Live Demo](https://milicsi-ai.vercel.app) · [GitHub Repository](https://github.com/MahdiDevSo/milicsi-ai)

---

## Overview

Milicsi AI is a full-stack AI application built to provide a simple, modern, and reliable workspace for interacting with artificial intelligence.

The platform combines conversational AI, AI-powered image generation, and image editing in one application, with secure authentication, persistent user data, and a responsive interface.

Designed with maintainability, security, and scalability in mind, Milicsi AI uses modern technologies and a modular application architecture.

## Features

- **AI Chat:** Interactive conversations with streaming AI responses powered by OpenRouter.
- **Conversation History:** Save, manage, and revisit previous conversations.
- **Image Generation:** Generate images from text prompts using Cloudflare Workers AI.
- **Image Editing:** Transform uploaded images using AI while preserving original images.
- **Authentication:** Email/password and Google OAuth authentication using Better Auth.
- **User Profile:** Manage account information and profile images.
- **Personalized Settings:** Configure appearance, preferences, and AI instructions.
- **Dashboard:** View account activity and application statistics.
- **Responsive Design:** Optimized for desktop, tablet, and mobile.
- **Security:** Protected API endpoints, input validation, ownership checks, and AI request rate limiting.

## Technology Stack

| Category                   | Technology                        |
|----------------------------|-----------------------------------|
| Framework                  | Next.js 16 (App Router)           |
| Language                   | TypeScript                        |
| UI                         | React, Tailwind CSS v4, shadcn/ui |
| AI Integration             | Vercel AI SDK                     |
| AI Chat                    | OpenRouter                        |
| Image Generation           | Cloudflare Workers AI             |
| Image Editing              | Cloudflare Workers AI             |
| Authentication             | Better Auth                       |
| Database                   | Neon PostgreSQL                   |
| ORM                        | Drizzle ORM                       |
| Image Storage              | Vercel Blob                       |
| Validation                 | Zod                               |
| Unit & Integration Testing | Vitest, React Testing Library     |
| End-to-End Testing         | Playwright                        |
| Deployment                 | Vercel                            |
| CI/CD                      | GitHub Actions                    |

## Architecture

Milicsi AI follows a modular full-stack architecture using Next.js App Router.

```text
src/
├── app/
│   ├── api/                # API endpoints
│   ├── chat/               # AI chat pages
│   ├── dashboard/          # User dashboard
│   ├── images/             # Image generation and editing
│   └── settings/           # Account settings
│
├── components/             # Shared UI components
│
├── db/                     # Database schemas and connection
│
├── features/
│   ├── ai/                 # AI provider integration
│   ├── chat/               # Chat interface
│   ├── conversations/      # Conversation management
│   ├── dashboard/          # Dashboard features
│   ├── images/             # Image workflows
│   └── settings/           # User preferences and profile
│
└── lib/
    ├── auth.ts             # Authentication configuration
    ├── env/                # Environment validation
    └── security/           # API security and rate limiting
```

The application separates UI components, feature logic, server-side services, database access, and security concerns.

## Getting Started

### Prerequisites

- Node.js compatible with the installed Next.js version
- npm
- PostgreSQL
- OpenRouter API key
- Cloudflare Workers AI credentials
- Google OAuth credentials for Google authentication
- Vercel Blob storage credentials

### 1. Clone the repository

```bash
git clone https://github.com/MahdiDevSo/milicsi-ai.git
cd milicsi-ai
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```dotenv
# Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/better_auth"

# Authentication
BETTER_AUTH_URL="http://localhost:3000"
BETTER_AUTH_SECRET="YOUR_SECRET"

# Google OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# OpenRouter
OPENROUTER_API_KEY=""
OPENROUTER_MODEL=""

# Cloudflare Workers AI
CLOUDFLARE_ACCOUNT_ID=""
CLOUDFLARE_API_TOKEN=""

CLOUDFLARE_IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell"
CLOUDFLARE_IMAGE_EDIT_MODEL="@cf/black-forest-labs/flux-2-klein-4b"

# Storage
BLOB_READ_WRITE_TOKEN=""

# Application
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Replace placeholders with valid credentials.

Never commit `.env.local` or production secrets to version control.

### 4. Apply database migrations

```bash
npx drizzle-kit migrate
```

Ensure that PostgreSQL is running and `DATABASE_URL` points to the intended database.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Testing & Quality

Milicsi AI uses automated tests to maintain application reliability.

```bash
# TypeScript
npx tsc --noEmit

# ESLint
npm run lint

# Database migration consistency
npx drizzle-kit check

# Unit and integration tests
npx vitest run

# End-to-end tests
npx playwright test

# Production build
npm run build
```

### Latest Verified Local Results

| Check            | Result               |
|------------------|----------------------|
| TypeScript       | Passed               |
| Drizzle Check    | Passed               |
| Vitest           | 161 tests passed     |
| Playwright       | 55 passed, 6 skipped |
| Production Build | Passed               |

These results represent local automated verification, not a complete production security certification.

## Security

Milicsi AI implements multiple application-level security controls:

- Better Auth sessions and protected routes
- Server-side authorization and data ownership checks
- Zod request validation
- PostgreSQL-backed AI rate limiting
- Request size and upload validation
- Protected image operations
- Server-side API key management
- Environment-specific configuration
- Secure production HTTPS configuration

Security testing and production monitoring remain ongoing responsibilities.

## Deployment

Milicsi AI is configured for deployment to Vercel using GitHub integration.

The deployment workflow includes:

1. Push changes to GitHub.
2. Run automated quality checks.
3. Configure production environment variables in Vercel.
4. Apply reviewed Neon PostgreSQL migrations.
5. Configure Better Auth and Google OAuth production URLs.
6. Deploy through the connected GitHub repository.
7. Perform production smoke testing and monitor application health.

**Production URL:** https://milicsi-ai.vercel.app

## Roadmap

### Version 1

- AI Chat
- Image Generation
- Image Editing
- Conversation History
- User Authentication
- Profile and Settings
- Activity Dashboard
- Automated Testing
- Production Deployment

### Future Improvements

- Retrieval-Augmented Generation (RAG)
- Document-based AI conversations
- Enhanced AI workflow capabilities
- Performance and reliability improvements

Future improvements are planned directions, not features currently available in V1.

## Author

**Mahdi Iltireh**

Full-Stack Developer · AI Engineering

GitHub: [MahdiDevSo](https://github.com/MahdiDevSo)

## License

No license is specified in this README. Refer to the repository for applicable usage and distribution terms.

---

Built with a focus on simplicity, reliability, and maintainability.