# Windows Setup Guide - Digital Health Wallet

Step-by-step instructions to run the application on Windows using Command Prompt.

## Prerequisites

1. **Node.js** (v14 or higher) - Download from https://nodejs.org/
2. **npm** (comes with Node.js)

Verify installation:
```cmd
node --version
npm --version
```

## Step-by-Step Setup

### Step 1: Open Command Prompt

1. Press `Win + R`
2. Type `cmd` and press Enter
3. Navigate to your project directory:
```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet
```

### Step 2: Install Backend Dependencies

```cmd
cd backend
npm install
cd ..
```

Wait for installation to complete (this may take 1-2 minutes).

### Step 3: Configure Backend Environment

1. Navigate to backend directory:
```cmd
cd backend
```

2. Create `.env` file:
```cmd
copy NUL .env
```

3. Open `.env` file in Notepad:
```cmd
notepad .env
```

4. Add the following content to `.env`:
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-123456789
NODE_ENV=development
UPLOAD_DIR=./uploads
```

5. Save and close Notepad (Ctrl+S, then close)

6. Go back to root directory:
```cmd
cd ..
```

### Step 4: Install Frontend Dependencies

```cmd
cd frontend
npm install
cd ..
```

Wait for installation to complete (this may take 2-3 minutes).

### Step 5: Start the Backend Server

**Option A: Using Command Prompt (New Window)**

1. Open a NEW Command Prompt window (keep the first one open)
2. Navigate to project directory:
```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet
cd backend
```

3. Start the server:
```cmd
npm start
```

You should see:
```
Connected to SQLite database.
Database tables created successfully.
Server is running on port 5000
Health check: http://localhost:5000/api/health
```

**Keep this window open!**

### Step 6: Start the Frontend Server

**Option B: Using Command Prompt (Another New Window)**

1. Open ANOTHER NEW Command Prompt window
2. Navigate to project directory:
```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet
cd frontend
```

3. Start the frontend:
```cmd
npm start
```

The React app will automatically open in your default browser at `http://localhost:3000`

You should see:
```
Compiled successfully!
```

**Keep this window open too!**

## Running the Application

### Quick Summary

You need **TWO** Command Prompt windows running:

**Window 1 - Backend:**
```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet\backend
npm start
```

**Window 2 - Frontend:**
```cmd
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet\frontend
npm start
```

### Access the Application

1. **Frontend**: Open your browser and go to: `http://localhost:3000`
2. **Backend API**: `http://localhost:5000/api/health` (to test)

## First Time Setup

1. **Register a new account**:
   - Click "Register" on the login page
   - Fill in: Name, Email, Password
   - (Optional) Add your phone number for WhatsApp integration
   - Click "Register"

2. **Login**:
   - Enter your email and password
   - Click "Login"

3. **Start using the app**:
   - Upload medical reports
   - Track vitals
   - Share reports with others

## Troubleshooting

### Error: "Cannot find module"

**Solution**: Make sure you ran `npm install` in both backend and frontend directories:
```cmd
cd backend
npm install
cd ..\frontend
npm install
```

### Error: "Port 5000 already in use"

**Solution**: Change the port in `backend/.env`:
```env
PORT=5001
```
Then restart the backend server.

### Error: "Port 3000 already in use"

**Solution**: Windows will prompt you to use a different port. Type 'Y' and press Enter, or manually specify:
```cmd
set PORT=3001 && npm start
```

### Backend won't start

**Check**:
1. Make sure `.env` file exists in `backend` directory
2. Check that `backend/health_wallet.db` file exists (created automatically)
3. Check that `backend/uploads` directory exists (created automatically)

### Frontend won't start

**Check**:
1. Make sure backend is running first
2. Check that all dependencies are installed: `npm install`
3. Check for errors in the console

### Database errors

**Solution**: Delete the database file and restart:
```cmd
cd backend
del health_wallet.db
npm start
```

The database will be recreated automatically.

## Development Tips

### Stop the Servers

- Press `Ctrl + C` in each Command Prompt window to stop the servers

### Restart the Servers

1. Stop both servers (Ctrl+C)
2. Restart backend: `cd backend && npm start`
3. Restart frontend: `cd frontend && npm start`

### View Logs

- Check the Command Prompt windows for error messages
- Backend logs appear in the backend window
- Frontend compilation errors appear in the frontend window

## Quick Commands Reference

```cmd
REM Navigate to project
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet

REM Install all dependencies (from root)
cd backend && npm install && cd .. && cd frontend && npm install && cd ..

REM Start backend (Window 1)
cd backend
npm start

REM Start frontend (Window 2 - new window)
cd frontend
npm start

REM Create .env file (if needed)
cd backend
copy NUL .env
notepad .env
```

## Next Steps

1. ✅ Backend and Frontend are running
2. ✅ Application is accessible at http://localhost:3000
3. ✅ Register your first account
4. ✅ Upload your first medical report
5. ✅ Explore the features!

For WhatsApp integration, see `WHATSAPP_SETUP.md` (optional).

