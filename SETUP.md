# Job Portal Platform - Setup Guide

## 📋 Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/Deepak7744/JOB-PORTAL-PLATFORM.git
cd JOB-PORTAL-PLATFORM
```

### 2. Backend Setup
```bash
cd server
npm install

# Create .env file with your configuration
cp .env.example .env

# Edit .env with your actual values (MongoDB URI, Email credentials, etc.)
# Then run:
npm run dev
```

### 3. Frontend Setup
```bash
cd client/client
npm install

# Run development server
npm run dev
```

## 📝 Environment Variables

### Server (.env)
Copy `.env.example` to `.env` and configure:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `EMAIL_USER` - Gmail address for sending emails
- `EMAIL_PASS` - Gmail app password (not regular password)
- `CLIENT_URL` - Frontend URL (default: http://localhost:5173)

## 🔧 Configuration

### MongoDB
- Local: `mongodb://localhost:27017/JOBPORTALPLATFORM`
- Atlas: Use your connection string

### Email Service
- Uses Gmail SMTP
- Enable 2-factor authentication on Gmail
- Generate App Password: https://myaccount.google.com/apppasswords

## 📦 Available Scripts

### Server
- `npm run dev` - Start with nodemon (hot reload)
- `npm start` - Start production server
- `npm run seed` - Seed database with dummy data

### Client
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

If you encounter issues:
1. Delete `node_modules` and reinstall: `npm install`
2. Clear npm cache: `npm cache clean --force`
3. Check MongoDB connection
4. Verify .env file configuration
5. Check port availability (5001 for server, 5173 for client)

## 📖 API Documentation
API routes are available at `/api/*`
- Auth: `/api/auth`
- Jobs: `/api/jobs`
- Applications: `/api/applications`
- Notifications: `/api/notifications`
- Messages: `/api/messages`

## 📧 Support
For issues, please open an issue on GitHub.
