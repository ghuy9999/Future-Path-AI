import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Users, Palette, RotateCcw, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { analyzeCareerTest } from "@/services/openaiService";

interface Question { q: string; group: string; }
interface Option { label: string; value: number; }
interface GroupInfo { label: string; icon: any; color: string; }

// ten sample questions distributed among groups
const questions: Question[] = [
  { q: "Bạn thích giải các vấn đề logic?", group: "logic" },
  { q: "Bạn thích nghiên cứu điều gì đó sâu sắc?", group: "logic" },
  { q: "Bạn dễ dàng hợp tác với người khác?", group: "social" },
  { q: "Bạn cảm thấy thoải mái khi nói chuyện trước đám đông?", group: "social" },
  { q: "Bạn thường nghĩ ra các ý tưởng mới?", group: "creative" },
  { q: "Bạn thích vẽ hoặc thiết kế đồ họa?", group: "creative" },
  { q: "Bạn quan tâm đến công nghệ và máy tính?", group: "logic" },
  { q: "Bạn thích lắng nghe và giúp đỡ người khác?", group: "social" },
  { q: "Bạn hay viết nhật ký hoặc sáng tác câu chuyện?", group: "creative" },
  { q: "Bạn thường tìm cách cải thiện bản thân?", group: "social" },
];

const options: Option[] = [
  { label: "Rất không đồng ý", value: 1 },
  { label: "Không đồng ý", value: 2 },
  { label: "Bình thường", value: 3 },
  { label: "Đồng ý", value: 4 },
  { label: "Rất đồng ý", value: 5 },
];

const groupInfo: Record<string, GroupInfo> = {
  logic: { label: "Logic", icon: Brain, color: "text-primary" },
  social: { label: "Xã hội", icon: Users, color: "text-accent" },
  creative: { label: "Sáng tạo", icon: Palette, color: "text-primary" },
};

const CareerTestPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<any>(null);

  const answer = async (val: number) => {
    const newAnswers = [...answers, val];
    setAnswers(newAnswers);
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      // all answered, process
      setSaving(true);
      try {
        const vector: Record<string, number> = {};
        questions.forEach((q, idx) => {
          vector[`q${idx + 1}`] = newAnswers[idx];
        });

        const ai = await analyzeCareerTest(vector);
        setResult(ai);

        if (user) {
          const { error } = await supabase.from("career_tests").insert({
            user_id: user.id,
            answers: vector,
            logic_score: ai.logic_score,
            social_score: ai.social_score,
            creative_score: ai.creative_score,
            explanation: ai.explanation,
            created_at: new Date().toISOString(),
          });
          if (error) {
            toast({ title: "Lỗi", description: "Không thể lưu vào cơ sở dữ liệu", variant: "destructive" });
          }
        }
      } catch (e: any) {
        toast({ title: "Lỗi AI", description: e.message || String(e), variant: "destructive" });
      }
      setSaving(false);
    }
  };

  const reset = () => {
    setCurrent(0);
    setAnswers([]);
    setResult(null);
  };

  if (saving) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
          </div>
          <h2 className="font-heading text-lg font-bold text-foreground">Đang gửi câu trả lời...</h2>
        </motion.div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="container mx-auto px-4 py-12 max-w-md">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-8 text-center">
            <h2 className="font-heading text-2xl font-bold mb-4">Kết quả phân tích</h2>
            <p>Logic: {result.logic_score}</p>
            <p>Xã hội: {result.social_score}</p>
            <p>Sáng tạo: {result.creative_score}</p>
            <p className="mt-4 text-sm text-muted-foreground">{result.explanation}</p>
            <button
              onClick={() => navigate("/dashboard")}
              className="mt-6 px-6 py-3 rounded-xl gradient-primary text-primary-foreground font-semibold"
            >
              Về Dashboard
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 flex items-center">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Câu {current + 1}/{questions.length}</span>
            <span>{Math.round(((current) / questions.length) * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div className="h-full gradient-primary rounded-full" animate={{ width: `${(current / questions.length) * 100}%` }} transition={{ duration: 0.3 }} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card rounded-2xl p-8">
            <div className="flex items-center gap-2 mb-2">
              {(() => {
                const g = questions[current].group as keyof typeof groupInfo;
                const Icon = groupInfo[g].icon;
                return (
                  <>
                    <Icon className="w-4 h-4 text-primary" />
                    <span className="text-xs text-primary font-medium">{groupInfo[g].label}</span>
                  </>
                );
              })()}
            </div>

            <h2 className="font-heading text-xl font-semibold mb-8 text-foreground">{questions[current].q}</h2>

            <div className="space-y-3">
              {options.map((opt) => (
                <button key={opt.value} onClick={() => answer(opt.value)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-colors text-left group">
                  <span className="text-sm text-foreground">{opt.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {current > 0 && (
          <div className="flex justify-center mt-4">
            <button onClick={reset} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">
              <RotateCcw className="w-4 h-4" /> Làm lại từ đầu
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CareerTestPage;
