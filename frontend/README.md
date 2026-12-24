# The Practice Room frontend

Follow the [project setup](../README.md) to configure PostgreSQL, Gemini and the Express API. Keep the Gemini key in `backend/.env`. The only frontend environment setting is `VITE_API_URL`, which defaults to the current host on port 3001 with path `/api`.

From this directory run `npm install`, then `npm run dev`. Run `npm run build` for the production bundle.

Margaret uses the live API for each reply and review. Use the microphone or type, check the draft and send it. Choose **End & review** after any exchange. The thread shows one point per exchange. Replaying a moment starts a new session from the preceding dialogue. Asha and Theo use local sample data.

Use fictional details only. This is a training exercise, not therapy or a clinical assessment.
