# System Documentation

## Overview

This project is a local case management system built with:
- React
- Vite
- React Router
- Express
- JSON file storage

## Architecture

### Frontend

- `src/App.jsx`
  - Main route composition
- `src/pages/`
  - Feature pages for cases, advocates, tasks, billing, calendar, settings, auth
- `src/components/`
  - Reusable domain components
- `src/contexts/AuthContext.jsx`
  - Session management
- `src/contexts/NotificationContext.jsx`
  - Toast notifications

### Backend

- `server.js`
  - Express API
  - Authentication
  - Role checks
  - CRUD endpoints
  - Reporting/export/backup endpoints

### Storage

- `data.json`
  - Main JSON datastore
- `uploads/`
  - Uploaded case documents
- `backups/`
  - Generated backup files

## Authentication and Security

- Login uses token-based sessions stored in `data.json`.
- Sessions expire automatically after 7 days.
- Passwords use `scrypt` with per-user salt.
- Legacy passwords are upgraded during successful login.
- Available roles:
  - `admin`
  - `lawyer`

## Core API Areas

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/change-password`

### User Management

- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `POST /api/users/:id/reset-password`
- `DELETE /api/users/:id`

### Cases

- CRUD endpoints
- case update history
- document upload and delete

### Advocates

- CRUD endpoints

### Tasks

- CRUD endpoints

### Billing

- CRUD endpoints

### Reporting and Backup

- `GET /api/reports/summary`
- `GET /api/system/export`
- `POST /api/system/backup`

## Frontend Features

- Protected routes for authenticated users
- Login and signup pages
- Admin-only actions for sensitive operations
- Toast notifications
- Theme and accent customization
- Settings-based password change
- Admin user management
- Report refresh, export download, and backup creation

## Development

### Start

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Backend Check

```bash
node --check server.js
```

## Known Limitations

- Data is file-based and intended for local/small-scale usage.
- No database migrations or multi-user concurrency controls.
- No email-based password reset flow.
- Printing uses the browser print dialog.
- Some module UX still follows different patterns and can be standardized further.

## Recommended Next Improvements

- Move from JSON storage to SQLite or PostgreSQL.
- Add audit logs for admin actions.
- Add search/filter/export per module.
- Add automated tests for auth and CRUD flows.
- Add deployment-specific environment separation.
