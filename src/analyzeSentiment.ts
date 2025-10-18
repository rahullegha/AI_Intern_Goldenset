import OpenAI from 'openai';

export async function analyzeSentiment(openai: OpenAI, transcript: string) {
  const sys = "You analyze video transcripts for overall affect. Output JSON with {overall, rationale}. overall must be one of very_negative, negative, neutral, positive, very_positive.";
  const user = `Transcript:\n\n${transcript}\n\nReturn STRICT JSON only.`;
  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: user }
    ]
  });

  let json: any = { overall: "neutral", rationale: "" };
  try { json = JSON.parse(resp.choices[0]?.message?.content ?? "{}"); } catch {}
  return json;
}
