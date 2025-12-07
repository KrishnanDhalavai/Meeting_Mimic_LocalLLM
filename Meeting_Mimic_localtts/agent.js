import fetch from 'node-fetch';
import { spawn } from 'child_process';
import fs from 'fs';

export async function decideFromTranscript(transcript) {
  const prompt =
    'You are a meeting assistant for engineering teams.\n' +
    'TASK:\n' +
    '- Decide "action": "assign_task" or "none".\n' +
    '- Decide "assignee": person name or "".\n' +
    '- Decide "should_interrupt": true or false.\n' +
    '- Decide "message_to_say": one short sentence.\n' +
    'OUTPUT RULES:\n' +
    '- Reply with ONLY ONE JSON object.\n' +
    '- No explanations, no extra text, no markdown.\n' +
    'Schema example:\n' +
    '{"action":"assign_task","assignee":"Alex","should_interrupt":false,"message_to_say":"Alex has been assigned the login bug."}\n' +
    'Transcript: ' +
    JSON.stringify(transcript);

  const res = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'phi3.5',
      messages: [{ role: 'user', content: prompt }],
      stream: false
    })
  });

  const data = await res.json();
  let raw = (data.message && data.message.content ? data.message.content : '').trim();

  console.log('RAW LLM OUTPUT:\n' + raw);

  raw = raw.replace('``````', '').trim();

  const start = raw.indexOf('{');
  if (start === -1) throw new Error('No { in model output: ' + raw);

  let end = raw.indexOf('}', start);
  const firstLineEnd = raw.indexOf('\n', start);
  const limit = firstLineEnd === -1 ? raw.length : firstLineEnd;
  while (true) {
    const next = raw.indexOf('}', end + 1);
    if (next === -1 || next > limit) break;
    end = next;
  }
  if (end === -1) throw new Error('No } to close JSON object: ' + raw);

  const jsonText = raw.slice(start, end + 1);
  const decision = JSON.parse(jsonText);
  return decision;
}

const modelPath = path.join(__dirname,'piper_voices','en_US-bryce-medium.onnx');

export async function ttsWithPiper(text) {
  return new Promise((resolve, reject) => {
    const outPath = 'interrupt-from-llm.wav';

    const p = spawn('piper', [
      '--model', modelPath,
      '--text', text,
      '--output_file', outPath
    ]);

    p.on('error', reject);

    p.on('close', code => {
      if (code === 0) resolve(outPath);
      else reject(new Error('Piper exited with code ' + code));
    });
  });
}
