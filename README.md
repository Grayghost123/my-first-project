# MAUREEN AND CO-ADVOCATES COMPANY LTD - Case Management System

A comprehensive case management system built with React, Express, and Node.js.

## 🚀 Quick Start

### Starting the Application

**Option 1: Safe Start (Recommended)**
```bash
npm run start:safe
```
This checks for running servers before starting new ones.

**Option 2: Standard Development Mode**
```bash
npm run dev
```
Starts both frontend and backend simultaneously.

**Option 3: Frontend Only**
```bash
npm run dev:frontend
```

**Option 4: Individual Servers**
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

## 🛑 Stopping Servers

**Option 1: Batch File (Recommended)**
```bash
kill-servers.bat
```

**Option 2: Manual Process**
```bash
# Check running processes
npm run check:ports

# Kill specific process (replace PID)
taskkill /PID <PID> /F
```

## 🔍 Troubleshooting Port Conflicts

### Check for Running Servers
```bash
# Check backend (port 3001)
netstat -ano | findstr :3001

# Check frontend (port 517x)
netstat -ano | findstr :517
```

### Kill Specific Process
```bash
# Replace XXXX with actual PID
taskkill /PID XXXX /F
```

### Prevention Tips
1. Always use `Ctrl+C` to stop servers gracefully
2. Use `npm run start:safe` to avoid conflicts
3. Run `kill-servers.bat` before starting new sessions
4. Check ports with `npm run check:ports` before starting

## 📋 Available Scripts

- `npm run dev` - Start frontend and backend together
- `npm run dev:frontend` - Start the frontend development server on `0.0.0.0:5173`
- `npm run dev:backend` - Start the backend API server on `0.0.0.0:3001`
- `npm run dev:full` - Alias for `npm run dev`
- `npm run start:safe` - Safe server startup with conflict checking
- `npm run kill:servers` - Kill all running servers
- `npm run check:ports` - Check if ports are in use
- `npm run build` - Build for production
- `npm run start` - Serve the built frontend and API from one Node server
- `npm run preview` - Preview production build

## 🌐 Access Points

- **This computer**: `http://localhost:5173`
- **Another computer on the same Wi-Fi/LAN**: `http://<your-local-ip>:5173`
- **Backend API on this computer**: `http://localhost:3001`
- **Backend API from another computer on the same Wi-Fi/LAN**: `http://<your-local-ip>:3001`
- **Data File**: `./data.json`

Example on a local network:

```bash
http://192.168.1.2:5173
```

To find your local IP address on Windows:

```bash
ipconfig
```

Look for the `IPv4 Address` under your active Wi-Fi or Ethernet adapter.

If other devices still cannot connect:

1. Make sure both computers are on the same network
2. Allow Node.js through Windows Firewall on private networks
3. Restart the app after changing network or firewall settings

## ⚙️ Frontend API Config

The frontend now uses a Vite proxy in development, so API calls and uploads go through the same origin by default.

```bash
npm run dev
```

Optional environment variables:

```bash
VITE_PROXY_TARGET=http://127.0.0.1:3001
VITE_SERVER_BASE_URL=
APP_DATA_DIR=
```

- `VITE_PROXY_TARGET` controls where the Vite dev server proxies `/api` and `/uploads`
- `VITE_SERVER_BASE_URL` is optional and can point the frontend at a separate backend host when needed
- `VITE_PROXY_TARGET` can stay on `127.0.0.1` because the proxy runs on the same computer as the backend
- `APP_DATA_DIR` is optional for deployment and moves `data.json`, `uploads`, and `backups` onto a persistent storage path

## Network Access

The development servers are configured to listen on all interfaces (`0.0.0.0`) so other devices on your local network can connect.

- Frontend dev server: `0.0.0.0:5173`
- Backend API server: `0.0.0.0:3001`

Use your computer's local IP address when opening the app from another device.

## Internet Access

If someone is connecting from a different network, the development server is not enough by itself. You need either a public deployment or a tunnel.

### Option 1: Quick Sharing with a Tunnel

Build the frontend first, then run the Node server:

```bash
npm run build
npm run start
```

Expose port `3001` with a tunnel tool such as Cloudflare Tunnel or ngrok, then share the public HTTPS URL.

Important notes:

1. Share the tunnel URL, not `localhost` and not your `192.168.x.x` address
2. Keep the app running while the other person is using it
3. This is best for testing, demos, and short-term access

### Option 2: Deploy the App

The app can now run as a single Node service:

```bash
npm run build
npm run start
```

Deployment expectation:

1. The platform should install dependencies
2. Run `npm run build`
3. Start with `npm run start`
4. Expose the service on the platform-provided `PORT`

The Express server serves both the built React app and the `/api` endpoints.

### Recommended Permanent Hosting

This project is prepared for permanent deployment on platforms like Render and Railway.

Important:

1. This app stores data in `data.json` and uploaded files on disk
2. Permanent hosting must use persistent storage, or your data will be lost after restarts/redeploys
3. The app supports this through the `APP_DATA_DIR` environment variable

#### Render

Files added for Render:

- `render.yaml`

Suggested flow:

1. Push this project to GitHub
2. Create a new Render web service from the repo
3. Keep the build command as `npm install && npm run build`
4. Keep the start command as `npm run start`
5. Attach a persistent disk
6. Set `APP_DATA_DIR` to the mounted storage path if needed

This repo already includes a Render blueprint that mounts storage at:

```bash
/opt/render/project/src/storage
```

#### Railway

Files added for Railway:

- `railway.json`

Suggested flow:

1. Push this project to GitHub
2. Create a Railway project from the repo
3. Add a volume to the service
4. Mount the volume to a folder such as `/app/storage`
5. Set `APP_DATA_DIR=/app/storage`

Without a volume, Railway filesystem changes will not persist.

## 📁 Project Structure

```
├── src/
│   ├── components/     # React components
│   ├── pages/         # Page components
│   ├── api/           # API client functions
│   └── hooks/         # Custom React hooks
├── server.js          # Express backend server
├── data/              # Data storage directory
├── kill-servers.bat   # Server cleanup script
└── start-servers.bat  # Safe server startup script
```

## 🆘 Common Issues

### "Port already in use"
1. Run `kill-servers.bat`
2. Wait 5 seconds
3. Start servers again

### "Internal server error"
1. Check if backend is running: `npm run check:ports`
2. Restart backend: `npm run dev:backend`

### "Site can't be reached" from another computer
1. Confirm the app is running on this computer
2. Use `http://<your-local-ip>:5173` instead of `localhost`
3. Check your IP with `ipconfig`
4. Allow the app through Windows Firewall
5. Make sure both computers are connected to the same router or Wi-Fi

### Data not saving
1. Check that `data.json` exists
2. Ensure write permissions
3. Check `data.json` file integrity
