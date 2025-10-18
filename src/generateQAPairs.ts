import OpenAI from 'openai';

export async function generateQAPairs(openai: OpenAI, transcript: string) {
  const sys = "You turn transcripts into concrete Q&A pairs strictly about the content. Return 5-12 concise pairs in JSON: {qa_pairs:[{q,a}]}.";
  const user = `Transcript:\n\n${transcript}\n\nReturn STRICT JSON.`;
  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: user }
    ]
  });

  let qa_pairs: Array<{q:string;a:string}> = [];
  try {
    const parsed = JSON.parse(resp.choices[0]?.message?.content ?? "{}");
    if (Array.isArray(parsed.qa_pairs)) qa_pairs = parsed.qa_pairs;
  } catch {}
  return qa_pairs;
}
