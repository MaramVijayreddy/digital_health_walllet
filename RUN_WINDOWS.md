# Quick Start Guide - Windows Command Prompt

## Step 1: Install Dependencies

Open Command Prompt and navigate to your project:

```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet
```

### Install Backend Dependencies

```cmd
cd backend
npm install
cd ..
```

Wait for installation (1-2 minutes).

### Install Frontend Dependencies

```cmd
cd frontend
npm install
cd ..
```

Wait for installation (2-3 minutes).

## Step 2: Create .env File

```cmd
cd backend
echo PORT=5000 > .env
echo JWT_SECRET=your-super-secret-jwt-key-123456789 >> .env
echo NODE_ENV=development >> .env
echo UPLOAD_DIR=./uploads >> .env
cd ..
```

## Step 3: Start the Application

You need **TWO separate Command Prompt windows**:

### Window 1 - Backend Server

Open a NEW Command Prompt window:

```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet
cd backend
npm start
```

You should see:
```
Connected to SQLite database.
Database tables created successfully.
Server is running on port 5000
```

**Keep this window open!**

### Window 2 - Frontend Server

Open ANOTHER NEW Command Prompt window:

```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet
cd frontend
npm start
```

The browser should automatically open at `http://localhost:3000`

**Keep this window open too!**

## Step 4: Access the Application

1. Open your browser (if not already open)
2. Go to: **http://localhost:3000**
3. Register a new account
4. Start using the app!

## Summary

**You need TWO Command Prompt windows running:**

| Window | Command | Purpose |
|--------|---------|---------|
| **Window 1** | `cd backend && npm start` | Backend API (port 5000) |
| **Window 2** | `cd frontend && npm start` | Frontend UI (port 3000) |

## Quick Commands

### Stop Servers
Press `Ctrl + C` in each window to stop

### Restart Servers
1. Stop both (Ctrl+C)
2. Restart backend: `cd backend && npm start`
3. Restart frontend: `cd frontend && npm start`

## Troubleshooting

**Port already in use?**
- Backend: Change port in `backend/.env` (PORT=5001)
- Frontend: Type 'Y' when prompted to use another port

**Module not found?**
- Run: `cd backend && npm install && cd .. && cd frontend && npm install`

**Database errors?**
- Delete: `del backend\health_wallet.db`
- Restart backend server

