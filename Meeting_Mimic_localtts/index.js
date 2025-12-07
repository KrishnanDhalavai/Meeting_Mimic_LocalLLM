import { decideFromTranscript, ttsWithPiper } from './agent.js';

async function main() {
  const transcript = 'Alex, please fix the login bug by tomorrow.';

  console.log('Transcript:', transcript);

  const decision = await decideFromTranscript(transcript);
  console.log('LLM decision:', decision);

  if (!decision.should_interrupt) {
    console.log('No interrupt needed.');
    return;
  }

  const message = decision.message_to_say || 'Please check the assignment.';
  console.log('Speaking:', message);

  const outPath = await ttsWithPiper(message);
  console.log('Saved', outPath, 'in', process.cwd());
}

main().catch(err => {
  console.error('Error in main():', err);
});
