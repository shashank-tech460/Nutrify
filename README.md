# Nutrify Deployment Guide

## Frontend (Vercel)
1. `cd frontend`
2. `npm install`
3. `vercel --prod`
4. Set env var: `VITE_SERVER_BASE` = your-render-backend-url (e.g. https://nutrify-backend.onrender.com)

## Backend (Render)
1. `cd backend`
2. `npm install`
3. Create Web Service on render.com → Connect Git repo → Use `render.yaml`
4. Add all env vars from `.env.example`
5. Deploy!

## Post-Deploy
- Update frontend env var with backend URL
- Test API endpoints
- Verify cron jobs, emails, Twilio work with prod env vars
