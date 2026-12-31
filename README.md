# Next.js template

This is a Next.js template with shadcn/ui.

## AI Farm Produce Assistant

KrishiHaat includes an AI assistant that answers questions about the marketplace's
live produce data (open harvest batches, prices, districts, crop seasons).

- **Where it lives:** the navbar and footer links ("AI Assistant") and the CTA on the
  buyer dashboard all open `/ai-assistant`.
- **Architecture:** the browser only ever calls our own backend —
  `POST /api/ai` on the Express API (`krishihaat-server`), which is the only service
  that talks to the Google Gemini API. The Gemini key stays server-side in the
  Express server's `.env` and is never exposed to the client.
- **Backend module:** `krishihaat-server/src/modules/ai/` (`ai.route.ts`,
  `ai.controller.ts`, `ai.service.ts`), mounted at `/api/ai`.
- **System instruction:** the model is instructed to act as KrishiHaat's *Farm Produce
  Assistant* — recommend open batches, compare prices in ৳, suggest alternatives, and
  never invent batches or prices.
- **Real data:** on every request the service pulls open batches (still orderable —
  `status: "open"` with kg remaining) and the active crop list from MongoDB and injects
  them into the prompt, so answers reflect what is actually for sale right now.
- **Offline fallback engine:** the API also ships its own rule-based brain. When Gemini
  is unconfigured, rate-limited or unreachable, `/api/ai` answers directly from the same
  live MongoDB data (budget/district/crop filters, crop seasons, how-to questions)
  instead of failing, and returns a `notice` the UI shows as a friendly banner — so the
  assistant works even before a `GEMINI_API_KEY` is set.
- **Environment:** set `GEMINI_API_KEY` (required for Gemini replies) and optionally
  `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`) in the Express server's `.env` — and
  as Vercel environment variables for the deployed API.
- **UI states:** a spinner shows while a reply is generating, a friendly inline error
  appears when a call fails (including the Gemini free-tier rate-limit message, HTTP
  429), and the offline-mode notice is displayed whenever the fallback engine answered.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
