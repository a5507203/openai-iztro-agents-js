/**
 * Birth information in instructions.
 *
 * WHEN TO USE
 * You already know the person's birthday, birth time and gender, and this chat
 * will always discuss that person. This is the simplest option to start with.
 * 
 * WHAT TO CHANGE
 * Edit the birth profile inside instructions below. Use a Gregorian date and
 * local clock time with AM/PM. Do not enter a time-branch number.
 *
 * Set ZIWEI_API_KEY first. Run: npx tsx examples/14-birth-profile-instructions.ts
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
      // Change THESE three values to the person's birth information.
      'Birth profile: Gregorian birthday=1993-11-07; ' +
      'local birth time=10:00 AM; gender=female.',
    modelSettings: { reasoning: { effort: 'none' } },
  });
  // Use the signed-in customer's ID. Never share one session between customers.
  const session = new ChatSession({ externalUserId: 'authenticated_user_123', apiKey });
  try {
    const result = await run(agent,
      'How might my career change in 2028?',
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
