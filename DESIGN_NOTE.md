# Margaret simulation — design note

## Design choices

This prototype gives a student a short, low-stakes way to practise talking with Margaret, a fictional 82-year-old who feels cold and is reluctant to shower. A Gemini-backed conversation receives the preceding turns so Margaret can refer to earlier choices and details. Her instructions prioritize independence, privacy, accepting “no,” and responding to the student's actual tone rather than pushing toward a completed shower.

Speech recognition and spoken replies use the browser's built-in speech APIs; students can review the transcript and type instead. This keeps audio out of the model request: the server receives text, returns a reply, and the browser speaks it. At the end, Gemini reviews the dialogue and returns short communication, consent, and dignity feedback with specific strengths and suggestions. Explicit distress phrases are checked before roleplay; a model check is also used, and a detected stop directs the student to a trainer and blocks review.

## Limitations and safety

This is a prototype for communication practice, not clinical advice, a care plan, or a validated assessment. Model replies and scores can be inconsistent or miss context. Distress detection can miss indirect wording or flag a phrase that was not a real disclosure; it cannot replace a trainer. Browser speech recognition varies by browser, device, accent, noise, and microphone permission, so text entry is available. Use fictional details only. Conversation text is sent to Gemini and session records are stored by the API; do not enter real student or resident information.

## Approximate cost per session

The configured model is `gemini-3.1-flash-lite`. At the Gemini API's published Standard paid-tier text rates on 25 December 2026 ($0.25 per million input tokens and $1.50 per million output tokens), an illustrative eight-exchange session is about **$0.004 USD**: roughly 8,000 input tokens across the repeated conversation and review requests, plus 1,500 output tokens. Actual usage depends on conversation length, generated feedback, and retries; check the [current Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) before deployment. Browser speech, hosting, and PostgreSQL are not included. The API's free tier may have different terms and availability.

## Next steps

1. Test respectful, rushed, refusal, memory-follow-up, and direct/ambiguous distress scenarios with care trainers; refine the handoff and prompts from their feedback.
2. Validate feedback against trainer-reviewed examples and clearly label scores as practice guidance.
3. Test speech and accessibility across target browsers, then add usage limits, cost monitoring, and production privacy/security controls before any real-world pilot.
