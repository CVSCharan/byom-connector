# Deploying BYOM Connector Website on Vercel with Custom Subdomain

## Prerequisites
- [Vercel account](https://vercel.com/signup)
- GitHub repo pushed: `https://github.com/CVSCharan/byom-connector`

## 1. Local Build Verification
```bash
cd frontend
npm install
npm run build
```

## 2. Push to GitHub
```bash
git add frontend
git commit -m "feat: add frontend"
git push origin main
```

## 3. Import on Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import `CVSCharan/byom-connector`
3. In **Root Directory**, set it to `frontend`
4. Set **Framework Preset** to **Next.js** (auto-detected)
5. Set **Project Name** to `byom-connector-web`
6. Click **Deploy**

## 4. Attach Custom Domain
1. Open the project settings → **Domains**
2. Add `byom-connector.charan-cvs.dev`
3. Follow the Vercel-provided DNS instructions:
   - If `charan-cvs.dev` is on Vercel DNS: Vercel auto-configures the CNAME.
   - Otherwise add a CNAME record:
     - **Name**: `byom-connector`
     - **Value**: `cname.vercel-dns.com`
4. Wait for DNS propagation (usually 1–5 minutes) and verify HTTPS is issued.

## Notes
- The frontend is dependency-light (Next.js + React + Tailwind only).
- No `.env` files or API keys are included in the repo.
- The site is static-prerendered and deploys cleanly on Vercel's free tier.
