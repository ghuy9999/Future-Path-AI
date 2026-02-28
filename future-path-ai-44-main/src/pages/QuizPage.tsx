import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Users, Palette, RotateCcw, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Question { q: string; group: string; }
interface Option { label: string; value: number; }
interface GroupInfo { label: string; icon: any; color: string; }

const questions: Question[] = [
  { q: "Bạn thích giải các bài toán phức tạp?", group: "logic" },
  { q: "Bạn hay phân tích ưu nhược điểm trước khi quyết định?", group: "logic" },
  { q: "Bạn thích lập trình hoặc tìm hiểu công nghệ?", group: "logic" },
  { q: "Bạn giỏi tìm quy luật trong dãy số hoặc hình ảnh?", group: "logic" },
  { q: "Bạn thích đọc sách khoa học hoặc kỹ thuật?", group: "logic" },
  { q: "Bạn thích làm việc nhóm hơn làm một mình?", group: "social" },
  { q: "Bạn dễ dàng thuyết phục người khác?", group: "social" },
  { q: "Bạn quan tâm đến cảm xúc của người xung quanh?", group: "social" },
  { q: "Bạn thích tham gia hoạt động tình nguyện?", group: "social" },
  { q: "Bạn tự tin khi nói trước đám đông?", group: "social" },
  { q: "Bạn thích vẽ, chụp ảnh hoặc thiết kế?", group: "creative" },
  { q: "Bạn hay có những ý tưởng khác biệt?", group: "creative" },
  { q: "Bạn thích nghe nhạc hoặc chơi nhạc cụ?", group: "creative" },
  { q: "Bạn quan tâm đến thẩm mỹ và phong cách?", group: "creative" },
  { q: "Bạn thích viết lách hoặc kể chuyện?", group: "creative" },
];

const options: Option[] = [
  { label: "Rất không đồng ý", value: 1 },
  { label: "Không đồng ý", value: 2 },
  { label: "Bình thường", value: 3 },
  { label: "Đồng ý", value: 4 },
  { label: "Rất đồng ý", value: 5 },
];

const groupInfo: Record<string, GroupInfo> = {
  logic: { label: "Logic – Phân tích", icon: Brain, color: "text-primary" },
  social: { label: "Xã hội – Giao tiếp", icon: Users, color: "text-accent" },
  creative: { label: "Sáng tạo – Nghệ thuật", icon: Palette, color: "text-primary" },
};

const QuizPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  const answer = async (val: number) => {
    const newAnswers = [...answers, val];
    setAnswers(newAnswers);
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      // Quiz complete - save and redirect to dashboard
      setSaving(true);
      const logic = newAnswers.slice(0, 5).reduce((a, b) => a + b, 0);
      const social = newAnswers.slice(5, 10).reduce((a, b) => a + b, 0);
      const creative = newAnswers.slice(10, 15).reduce((a, b) => a + b, 0);
      const dominant = logic >= social && logic >= creative ? "logic" : social >= creative ? "social" : "creative";

      if (user) {
        const { error } = await supabase.from("quiz_results").insert({
          user_id: user.id,
          logic_score: logic,
          social_score: social,
          creative_score: creative,
          dominant_type: dominant,
        });
        if (error) {
          toast({ title: "Lỗi", description: "Không thể lưu kết quả", variant: "destructive" });
          setSaving(false);
          return;
        }
      }
      // Navigate to dashboard
      navigate("/dashboard");
    }
  };

  const reset = () => {
    setCurrent(0);
    setAnswers([]);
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
          <h2 className="font-heading text-lg font-bold text-foreground">Đang xử lý kết quả...</h2>
          <p className="text-sm text-muted-foreground mt-1">AI sẽ phân tích và tạo Dashboard cho bạn</p>
        </motion.div>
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

export default QuizPage;
