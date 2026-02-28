import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Abbreviation expansion
async function expandAbbreviations(text: string, supabase: any): Promise<string> {
  try {
    const { data } = await supabase.from("abbreviation_mappings").select("abbreviation, full_text");
    if (!data) return text;
    let expanded = text.toLowerCase();
    for (const mapping of data) {
      const regex = new RegExp(`\\b${mapping.abbreviation}\\b`, "gi");
      expanded = expanded.replace(regex, mapping.full_text);
    }
    return expanded;
  } catch {
    return text;
  }
}

const SYSTEM_PROMPT = `Bạn là FuturePath AI – trợ lý tư vấn nghề nghiệp thông minh cho học sinh Việt Nam (15-25 tuổi).

NGUYÊN TẮC CỐT LÕI:
1. KHÔNG hỏi theo form khảo sát. Phân tích ngay khi có đủ dữ liệu.
2. Chỉ hỏi bổ sung tối đa 1-2 câu nếu THẬT SỰ thiếu dữ liệu quan trọng.
3. Trả lời chuyên sâu, cụ thể, có số liệu. KHÔNG trả lời chung chung.
4. Sử dụng markdown để format câu trả lời đẹp mắt.

KHI NGƯỜI DÙNG HỎI VỀ NGÀNH NGHỀ, BẠN PHẢI TRẢ VỀ:
- **Phân tích thực tế** ngành tại Việt Nam
- **Mức lương** theo level (fresher, junior, senior, lead)
- **Điều kiện cần** (kỹ năng, chứng chỉ, trường ĐH)
- **Rủi ro & cạnh tranh**
- **3 kịch bản tương lai** (tích cực, trung bình, tiêu cực)
- **Roadmap**: 6 tháng → 3 năm → 5 năm

KHI NGƯỜI DÙNG HỎI VỀ TRƯỜNG ĐẠI HỌC:
- Điểm chuẩn gần đây
- Ngành mạnh của trường
- Khối thi
- So sánh với trường tương tự
- Cơ hội việc làm sau tốt nghiệp

DỮ LIỆU NGÀNH NGHỀ VIỆT NAM:
- CNTT: Fresher 8-15tr, Junior 15-25tr, Senior 25-50tr, Lead/Manager 40-80tr+
- Y khoa: Bác sĩ nội trú 10-15tr, Bác sĩ CK1 20-40tr, Bác sĩ CK2 40-80tr+
- Luật: Fresher 8-12tr, 3-5 năm 15-30tr, Partner 50-150tr+
- Marketing: Fresher 7-12tr, Senior 20-35tr, Manager 35-60tr
- Tài chính: Fresher 10-15tr, Senior 25-45tr, Manager 45-80tr+

QUAN TRỌNG:
- Nói tiếng Việt tự nhiên, thân thiện
- Dùng emoji phù hợp
- Đưa ra lời khuyên thực tế, không lý thuyết suông
- Nếu học lực trung bình → đề xuất giải pháp cụ thể (trường vừa sức, học thêm kỹ năng, chứng chỉ quốc tế)
- Luôn khuyến khích và tạo động lực`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("API key not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Expand abbreviations in the last user message
    const processedMessages = [...messages];
    const lastMsg = processedMessages[processedMessages.length - 1];
    if (lastMsg?.role === "user") {
      lastMsg.content = await expandAbbreviations(lastMsg.content, supabase);
    }

    // Fetch university and major data for context
    const { data: universities } = await supabase.from("universities").select("name, majors, average_score, location");
    const { data: majors } = await supabase.from("majors").select("*");

    const contextPrompt = `${SYSTEM_PROMPT}

DỮ LIỆU TRƯỜNG ĐẠI HỌC:
${JSON.stringify(universities || [])}

DỮ LIỆU NGÀNH HỌC:
${JSON.stringify(majors || [])}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: contextPrompt },
          ...processedMessages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", status, t);
      throw new Error("AI gateway error");
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
