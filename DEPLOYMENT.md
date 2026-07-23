# Deploying Cabana Billing

This is the full path from "code on my laptop" to "live in production with
a proper CI/CD pipeline." It assumes Railway for hosting (backend +
frontend as two services) and GitHub Actions for the pipeline.

The release flow this sets up: pushing to the `dev` branch auto-deploys to
a dev/staging environment. Nothing reaches production until you tag a
commit on `main` with a version like `v1.0.0` — that tag push is what
triggers the production deploy.

## 0. Fix this first: a real database password is sitting in a file

`backend/.env.example` had a real MongoDB Atlas connection string
(username + password) written into it — that file has already been
edited to a placeholder, but if this project folder has ever been zipped,
emailed, or shared anywhere, treat that password as compromised. Before
you go further:

1. Log into MongoDB Atlas → Database Access.
2. Either change that user's password, or delete the user and create a
   new one.
3. Put the new connection string only in the real `backend/.env` (which
   is git-ignored) and in Railway's environment variables later in this
   guide — never in `.env.example` or anywhere that gets committed.

## 1. Put the code on GitHub

Run these from a normal terminal on your own machine, inside the
`Restaurant` folder (not through any remote session — do this locally).

```bash
cd /path/to/Restaurant
git init -b main
git add -A
git commit -m "Initial commit"
```

Create an empty repository on GitHub (github.com → New repository — do
**not** initialize it with a README, since you already have one), then:

```bash
git remote add origin git@github.com:<your-username>/<repo-name>.git
git push -u origin main
git checkout -b dev
git push -u origin dev
```

From now on: `main` is your production history, `dev` is where you build
and test. Everyday work happens on `dev` (or feature branches merged into
`dev`); `main` only moves forward when you're promoting something to
production.

## 2. Create the Railway project

1. Sign up / log in at railway.app, connect your GitHub account.
2. New Project → Deploy from GitHub repo → pick this repo.
3. Railway will try to auto-detect a service from the repo root — delete
   that guess; you need two separate services instead, each pointed at a
   subfolder:
   - A service named `backend`, with **Root Directory** set to `backend`.
   - A service named `frontend`, with **Root Directory** set to `frontend`.
4. Both services already have a `railway.json` in their folder (added to
   this repo) telling Railway how to build and start them, so you
   shouldn't need to configure build/start commands manually.
5. In each service's settings, turn **off** "Deploy on push" for the
   GitHub trigger. Deploys are going to be driven by the GitHub Actions
   workflows already added to this repo (`.github/workflows/`), not by
   Railway watching branches directly — that's what makes the "tag = prod
   deploy" rule enforceable.

## 3. Set up two environments: dev and production

Railway projects support multiple **environments**, each with its own
copies of your services and its own variables.

1. In the Railway project, you'll have a `production` environment by
   default. Create a second one called `dev` (Environments dropdown →
   New Environment). This duplicates your `backend` and `frontend`
   services into the new environment.
2. For **each** environment, set the variables below on the `backend`
   service:
   - `MONGODB_URI` — use a different database name (or ideally a
     different Atlas project) for dev vs. production, so test data never
     touches real data.
   - `JWT_SECRET` — a long random string, different per environment.
   - `PORT` — Railway sets this automatically, you don't need to.
   - `CORS_ORIGIN` — the frontend service's public URL for that
     environment (you'll get this URL after the first deploy; you can
     circle back and set it once you have it).
   - `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` — only needed the first
     time you run the seed script.
3. On the `frontend` service in each environment, set:
   - `VITE_API_URL` — the backend service's public URL for that same
     environment, e.g. `https://backend-dev.up.railway.app/api`. Vite
     bakes this into the build, so it must be set *before* the frontend
     builds, not after.

Railway gives every service a public URL under Settings → Networking →
Generate Domain, once you deploy it at least once.

## 4. Get Railway tokens and add them as GitHub secrets

The GitHub Actions workflows deploy using Railway's CLI, authenticated
with a **Project Token** scoped to one specific environment — one token
for dev, one for production, so a dev deploy can never accidentally touch
production.

1. Railway project → Settings → Tokens → New Token.
   - Create one scoped to the `dev` environment.
   - Create another scoped to the `production` environment.
2. In your GitHub repo → Settings → Secrets and variables → Actions → New
   repository secret. Add:
   - `RAILWAY_TOKEN_DEV` — the dev-scoped token.
   - `RAILWAY_TOKEN_PROD` — the production-scoped token.

## 5. The pipeline (already added to this repo)

Three workflow files are already in `.github/workflows/`:

- **`ci.yml`** — runs on every push and pull request. Lints, typechecks,
  and builds both backend and frontend. Nothing gets deployed anywhere
  from this workflow; it's just a correctness gate.
- **`deploy-dev.yml`** — runs only on pushes to `dev`. Deploys the
  backend, then the frontend, to the `dev` Railway environment.
- **`deploy-prod.yml`** — runs only when you push a tag matching
  `v*.*.*` (e.g. `v1.0.0`, `v1.4.2`). Deploys that exact tagged commit's
  backend and frontend to the `production` Railway environment.

You don't need to touch these unless you want to change what they do.

## 6. Day-to-day workflow

Working on a change:

```bash
git checkout dev
git pull
# ...make changes...
git add -A
git commit -m "Add whatever"
git push
```

Pushing to `dev` triggers `deploy-dev.yml` automatically — check the
Actions tab on GitHub to watch it deploy, then check the dev URL.

Promoting a tested `dev` to production:

```bash
git checkout main
git pull
git merge dev
git push
git tag v1.0.0
git push origin v1.0.0
```

The tag push triggers `deploy-prod.yml`. Bump the version each time
(`v1.0.1`, `v1.1.0`, ...) — semantic versioning (major.minor.patch) is the
usual convention, but any increasing scheme works.

## 7. First-time production setup

After the very first production deploy succeeds, SSH isn't available on
Railway's hosted services, but you can run one-off commands against a
service from the Railway CLI on your own machine:

```bash
railway login
railway link   # pick this project, production environment, backend service
railway run npm run seed:admin
```

That creates the first admin login using whatever
`SEED_ADMIN_USERNAME`/`SEED_ADMIN_PASSWORD` you set as production
variables in step 3.

## Rolling back

If a production deploy goes bad, Railway keeps previous deployments — go
to the `backend` or `frontend` service → Deployments tab → pick the last
good one → Redeploy. That's an immediate fix independent of git; you can
sort out the actual bug on `dev` afterward without time pressure.
