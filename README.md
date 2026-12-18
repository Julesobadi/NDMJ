# The Happy Plate

We built The Happy Plate as a team project for our COM619 DevOps module. You can browse and search for recipes without signing in. If you want to share your own, create an account and start adding recipes.

[Try the live app](https://ndmj-frontend.onrender.com/) · [Check the API](https://ndmj-backend.onrender.com/api/health) · [See CI results](https://github.com/Julesobadi/NDMJ/actions)

## How it’s built

The frontend uses React, TypeScript and Vite. It talks to an Express API running on Node.js, with MongoDB storing the app’s data. We use GitHub Actions to run our checks, Render to host the app, and Docker Compose to make local setup easier.

## Run it locally

You’ll need Node.js 24 and a development MongoDB database. Clone the repo and install the dependencies:

```bash
git clone https://github.com/Julesobadi/NDMJ.git
cd NDMJ
npm ci
```

Create a `backend/.env` file and replace these placeholders with your development settings. Keep this file out of Git.

```dotenv
MONGODB_URI=<development MongoDB connection string>
SESSION_SECRET=<random local secret>
```

From the root of the repo, run `npm run dev:backend` in one terminal and `npm run dev:frontend` in another. Then open [http://localhost:5173](http://localhost:5173).

If you’d rather use Docker, see the [Docker Compose setup](https://github.com/Julesobadi/NDMJ/pull/76).

## Run the tests

From the root of the repo:

```bash
npm run lint
npm run format:check
npm run build
npm test --workspace backend
```

To run the browser tests, leave the frontend and API running against a test database. In a new terminal at the repo root, run:

```bash
cd frontend
npx cypress run --config baseUrl=http://127.0.0.1:5173
```

The [testing report](TESTING_REPORT.md) explains what we tested, and [GitHub Actions](https://github.com/Julesobadi/NDMJ/actions) shows the results from CI.

## Admin dashboard — assessment access

We created a dedicated read-only admin account for assessment. To test it,
open [The Happy Plate](https://ndmj-frontend.onrender.com/), sign in and open
the admin dashboard. Check that the recipe, user and review totals load.

- **Assessment email:** [Insert assessment account email]
- **Password:** Provided separately to the assessor.

## What we worked on

- **Automated testing:** We added backend authentication tests and ran Cypress in CI to check how users browse recipes and use their accounts. See the [testing report](TESTING_REPORT.md) and [Cypress CI pull request](https://github.com/Julesobadi/NDMJ/pull/63).
- **Code quality:** We added [ESLint](eslint.config.mjs) and [Prettier](.prettierrc.json) checks to GitHub Actions so the team can catch issues before merging.
- **Local setup:** We added [Docker Compose](compose.yaml) so teammates can start the frontend and backend together. See the [Docker setup pull request](https://github.com/Julesobadi/NDMJ/pull/76).
- **Deployment and monitoring:** We deployed the app to Render, checked the [live API health endpoint](https://ndmj-backend.onrender.com/api/health), and used Render logs to inspect request status and response times. The [Deployments page](https://github.com/Julesobadi/NDMJ/deployments) links to the live site.
- **Loading feedback:** We added a **Loading recipes…** message so users know the app is still working while the recipe list loads. See the [frontend pull request](https://github.com/Julesobadi/NDMJ/pull/77).

## License

[Apache License 2.0](LICENSE).
