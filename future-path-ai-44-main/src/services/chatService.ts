import { supabase } from "@/integrations/supabase/client";

export type Msg = { role: "user" | "assistant"; content: string };

const CHAT_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

export async function fetchChatHistory(userId: string) {
  const { data, error } = await supabase
    .from("ai_chat_history")
    .select("prompt,response,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

// wrapper around function endpoint to get full response text
export async function sendToAi(messages: Msg[]): Promise<string> {
  const resp = await fetch(CHAT_FUNCTION_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages }),
  });
  if (!resp.ok) {
    throw new Error(`AI request failed with ${resp.status}`);
  }
  // accumulate entire stream
  const reader = resp.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let assistant = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf("\n")) !== -1) {
      let line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      const jsonStr = line.slice(6).trim();
      if (jsonStr === "[DONE]") break;
      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          assistant += content;
        }
      } catch {
        // ignore
      }
    }
  }
  return assistant;
}

export async function saveChatMessage(userId: string, prompt: string, response: string) {
  const { error } = await supabase.from("ai_chat_history").insert({
    user_id: userId,
    prompt,
    response,
  });
  if (error) throw error;
}

export async function clearChatHistory(userId: string) {
  const { error } = await supabase.from("ai_chat_history").delete().eq("user_id", userId);
  if (error) throw error;
}
