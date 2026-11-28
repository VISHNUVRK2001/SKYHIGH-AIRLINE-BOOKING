# SkyHigh Airlines Booking Platform

A comprehensive airline booking application featuring a modern React frontend and a robust Node.js/Express backend.

## Features

-   **User Authentication**: Sign up, Login, and Forgot Password flows with email notifications.
-   **Flight Search**: Real-time flight searching with autocomplete for airports.
-   **Booking Flow**: Select flights, choose seats/classes, and process payments with animated feedback.
-   **Booking Management**: Track bookings via ID, view status, and download PDF tickets.
-   **Admin Dashboard**: Manage flights, view sales analytics, and update booking statuses.
-   **Email Notifications**: Automated emails for bookings, cancellations, and password resets.

## Prerequisites

-   [Node.js](https://nodejs.org/) (v14 or higher)
-   npm (Node Package Manager)

## Project Structure

```
Airline Booking/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── context/        # React Context (Auth, Toast)
│   │   └── api/            # Axios setup
│   └── package.json
├── server/                 # Express Backend
│   ├── controllers/        # Route logic
│   ├── models/             # Data models (JSON based)
│   ├── routes/             # API routes
│   └── services/           # Business logic (Email, PDF)
├── package.json            # Backend dependencies
└── setup.bat               # One-click setup script
```

## Quick Setup

1.  **Clone/Download** the repository.
2.  **Run the Setup Script**:
    Double-click `setup.bat` (or run `./setup.bat` in terminal) to automatically install all dependencies for both frontend and backend.

    *Alternatively, manual setup:*
    ```bash
    # Install Backend Dependencies
    npm install

    # Install Frontend Dependencies
    cd client
    npm install
    cd ..
    ```

3.  **Environment Variables**:
    Create a `.env` file in the `server/` directory with the following credentials (or rename `.env.example`):
    ```env
    PORT=5000
    JWT_SECRET=your_super_secret_key_change_this
    EMAIL_USER=your_email@gmail.com
    EMAIL_PASS=your_email_app_password
    FRONTEND_URL=http://localhost:5173
    ```

## Running the Application

You will need two terminal windows:

**1. Start the Backend Server:**
```bash
# From the root directory
npx nodemon server/server.js
```
*Server runs on http://localhost:5000*

**2. Start the Frontend Application:**
```bash
# From the client directory
cd client
npm run dev
```
*Client runs on http://localhost:5173*

## Scripts

We provide separate scripts for setting up and running each part of the application:

-   `setup_client.bat`: Installs frontend dependencies.
-   `setup_server.bat`: Installs backend dependencies.
-   `run_client.bat`: Starts the React frontend.
-   `run_server.bat`: Starts the Express backend.

## Testing

This project includes a unified test suite (`App.test.js`) that covers both unit logic and functional API testing.

To run the tests:
```bash
npm test
```
This will execute Jest and run all defined test cases.

## API Documentation

-   `POST /api/auth/signup`: Create new user
-   `POST /api/auth/login`: Authenticate user
-   `GET /api/flights`: List/Search flights
-   `POST /api/bookings`: Create a booking
-   `GET /api/bookings/track/:id`: Get booking details
