# The Happy Plate — design and backend base

This combines your supplied Figma-exported frontend with an Express API and MongoDB recipe persistence. The original visual design and prototype interactions are retained, including the screen navigator and palette. TypeScript and Tailwind are retained because the design uses them.

## Run locally

1. Install Node.js 24.
2. Open this folder in VS Code.
3. In the terminal, run `npm install`.
4. Ensure `backend/.env` contains `MONGODB_URI` and a private `SESSION_SECRET`, then run `npm run dev:backend`. The backend connects to MongoDB before listening.
5. Open a second terminal in this same folder and run `npm run dev:frontend`.
6. Open http://localhost:5173 to see the exported design.
7. Open http://localhost:5173/api/health to verify the frontend development proxy reaches Express.

## Important limits

Email registration and login are implemented. Passwords are stored as bcrypt hashes and login sessions are stored in MongoDB. Recipe creation, editing, and deletion require that session; the backend derives recipe ownership from it rather than trusting a user ID sent by the browser. Private recipes are returned only to their owner. Likes, favourites, and comments are persisted in MongoDB. Profile and recipe photos upload to Cloudinary with the `ndmj-profile-photos` unsigned preset; the resulting recipe photo URL is saved with the recipe in MongoDB. Set a long, random `SESSION_SECRET` in `backend/.env` and keep that file private. Set `ADMIN_PASSWORD` there to bootstrap the `admin@admin.admin` admin account; the password is hashed before it is saved. The requested development password is weak and must not be used on an internet-facing deployment. Google and Facebook sign-in are placeholders.

The interface also contains Google and Facebook sign-in buttons that are placeholders and are not connected to OAuth providers. Follower counts and similar prototype content should not be treated as persisted social data.

Images load from Unsplash and fonts from Google Fonts, as in the export. An internet connection is needed for these assets. Check rights and attribution before publication.

## Structure

- `frontend/src/App.tsx`: exported design and local prototype interactions.
- `frontend/src/index.css`: fonts, colours and Tailwind styles.
- `frontend/src/main.tsx`: React entry point.
- `frontend/vite.config.js`: build setup and local `/api` proxy to port 3000.
- `backend/server.js`: loads `backend/.env`, connects to MongoDB, and mounts the recipe API.
- `backend/routes/authRoutes.js` and `backend/models/User.js`: email registration, login, and user records.
- `backend/routes/recipeRoutes.js`: validates recipe data and provides list/create/update/delete endpoints.
- `backend/models/Recipe.js`: MongoDB recipe schema, including the required `userId` reference.

Use `npm run build` to build the frontend. Use `npm run check` for backend syntax. These are not full application tests. `npm start` starts only the backend; deployment and production API routing remain to configure.

## Run end-to-end tests

Use Node.js 24 and a dedicated test MongoDB database. The recipe tests create accounts and recipes, so do not point the backend at a shared or production database.

1. Run `npm ci` from the project root.
2. From `frontend`, run `npx cypress install` to install the Cypress browser.
3. Set `MONGODB_URI` and `SESSION_SECRET` in `backend/.env` for the test database.
4. Start the backend with `npm run dev:backend`.
5. In a second terminal, start the frontend with `npm run dev --workspace frontend -- --host 127.0.0.1 --port 5174`.
6. In a third terminal, run `npm run test:e2e:open --workspace frontend -- --config baseUrl=http://127.0.0.1:5174`.

The Cypress specs are in `frontend/cypress/e2e`. Run them headlessly from the project root with `npm run test:e2e --workspace frontend -- --config baseUrl=http://127.0.0.1:5174`.

Use npm consistently and commit package-lock.json. No secrets or node_modules are included in the ZIP. Team members can run `npm ci` for a clean installation.

Preserve an honest record of the exported design and AI assistance and check your assessment rules before submission. Your team still needs to implement and test the assessed features and apply its chosen Apache licence.
