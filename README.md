# Notes Sharing App

A college full-stack project: create, search and manage study notes on your phone. Notes are private to each account; "Share as text" sends a copy through Android's share menu.

## Features
Registration and login (bcrypt, JWT, saved session), note create/read/update/delete, validation on app and server, search, category filter and sorting, and navigation between all screens.

## Technology
Expo SDK 58 (React Native, JavaScript), React Navigation, Axios, Expo SecureStore (encrypted session storage), Node.js, Express 5, SQLite through Node's built-in `node:sqlite` (nothing to compile on Windows).

## Folders
    backend/   config, controllers, middleware, models, routes, database, utils, tests, server.js
    frontend/  App.js, assets, src/{components,screens,navigation,services,context,utils,constants}

## Install on Windows 11
Install Node.js 24 LTS (22.13 or newer also works) from nodejs.org, VS Code, and Expo Go from the Play Store. Open this folder in VS Code. If PowerShell blocks npm, use a "Command Prompt" terminal.

### Terminal 1: backend
    cd backend
    npm install
    npm run setup
    npm start

`setup` creates `.env` with a random JWT secret. The database and tables are created on first start (`backend/database/notes.db`).

### Terminal 2: app
    cd frontend
    npm install
    copy .env.example .env
    ipconfig

Find the **IPv4 Address** of your Wi-Fi adapter and put it in `frontend/.env`:

    EXPO_PUBLIC_API_URL=http://YOUR_IP:5000/api

For the Android emulator use `http://10.0.2.2:5000/api`. Then run:

    npx expo start -c

Connect the phone and PC to the same Wi-Fi and scan the QR code with Expo Go. When your IP changes, edit `.env` and run the command again.

## Environment variables
| File | Name | Meaning |
|---|---|---|
| backend/.env | PORT | API port (5000) |
| | JWT_SECRET | Token signing key, never commit it |
| | CORS_ORIGIN | Allowed web origin |
| | DB_FILE | SQLite file path |
| frontend/.env | EXPO_PUBLIC_API_URL | Backend address (public, no secrets) |

## API
All `/notes` routes and `/auth/profile` need `Authorization: Bearer <token>`.

| Method | Path | Use |
|---|---|---|
| POST | /api/auth/register | fullName, email, password, confirmPassword |
| POST | /api/auth/login | email, password |
| GET | /api/auth/profile | Current user |
| POST | /api/notes | Create: title, subject, description, content, category |
| GET | /api/notes?q=&category=&sort=recent\|oldest\|alpha | List, search, filter |
| GET, PUT, DELETE | /api/notes/:id | Read, update, delete your own note |

## Database
`users(id, full_name, email UNIQUE, password_hash, created_at)` and `notes(id, user_id → users.id, title, subject, description, content, category, created_at, updated_at)`. Foreign keys are on; notes are indexed by user/date and user/category.

## Testing
`cd backend` then `npm test` runs API tests on a temporary database. Check the app screens by hand on your phone.

## Troubleshooting
- **Cannot reach the server:** open `http://YOUR_IP:5000/api` in the phone's browser. "Please log in" or "Not found" means it works. Otherwise check the Wi-Fi and allow Node.js through Windows Firewall on private networks.
- **QR code does not connect:** run `npx expo start --tunnel`. This tunnels only the app, so the phone must still be able to reach the backend.
- **Expo Go says the SDK is incompatible:** update Expo Go.
- **Port 5000 in use:** change PORT and the app's URL.
- **`node:sqlite` error:** update Node.js. An "experimental" warning is harmless.
- **.env change ignored:** restart with `npx expo start -c`.

This setup uses plain HTTP and is for local development. Use HTTPS and login rate limiting before putting it online.
## 📸 Screenshots

### Login
![Login](screenshots/login.png)

### Home
![Home](screenshots/home.png)

### Add Note
![Add Note](screenshots/add-note.png)