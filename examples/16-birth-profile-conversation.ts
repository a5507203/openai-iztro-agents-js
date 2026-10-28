/**
 * Birth information provided in chat.
 *
 * WHEN TO USE
 * You do not have the person's birth information saved. Let the customer type
 * it in the conversation, just as they would tell a human consultant.
 * 
 * WHAT TO CHANGE
 * The first chat message below shows what the customer would type. The second
 * message asks a follow-up without repeating their birth information.
 * If details are missing, the assistant is instructed to ask instead of guessing.
 * ChatSession keeps the messages together so follow-ups use the same profile.
 *
 * Set ZIWEI_API_KEY first. Run: npx tsx examples/16-birth-profile-conversation.ts
 */
import { run } from '@openai/agents';
import { ChatSession, iztroZiweiAgent } from '../src/index.js';

async function main(): Promise<void> {
  const apiKey = process.env.ZIWEI_API_KEY;
  if (!apiKey) throw new Error('Set ZIWEI_API_KEY before running this example.');
  const agent = iztroZiweiAgent({
    apiKey,
    instructions:
      'Reply in English using plain language. ' +
      'Before calculating, ask for the Gregorian birth date, local birth time ' +
      '(including AM/PM), and gender if they are missing or ambiguous.',
    modelSettings: { reasoning: { effort: 'none' } },
  });
  // Use the signed-in customer's ID. Never share one session between customers.
  const session = new ChatSession({ externalUserId: 'authenticated_user_123', apiKey });
  try {
    const result = await run(agent,
      'I am female, born on November 7, 1993 (Gregorian calendar), at 10:00 AM local time. How might my career change in 2028?',
      { session },
    );
    console.log(result.finalOutput);

    // Same session: no need to repeat the birth information.
    const followUp = await run(agent, 'Compare that with 2029.', { session });
    console.log(followUp.finalOutput);
    // Save this ID in your app if the customer will resume this chat later.
    console.log('sessionId:', session.sessionId);
  } finally {
    await session.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
