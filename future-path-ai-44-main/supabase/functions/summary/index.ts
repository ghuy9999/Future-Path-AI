// @ts-nocheck
// edge function runtime; types are provided by Deno environment
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// simple helper to construct AI prompt
const SYSTEM_PROMPT = `Bạn là FuturePath AI – trợ lý tư vấn nghề nghiệp. Dựa trên dữ liệu dashboard người dùng, hãy tóm tắt tính cách, kỹ năng nổi bật và đưa ra nhận xét nghề nghiệp ngắn gọn (2-3 câu).`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { dashboardData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("API key not configured");

    const openResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Dashboard data:\n${JSON.stringify(dashboardData)}` },
        ],
      }),
    });

    if (!openResp.ok) {
      const text = await openResp.text();
      console.error("summary ai error", openResp.status, text);
      throw new Error("AI gateway error");
    }

    const json = await openResp.json();
    const summary = json.choices?.[0]?.message?.content || "";

    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("summary error", e);
    return new Response(JSON.stringify({ error: e.message || "unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
