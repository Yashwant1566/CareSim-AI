# CareSim AI frontend

Follow the [project setup](../README.md) to configure PostgreSQL, Gemini and the Express API. Keep the Gemini key in `backend/.env`. The only frontend environment setting is `VITE_API_URL`, which defaults to the current host on port 3001 with path `/api`. Set it to your backend origin or a URL ending in `/api`; the client adds the suffix if needed. In production, set it in the frontend build environment and rebuild/redeploy after changing it.

From this directory run `npm install`, then `npm run dev`. Run `npm run build` for the production bundle.

Margaret uses the live API for each reply and review. Use the microphone or type, check the draft and send it. Choose **End session** after any exchange. The thread shows one point per exchange. Replaying a moment starts a new session from the preceding dialogue. Asha and Theo use local sample data.

The animated model is built in `src/scene/margaret.js`. The renderer in `src/scene/stage.js` loads on demand and stops rendering when the portrait is offscreen. The fallback image is `public/margaret.webp`.

Use fictional details only. This is a training exercise, not therapy or a clinical assessment.
