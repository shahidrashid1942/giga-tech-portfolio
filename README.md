# Giga Tech Solutions: portfolio

Next.js 14 + MongoDB Atlas (free tier) + three.js. Edit everything from `/admin`; no code changes needed after deploy.

## 1. Run locally
1. Install Node.js 18+ and VS Code. Open this folder in VS Code.
2. Terminal: `npm install`
3. Copy `.env.example` to `.env.local` and fill it in (step 2 below).
4. `npm run dev` → http://localhost:3000 (admin: http://localhost:3000/admin)

The site works before MongoDB is connected (it shows default content), but saving from /admin needs it.

## 2. Free MongoDB
1. Sign up at mongodb.com/atlas → create a **free M0** cluster.
2. Database Access → add a user + password.
3. Network Access → Add IP → **Allow access from anywhere** (0.0.0.0/0). Vercel has no fixed IP.
4. Connect → Drivers → copy the connection string into `MONGODB_URI` (put your password in).
5. `ADMIN_PASSWORD` = any long password. This is your /admin login.
6. Optional `GITHUB_TOKEN` (a no-permission personal access token) lifts the GitHub API limit for language stats.

## 3. GitHub
```
git init
git add .
git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/YOURNAME/giga-tech-portfolio.git
git push -u origin main
```
(create the empty repo on github.com first). `.env.local` is git-ignored, so your secrets stay off GitHub.

## 4. Vercel (free)
1. vercel.com → Add New → Project → import the repo.
2. Add the same environment variables (`MONGODB_URI`, `ADMIN_PASSWORD`, optional `GITHUB_TOKEN`).
3. Deploy. You get `https://something.vercel.app`, no domain purchase needed.

## Using /admin
- Edit brand, headline, about, **available toggle**, stats, contacts, projects, testimonials → **Save changes**.
- Languages: enter two GitHub usernames → **Refresh languages**. It averages each language's share across both profiles' own (non-fork) repos, e.g. HTML 20% and 10% → 15%. The top 6 are kept.
- Project previews use the free thum.io screenshot service; if a site can't be captured, the preview is simply hidden.
