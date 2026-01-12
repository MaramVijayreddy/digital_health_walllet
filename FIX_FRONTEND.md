# Fix Frontend Not Starting

If `npm start` exits immediately instead of running, try these solutions:

## Solution 1: Reinstall Dependencies

```powershell
cd frontend
rm -r node_modules
rm package-lock.json
npm install
npm start
```

**Windows PowerShell:**
```powershell
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
npm start
```

## Solution 2: Clear npm Cache

```powershell
npm cache clean --force
cd frontend
npm install
npm start
```

## Solution 3: Check Node.js Version

React requires Node.js 14 or higher:

```powershell
node --version
```

If version is less than 14, update Node.js from https://nodejs.org/

## Solution 4: Try Alternative Start Method

```powershell
cd frontend
npx react-scripts start
```

## Solution 5: Check for Port Conflicts

If port 3000 is in use:

```powershell
# Find what's using port 3000
netstat -ano | findstr :3000
```

Then stop that process or use a different port:

```powershell
cd frontend
$env:PORT=3001
npm start
```

## Solution 6: Check Environment Variables

Make sure no conflicting environment variables are set.

## Solution 7: Check Error Logs

Look for any error messages in the PowerShell window when you run `npm start`.

## Solution 8: Complete Clean Reinstall

```powershell
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm cache clean --force
npm install
npm start
```

