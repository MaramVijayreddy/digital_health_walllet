# Troubleshooting Guide - Connection Refused Error

## Error: "ERR_CONNECTION_REFUSED" at localhost:3000

This error means the **React development server is not running**.

## Solution

### Step 1: Open a NEW PowerShell Window

1. Press `Win + R`
2. Type `powershell` and press Enter
3. Navigate to the frontend directory:
```powershell
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet\frontend
```

### Step 2: Start the React Server

```powershell
npm start
```

### Step 3: Wait for Compilation

You should see output like:
```
Compiling...
Compiled successfully!

You can now view health-wallet-frontend in the browser.

  Local:            http://localhost:3000
```

### Step 4: Open Browser

1. Wait for "Compiled successfully!" message
2. Open your browser (Chrome, Edge, Firefox)
3. Go to: **http://localhost:3000**

### Step 5: Keep the Window Open

**IMPORTANT:** Keep the PowerShell window open! The React server needs to keep running.

## Quick Checklist

✅ **Backend running?**
- Check: http://localhost:5000/api/health
- Should show: `{"status":"OK","message":"Health Wallet API is running"}`

✅ **Frontend running?**
- Should be accessible at: http://localhost:3000
- Should show the login page

✅ **Two PowerShell windows?**
- Window 1: Backend (running `npm start` in `backend` folder)
- Window 2: Frontend (running `npm start` in `frontend` folder)

## Common Issues

### Port 3000 already in use?

When you run `npm start`, it will ask:
```
? Something is already running on port 3000. Would you like to run the app on another port instead? (Y/n)
```

Type `Y` and press Enter. It will run on port 3001 or another port. Update the URL accordingly.

### npm start stops immediately?

Check for errors in the PowerShell window. Common issues:
- Missing dependencies: Run `npm install` in the frontend directory
- Port conflict: Use a different port (see above)
- Syntax errors: Check for errors in the terminal output

### Module not found errors?

Run:
```powershell
cd frontend
npm install
npm start
```

## Still Having Issues?

1. Make sure Node.js is installed: `node --version`
2. Make sure npm is installed: `npm --version`
3. Check that you're in the correct directory
4. Look for error messages in the PowerShell window
5. Try closing all Node processes and starting fresh

