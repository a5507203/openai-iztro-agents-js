/**
 * Example 13 — Fast Ziwei managed session.
 *
 * NOTE: The fast model is less reliable at following context across multiple
 * turns. ChatSession preserves message history, but does not guarantee the model
 * will correctly use earlier details. Restate key birth information, the person
 * being discussed, and the target year when asking follow-up questions. Prefer
 * the standard Ziwei agent for conversations that depend heavily on prior turns.
 *
 * This example configures a birth profile in agent instructions and reuses one
 * ChatSession for follow-up turns with the faster, lower-token Ziwei model.
 *
 * This is an example, not a complete production backend. Keep the API key server-side,
 * derive `externalUserId` from your authenticated user, and persist `sessionId` in your
 * own database when the conversation must survive a process restart.
 *
 * Run: ZIWEI_API_KEY=sk_ziwei_... npx tsx examples/13-fast-ziwei-session.ts
 */

import { run } from '@openai/agents';

import { ChatSession, iztroZiweiFastAgent } from '../src/index.js';

function requireApiKey(): string {
  const apiKey = process.env.ZIWEI_API_KEY;
  if (!apiKey) throw new Error('Set ZIWEI_API_KEY before running this example.');
  return apiKey;
}

function messageWithLocalTime(message: string): string {
  return `${message}\nSent at: ${new Date().toISOString()}`;
}

async function main(): Promise<void> {
  const apiKey = requireApiKey();
  const agent = iztroZiweiFastAgent({
    apiKey,
    instructions:
      'Reply in English using plain language. Include key points, reasons, and a conclusion. ' +
      'Keep replies around 100 words and offer advice only when asked. ' +
      'Birth profile: Gregorian birthday=1993-11-07, local birth time=10:00 AM, gender=female. ',
    modelSettings: { reasoning: { effort: 'none' } },
  });
  const session = new ChatSession({
    externalUserId: 'authenticated_user_123',
    apiKey,
  });

  try {
    const questions = [
      'How might my career change in 2028?',
      'Compare my career outlook in 2029 with 2028.',
      'What patterns should I watch for in romantic relationships?',
    ];
    for (const question of questions) {
      const result = await run(agent, messageWithLocalTime(question), { session });
      console.log(result.finalOutput);
    }

    console.log('sessionId:', session.sessionId);
  } finally {
    await session.close();
  }
}

main();
