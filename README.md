# The Happy Plate — design and backend base

This combines your supplied Figma-exported frontend with the AI-assisted Express starter. The original visual design and prototype interactions are retained, including the screen navigator and palette. TypeScript and Tailwind are retained because the design uses them. This is not yet a working full-stack recipe application.

## Run locally

1. Install Node.js 24.
2. Open this folder in VS Code.
3. In the terminal, run `npm install`.
4. Run `npm run dev:backend` and leave it running.
5. Open a second terminal in this same folder and run `npm run dev:frontend`.
6. Open http://localhost:5173 to see the exported design.
7. Open http://localhost:5173/api/health to verify the frontend development proxy reaches Express.

## Important limits

Login and social sign-in buttons are prototype navigation, not real authentication. Recipe data is hardcoded. Account, recipe, image upload and comment interactions are not connected to the Express backend or a database. Do not put real passwords into the prototype. The backend currently only provides `/api/health`.

The exported interface contains features beyond your agreed scope, including social sign-in, ratings and follower text. Their presence is a design placeholder, not a requirement to implement them. Decide which to remove as your team develops the application.

Images load from Unsplash and fonts from Google Fonts, as in the export. An internet connection is needed for these assets. Check rights and attribution before publication.

## Structure

- `frontend/src/App.tsx`: exported design and local prototype interactions.
- `frontend/src/index.css`: fonts, colours and Tailwind styles.
- `frontend/src/main.tsx`: React entry point.
- `frontend/vite.config.js`: build setup and local `/api` proxy to port 3000.
- `backend/server.js`: Express starter, listening on port 3000.

Use `npm run build` to build the frontend. Use `npm run check` for backend syntax. These are not full application tests. `npm start` starts only the backend; deployment and production API routing remain to configure.

Use npm consistently and commit package-lock.json. No secrets or node_modules are included in the ZIP. Team members can run `npm ci` for a clean installation.

Preserve an honest record of the exported design and AI assistance and check your assessment rules before submission. Your team still needs to implement and test the assessed features and apply its chosen Apache licence.
