export async function analyzeCareerTest(answers: Record<string, number>): Promise<any> {
  // build a prompt that expects a structured JSON output
  const prompt = `You are an expert career counselor. A user has completed a 10-question multiple choice career aptitude test. The answers are provided below as a map from question number to answer value (1-5).

Answers: ${JSON.stringify(answers)}

Based on these responses, generate a JSON object with the following fields:
- logic_score: total of the logic-related questions (approximate 0-25)
- social_score: total of the social-related questions (0-25)
- creative_score: total of the creative-related questions (0-25)
- explanation: a brief Vietnamese summary of the user's profile and what the three scores mean.

Return **only** the JSON object. Do not include any surrounding text.`;

  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.VITE_OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    }),
  });

  if (!resp.ok) {
    const errTxt = await resp.text();
    throw new Error(`OpenAI request failed: ${errTxt}`);
  }

  const data = await resp.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("No response from OpenAI");
  try {
    return JSON.parse(text);
  } catch (e) {
    // if parsing fails, throw
    throw new Error("Failed to parse OpenAI JSON response: " + text);
  }
}
