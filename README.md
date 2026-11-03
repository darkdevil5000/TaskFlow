# TaskFlow - Task Management System

TaskFlow is a full MERN (MongoDB, Express, React, Node.js) stack application that provides a centralized platform for managing projects, tasks, team members, deadlines, and progress.

## Features
- User authentication (JWT)
- Create / read / update / delete projects and tasks
- Assign tasks to team members
- Track progress and deadlines
- Responsive React frontend

## Project Structure
```
TaskFlow/
├─ api/               # Express backend (serverless functions for Vercel)
│  ├─ models/        # Mongoose schemas (User, Project, Task)
│  ├─ routes/        # API routes
│  ├─ index.js       # Express app entry point
│  └─ package.json   # Backend dependencies
├─ src/               # React frontend source
│  ├─ components/    # UI components
│  ├─ App.js
│  └─ index.js
├─ vercel.json        # Vercel configuration
├─ package.json       # Root scripts (dev, build, start)
└─ .gitignore
```

## Getting Started (Local Development)
1. **Prerequisites**: Node.js (>=18), npm, MongoDB Atlas account (or local MongoDB).
2. Clone the repository.
3. Create a `.env` file in `api/`:
   ```
   MONGODB_URI=<your-mongodb-connection-string>
   JWT_SECRET=<your-secret-key>
   ```
4. Install dependencies:
   ```bash
   cd TaskFlow
   npm install               # root dev scripts
   cd api && npm install
   cd ../src && npm install
   ```
5. Run locally:
   ```bash
   # In one terminal, start the backend (Vercel serverless emulate)
   cd api && npm run dev
   # In another terminal, start the React dev server
   cd src && npm start
   ```

## Deploy to Vercel
1. Sign in to Vercel and import the repository.
2. Set the following Environment Variables in Vercel Project Settings (under **Environment Variables**):
   - `MONGODB_URI` – your MongoDB connection string
   - `JWT_SECRET` – a strong secret for signing JWTs
3. Vercel will automatically detect the `api/` folder as Serverless Functions and the `src/` folder as a static React app.
4. Ensure `vercel.json` is present (included in this repo) to route all non‑API requests to the React build.
5. Deploy! Vercel will build the frontend (`npm run build`) and deploy the serverless backend.

## Scripts
- `npm run dev` – Starts both frontend and backend in development mode (using `concurrently`).
- `npm run build` – Builds the React app for production.
- `npm start` – Starts the production server (backend) on Vercel.

## License
MIT
