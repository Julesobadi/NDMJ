# The Happy Plate — design and backend base

This combines your supplied Figma-exported frontend with an Express API and MongoDB recipe persistence. The original visual design and prototype interactions are retained, including the screen navigator and palette. TypeScript and Tailwind are retained because the design uses them.

## Run locally

1. Install Node.js 24.
2. Open this folder in VS Code.
3. In the terminal, run `npm install`.
4. Ensure `backend/.env` contains `MONGODB_URI` and run `npm run dev:backend`. The backend connects to MongoDB before listening.
5. Open a second terminal in this same folder and run `npm run dev:frontend`.
6. Open http://localhost:5173 to see the exported design.
7. Open http://localhost:5173/api/health to verify the frontend development proxy reaches Express.

## Important limits

The login and social sign-in buttons are still prototype navigation, not real authentication. Recipe creation, editing, deletion, and loading use the Express API and MongoDB when a MongoDB user ID is supplied. When real login is added, pass the returned user ID to `AuthScreen.onEnter(userId)` in `frontend/src/App.tsx`. The ID is currently passed from the frontend in the request body as a placeholder because authentication has not been implemented. This is not secure: do not deploy or use it for real accounts until the backend derives the user ID from verified authentication instead. Likes, saves, image file uploads, and comments are not persisted.

The exported interface contains features beyond your agreed scope, including social sign-in, ratings and follower text. Their presence is a design placeholder, not a requirement to implement them. Decide which to remove as your team develops the application.

Images load from Unsplash and fonts from Google Fonts, as in the export. An internet connection is needed for these assets. Check rights and attribution before publication.

## Structure

- `frontend/src/App.tsx`: exported design and local prototype interactions.
- `frontend/src/index.css`: fonts, colours and Tailwind styles.
- `frontend/src/main.tsx`: React entry point.
- `frontend/vite.config.js`: build setup and local `/api` proxy to port 3000.
- `backend/server.js`: loads `backend/.env`, connects to MongoDB, and mounts the recipe API.
- `backend/routes/recipeRoutes.js`: validates recipe data and provides list/create/update/delete endpoints.
- `backend/models/Recipe.js`: MongoDB recipe schema, including the required `userId` reference.

Use `npm run build` to build the frontend. Use `npm run check` for backend syntax. These are not full application tests. `npm start` starts only the backend; deployment and production API routing remain to configure.

Use npm consistently and commit package-lock.json. No secrets or node_modules are included in the ZIP. Team members can run `npm ci` for a clean installation.

Preserve an honest record of the exported design and AI assistance and check your assessment rules before submission. Your team still needs to implement and test the assessed features and apply its chosen Apache licence.
