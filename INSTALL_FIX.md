# Fix: React Scripts Not Installed

## Problem
When you run `npm start`, it exits immediately because `react-scripts` is not installed.

## Solution

### Step 1: Open PowerShell

1. Press `Win + R`
2. Type `powershell` and press Enter

### Step 2: Navigate to Frontend Directory

```powershell
cd C:\Users\knrre\OneDrive\Videos\Desktop\vijayredddyyyyy\digital-health-wallet\frontend
```

### Step 3: Install Dependencies

```powershell
npm install
```

**This will take 2-3 minutes. Wait for it to complete!**

You should see messages like:
- "added X packages"
- "audited X packages"
- "found 0 vulnerabilities" (or warnings, which are OK)

### Step 4: Start the Server

After installation completes:

```powershell
npm start
```

### Step 5: Wait for Compilation

You should now see:
```
Compiling...
Compiled successfully!

You can now view health-wallet-frontend in the browser.

  Local:            http://localhost:3000
```

### Step 6: Open Browser

1. Wait for "Compiled successfully!"
2. Open your browser
3. Go to: **http://localhost:3000**

## Important

- **Keep the PowerShell window open** while the server is running
- The compilation takes 30-60 seconds the first time
- You should see the login page in your browser

