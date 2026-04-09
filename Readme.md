EventHub - Complete README.md
# EventHub - Event Management Platform

![EventHub Banner](https://via.placeholder.com/1200x400/6366f1/ffffff?text=EventHub)

[

![Go Version](https://img.shields.io/badge/Go-1.21-blue.svg)](https://golang.org/)
[

![React Version](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org/)
[

![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[

![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

EventHub is a full-featured event management platform that allows users to discover, create, and manage events. It includes Google Maps integration, email notifications, image uploads, category management, and a user following system.

## ✨ Features

### Core Features
- 🔐 **User Authentication** - Secure login and registration with JWT
- 📅 **Event Management** - Create, read, update, and delete events
- 🗺️ **Google Maps Integration** - Interactive maps with event locations
- 📸 **Image Upload** - Upload event images with preview and validation
- 📧 **Email Notifications** - Welcome emails, event reminders, and notifications
- 🏷️ **Category Management** - Organize events with custom categories
- 👥 **User Following** - Follow other users and get updates
- 🔔 **Real-time Notifications** - In-app notifications for events and interactions
- 💬 **Comments System** - Discuss events with other attendees
- 📌 **Save Events** - Bookmark events for later
- 📊 **Event Analytics** - Track views and engagement

### Advanced Features
- 🎨 **Beautiful UI** - Modern, responsive design with smooth animations
- 📱 **Mobile Responsive** - Works seamlessly on all devices
- 🔍 **Search & Filters** - Find events by category, location, and date
- 📍 **Location-based Search** - Find events near you
- 📈 **RSVP System** - Track attendance with capacity limits
- 👤 **User Profiles** - Customizable profiles with avatars and bios
- 🎯 **Follow Statistics** - Track followers and following counts
- 📬 **Email Tracking** - Log all email notifications sent

## 🏗️ Architecture
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + TS)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ Material │ │ Framer   │ │ React    │ │ TanStack     │  │
│  │   UI     │ │ Motion   │ │ Router   │ │   Query      │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                     REST API (Go + Gin)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Handlers │ Services │ Middleware │ Models           │  │
│  └──────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                     Database (PostgreSQL)                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Users │ Events │ Categories │ Follows │ Notifications │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

## 🚀 Quick Start

### Prerequisites

- [Go](https://golang.org/dl/) 1.21 or higher
- [Node.js](https://nodejs.org/) 18 or higher
- [PostgreSQL](https://www.postgresql.org/download/) 15 or higher (or Docker)
- [Git](https://git-scm.com/)

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/eventhub.git
cd eventhub
2. Set Up Database
Using Docker (Recommended):
docker run -d \
  --name eventhub-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=eventhub \
  -p 5432:5432 \
  postgres:15-alpine
Using Local PostgreSQL:
createdb eventhub
psql -U postgres -d eventhub -f backend/migrations/001_initial_schema.sql
3. Configure Environment Variables
Backend Configuration (backend/.env):
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=eventhub

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Server
PORT=8080

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_FROM=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Google Maps API
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
Frontend Configuration (frontend/.env):
VITE_API_URL=http://localhost:8080/api
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
4. Install Dependencies
Backend:
cd backend
go mod download
Frontend:
cd frontend
npm install
5. Run the Application
Start Backend Server:
cd backend
go run cmd/server/main.go
Start Frontend Development Server:
cd frontend
npm run dev
The application will be available at:
Frontend: http://localhost:3000
Backend API: http://localhost:8080
📁 Project Structure
eventhub/
├── backend/
│   ├── cmd/
│   │   └── server/
│   │       └── main.go              # Application entry point
│   ├── internal/
│   │   ├── db/
│   │   │   └── db.go               # Database connection
│   │   ├── models/
│   │   │   └── models.go           # Data models
│   │   ├── auth/
│   │   │   ├── jwt.go              # JWT handling
│   │   │   └── password.go         # Password hashing
│   │   ├── middleware/
│   │   │   └── auth.go             # Authentication middleware
│   │   ├── handlers/
│   │   │   ├── auth.go             # Auth endpoints
│   │   │   ├── events.go           # Event endpoints
│   │   │   ├── categories.go       # Category endpoints
│   │   │   ├── follows.go          # Follow endpoints
│   │   │   ├── notifications.go    # Notification endpoints
│   │   │   └── upload.go           # Image upload endpoints
│   │   └── services/
│   │       ├── email.go             # Email service
│   │       └── geocoding.go         # Google Maps service
│   ├── migrations/
│   │   └── 001_initial_schema.sql   # Database schema
│   ├── uploads/                      # Uploaded images
│   ├── go.mod
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── maps/
    │   │   │   └── EventMap.tsx      # Google Maps component
    │   │   ├── upload/
    │   │   │   └── ImageUpload.tsx   # Image upload component
    │   │   ├── follows/
    │   │   │   └── FollowButton.tsx  # Follow button component
    │   │   ├── categories/
    │   │   │   └── CategoryManager.tsx
    │   │   ├── Navbar.tsx
    │   │   ├── EventCard.tsx
    │   │   └── ProtectedRoute.tsx
    │   ├── pages/
    │   │   ├── HomePage.tsx
    │   │   ├── EventsPage.tsx
    │   │   ├── EventDetailPage.tsx
    │   │   ├── CreateEventPage.tsx
    │   │   ├── ProfilePage.tsx
    │   │   ├── CategoriesPage.tsx
    │   │   ├── NotificationsPage.tsx
    │   │   ├── LoginPage.tsx
    │   │   └── RegisterPage.tsx
    │   ├── hooks/
    │   │   └── useEvents.ts          # Custom React hooks
    │   ├── services/
    │   │   └── api.ts                # API client
    │   ├── stores/
    │   │   └── authStore.ts          # Zustand store
    │   ├── types/
    │   │   └── index.ts              # TypeScript types
    │   ├── App.tsx
    │   └── main.tsx
    ├── .env
    ├── package.json
    └── vite.config.ts
🎯 API Endpoints
Authentication
Method
Endpoint
Description
POST
/api/auth/register
Register new user
POST
/api/auth/login
Login user
GET
/api/profile
Get user profile (auth required)
PUT
/api/profile
Update profile (auth required)
Events
Method
Endpoint
Description
GET
/api/events
Get all events
GET
/api/events/:id
Get single event
POST
/api/events
Create event (auth required)
PUT
/api/events/:id
Update event (auth required)
DELETE
/api/events/:id
Delete event (auth required)
POST
/api/events/:id/rsvp
RSVP to event (auth required)
POST
/api/events/:id/comments
Add comment (auth required)
GET
/api/events/:id/comments
Get comments
POST
/api/events/:id/save
Save event (auth required)
DELETE
/api/events/:id/save
Unsave event (auth required)
GET
/api/events/nearby
Get nearby events
Categories
Method
Endpoint
Description
GET
/api/categories
Get all categories
GET
/api/categories/:slug
Get single category
POST
/api/categories
Create category (admin)
PUT
/api/categories/:id
Update category (admin)
DELETE
/api/categories/:id
Delete category (admin)
Follows
Method
Endpoint
Description
POST
/api/users/:id/follow
Follow user (auth required)
DELETE
/api/users/:id/follow
Unfollow user (auth required)
GET
/api/users/:id/follow/status
Check follow status
GET
/api/users/:id/followers
Get user's followers
GET
/api/users/:id/following
Get user's following
GET
/api/users/:id/follow/stats
Get follow statistics
Notifications
Method
Endpoint
Description
GET
/api/notifications
Get notifications (auth required)
PUT
/api/notifications/:id/read
Mark as read (auth required)
PUT
/api/notifications/read-all
Mark all as read (auth required)
DELETE
/api/notifications/:id
Delete notification (auth required)
Image Upload
Method
Endpoint
Description
POST
/api/upload
Upload image (auth required)
GET
/uploads/:filename
Get uploaded image
🛠️ Technology Stack
Backend
Go 1.21 - Primary programming language
Gin - Web framework
PostgreSQL - Database
JWT - Authentication
bcrypt - Password hashing
SMTP - Email notifications
Google Maps API - Geocoding
Frontend
React 18 - UI library
TypeScript - Type safety
Material-UI (MUI) - Component library
Framer Motion - Animations
TanStack Query - Data fetching
Zustand - State management
Axios - HTTP client
date-fns - Date formatting
react-hot-toast - Notifications
Vite - Build tool
🔧 Environment Variables
Backend (.env)
Variable
Description
Default
DB_HOST
Database host
localhost
DB_PORT
Database port
5432
DB_USER
Database user
postgres
DB_PASSWORD
Database password
postgres
DB_NAME
Database name
eventhub
JWT_SECRET
JWT secret key
-
PORT
Server port
8080
SMTP_HOST
SMTP server
smtp.gmail.com
SMTP_PORT
SMTP port
587
SMTP_FROM
Sender email
-
SMTP_PASSWORD
Email password
-
GOOGLE_MAPS_API_KEY
Google Maps API key
-
Frontend (.env)
Variable
Description
Default
VITE_API_URL
Backend API URL
http://localhost:8080/api
VITE_GOOGLE_MAPS_API_KEY
Google Maps API key
-
📸 Screenshots
Home Page
Events Page
Event Detail
Create Event
Profile Page
🧪 Testing
Run Backend Tests
cd backend
go test ./...
Run Frontend Tests
cd frontend
npm run test
🚢 Deployment
Deploy Backend to Railway
Install Railway CLI:
npm i -g @railway/cli
Login and deploy:
cd backend
railway login
railway init
railway up
Deploy Frontend to Vercel
Install Vercel CLI:
npm i -g vercel
Deploy:
cd frontend
vercel --prod
🤝 Contributing
Fork the repository
Create your feature branch (git checkout -b feature/amazing)
Commit your changes (git commit -m 'Add some amazing feature')
Push to the branch (git push origin feature/amazing)
Open a Pull Request
📝 License
This project is licensed under the MIT License - see the LICENSE file for details.
👥 Authors
Leonie Basil - Initial work - Le-arch
🙏 Acknowledgments
Material-UI for the beautiful components
Framer Motion for smooth animations
TanStack Query for data fetching
All contributors who have helped with this project
📞 Support
For support, email support@eventhub.com or open an issue in the GitHub repository.
🗺️ Roadmap
Mobile app (React Native)
Payment integration (Stripe)
Event ticketing system
Calendar export (Google Calendar, iCal)
Event reminders via SMS
Social media sharing
Event analytics dashboard
Admin dashboard
Event categories with subcategories
Location-based recommendations
Event reviews and ratings
Chat between attendees
Live streaming integration
Multi-language support
Built with ❤️ using Go and React

This README file provides a comprehensive overview of the EventHub application, including:

1. **Project Overview** - What the application does and its features
2. **Architecture** - High-level system design
3. **Quick Start** - Step-by-step installation and setup
4. **Project Structure** - Complete file organization
5. **API Documentation** - All available endpoints
6. **Technology Stack** - Technologies used
7. **Environment Variables** - Configuration options
8. **Deployment Guide** - How to deploy to production
9. **Contributing Guidelines** - How to contribute
10. **Roadmap** - Future features

The README is designed to be both informative and visually appealing with badges, emojis, and clear sections. It provides everything needed for a developer to understand, set up, and contribute to the project.
