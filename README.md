# Feedback Portal — μLearn 200 Karma

A full-stack feedback management app built with Next.js App Router, TypeScript, Tailwind CSS and API Routes.

## Features
- Feedback form with name, message and 1–5 star rating
- List, search and rating filter
- Create, edit and delete through server API routes
- Client-side and server-side validation
- Local JSON persistence for development
- Upstash Redis persistence for Vercel deployment

## 1. Run locally
Install Node.js LTS, extract this project, open the project folder in VS Code, then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000

Local feedback is saved in `data/feedback.json`. The sample entry is named `YOUR_MUID`; replace it with your actual μID in `src/lib/feedback.ts`.

## 2. Deploy with persistent storage
Vercel serverless functions do not provide reliable persistent local-file storage. Set up Upstash Redis before using the deployed CRUD features:

1. Create an account at https://console.upstash.com/
2. Create a Redis database (choose a region close to your Vercel deployment).
3. Open the database details and copy the REST URL and REST Token.
4. Import the GitHub repository into Vercel.
5. In Vercel → Project → Settings → Environment Variables, add:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
6. Enable the variables for Production (and Preview if desired), save, then redeploy.

The first API request seeds the database with the sample feedback entry. If Redis is not configured on Vercel, the API returns a clear setup error rather than pretending data is persistent.

## API routes
- `GET /api/feedback` — list feedback
- `POST /api/feedback` — create feedback
- `PATCH /api/feedback` — edit feedback (send `id`, `name`, `message`, `rating`)
- `DELETE /api/feedback` — delete feedback (send `id`)

## Validation
Name: 2–40 characters. Message: 5–500 characters. Rating: integer from 1 to 5. Both browser and API validate the data.

## μLearn submission
Tag: `#evn-lf-web-dev12`
