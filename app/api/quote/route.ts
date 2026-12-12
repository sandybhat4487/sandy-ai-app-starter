import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

const quoteSchema = z.object({
  quote: z.string().min(1).describe("The quote, without quotation marks"),
  author: z.string().min(1).describe("Full name of the person who said it"),
});

// One is picked at random per request, so clicks don't keep returning the
// same quote.
const THEMES = [
  "travel",
  "curiosity",
  "courage",
  "learning",
  "kindness",
  "creativity",
  "perseverance",
];

/**
 * POST /api/quote
 *
 * Asks Gemini for one quote from a famous person: a quick way to check the
 * connection from the landing page. POST, so it only runs when someone
 * clicks the button (never on prefetch or at build time).
 */
export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const theme = THEMES[Math.floor(Math.random() * THEMES.length)];

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      system:
        "Reply with one short, family-friendly quote from a famous real person. Use only well-known quotes whose attribution you are confident of. Never invent or paraphrase a quote.",
      prompt: `Give me a quote about ${theme}.`,
      output: Output.object({ schema: quoteSchema }),
      maxOutputTokens: 300,
    });
    return Response.json({ ...output, model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
