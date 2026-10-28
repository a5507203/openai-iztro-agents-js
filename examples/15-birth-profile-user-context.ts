/**
 * Birth information from UserContext.
 *
 * WHEN TO USE
 * Your app already saves each customer's birth information in their account.
 * Use this when different signed-in customers use the same chat assistant.
 * Your developer loads the signed-in customer's profile into UserContext.
 * 
 * WHAT TO CHANGE
 * The sample user_context / userContext below contains one customer's data.
 * Replace those values with that customer's saved account information.
 * UserContext is a type defined in this example, not an SDK import.
 * 
 * IMPORTANT
 * Context stays inside your app. Passing context alone does not tell the model
 * the birthday. The instructions function below reads the birth fields and
 * explicitly supplies them to the model. Never include passwords or API keys.
 *
 * Set ZIWEI_API_KEY first. Run: npx tsx examples/15-birth-profile-user-context.ts
 */
import { Agent, run, type RunContext } from '@openai/agents';
import { ChatSession, iztroZiweiModel } from '../src/index.js';

interface UserContext {
  birthday: string;
  birthTime: string;
  gender: string;
}

function instructions(wrapper: RunContext<UserContext>): string {
  // This bridge makes the saved birth information visible to the model.
  const profile = wrapper.context;
  return 'Reply in English using plain language. ' +
    `Birth profile: Gregorian birthday=${profile.birthday}; ` +
    `local birth time=${profile.birthTime}; gender=${profile.gender}.`;
}

async function main(): Promise<void> {
  const apiKey = process.env.ZIWEI_API_KEY;
  if (!apiKey) throw new Error('Set ZIWEI_API_KEY before running this example.');
  // Your developer loads this from the signed-in customer's saved account.
  const userContext: UserContext = {
    birthday: '1993-11-07', birthTime: '10:00 AM', gender: 'female',
  };
  const agent = new Agent<UserContext>({
    name: 'Ziwei', instructions, model: iztroZiweiModel({ apiKey }),
    modelSettings: { reasoning: { effort: 'none' } },
  });
  // Use the signed-in customer's ID. Never share one session between customers.
  const session = new ChatSession({ externalUserId: 'authenticated_user_123', apiKey });
  try {
    const result = await run(agent,
      'How might my career change in 2028?',
      { session, context: userContext },
    );
    console.log(result.finalOutput);

    // Same session: no need to repeat the birth information.
    const followUp = await run(agent, 'Compare that with 2029.', { session, context: userContext });
    console.log(followUp.finalOutput);
    // Save this ID in your app if the customer will resume this chat later.
    console.log('sessionId:', session.sessionId);
  } finally {
    await session.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
