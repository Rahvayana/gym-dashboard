# Gym Dashboard

A modern gym membership management dashboard built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- 🔐 **Authentication** - Secure login with JWT tokens
- 👥 **Member Management** - Full CRUD for gym members
- 📦 **Package Management** - Create and manage membership packages
- 💳 **Membership Tracking** - Track member subscriptions
- 📊 **Dashboard** - Overview of key metrics
- 🎨 **Modern UI** - Built with Radix UI and Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **UI Components**: Radix UI primitives

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Running API server (gym-api)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

3. Start development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

### Demo Credentials

- **Admin**: admin / password123
- **Receptionist**: receptionist1 / password123
- **Manager**: manager1 / password123

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── auth/               # Authentication pages
│   │   └── login/
│   └── dashboard/          # Protected dashboard pages
│       ├── members/
│       ├── packages/
│       ├── memberships/
│       ├── attendance/
│       ├── pt-sessions/
│       ├── reports/
│       └── settings/
├── components/
│   ├── providers/          # Context providers
│   └── ui/                 # Reusable UI components
├── contexts/               # React contexts
├── services/               # API service functions
├── styles/                 # Global styles
├── types/                  # TypeScript types
└── utils/                  # Utility functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NEXT_PUBLIC_API_URL | Backend API URL | http://localhost:8080/api/v1 |

## Features Roadmap

### Completed (Phase 1)
- ✅ Authentication (Login/Logout)
- ✅ Dashboard Overview
- ✅ Member Management (CRUD)
- ✅ Package Management (CRUD)
- ✅ Membership Management

### Coming Soon (Phase 2)
- 🔄 Attendance Tracking
- 🔄 PT Session Management
- 🔄 Reports & Analytics
- 🔄 User Settings

### Future (Phase 3)
- 📱 Mobile Responsive Improvements
- 📧 Email Notifications
- 📊 Advanced Analytics
- 🔗 Third-party Integrations

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
