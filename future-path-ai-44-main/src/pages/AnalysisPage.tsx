import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, TrendingDown, Award, BookOpen, Save, Loader2 } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const subjects = ["Toán", "Văn", "Anh", "Lý", "Hóa", "Sinh", "Sử", "Địa", "GDCD", "Tin"];

const blockSuggestions = [
  { block: "A00", subjects: ["Toán", "Lý", "Hóa"] },
  { block: "A01", subjects: ["Toán", "Lý", "Anh"] },
  { block: "B00", subjects: ["Toán", "Hóa", "Sinh"] },
  { block: "C00", subjects: ["Văn", "Sử", "Địa"] },
  { block: "D01", subjects: ["Toán", "Văn", "Anh"] },
];

const AnalysisPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scores, setScores] = useState<Record<string, Record<string, number>>>({ year10: {}, year11: {}, year12: {} });
  const [analyzed, setAnalyzed] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleScore = (year: string, subject: string, value: string) => {
    const num = parseFloat(value);
    if (value === "" || (num >= 0 && num <= 10)) {
      setScores((prev) => ({ ...prev, [year]: { ...prev[year], [subject]: value === "" ? undefined : num } as any }));
    }
  };

  const getAvg = (year: string) => {
    const vals = Object.values(scores[year]).filter((v) => v !== undefined) as number[];
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : "—";
  };

  const getOverallAvg = () => {
    const allVals: number[] = [];
    Object.values(scores).forEach((year) => Object.values(year).forEach((v) => { if (v !== undefined) allVals.push(v as number); }));
    return allVals.length ? (allVals.reduce((a, b) => a + b, 0) / allVals.length).toFixed(1) : "—";
  };

  const getSubjectAvg = (subject: string) => {
    const vals = ["year10", "year11", "year12"].map((y) => scores[y][subject]).filter((v) => v !== undefined) as number[];
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  };

  const getStrongWeak = () => {
    const avgs = subjects.map((s) => ({ name: s, avg: getSubjectAvg(s) })).filter((s) => s.avg > 0);
    avgs.sort((a, b) => b.avg - a.avg);
    return { strong: avgs.slice(0, 3), weak: avgs.slice(-3).reverse() };
  };

  const getRadarData = () => subjects.map((s) => ({ subject: s, score: getSubjectAvg(s) || 0 }));

  const getSuggestedBlocks = () => {
    const avgs = subjects.map((s) => ({ name: s, avg: getSubjectAvg(s) }));
    return blockSuggestions
      .map((b) => ({ ...b, total: b.subjects.reduce((sum, subj) => sum + (avgs.find((a) => a.name === subj)?.avg || 0), 0).toFixed(1) }))
      .sort((a, b) => parseFloat(b.total) - parseFloat(a.total))
      .slice(0, 3);
  };

  const handleSaveAndAnalyze = async () => {
    setAnalyzed(true);
    if (!user) return;

    setSaving(true);
    const strongWeak = getStrongWeak();
    const overallAvg = parseFloat(getOverallAvg()) || 0;

    await supabase.from("scores").upsert({
      user_id: user.id,
      year10: scores.year10,
      year11: scores.year11,
      year12: scores.year12,
      overall_average: overallAvg,
      strong_subjects: strongWeak.strong.map((s) => s.name),
      weak_subjects: strongWeak.weak.map((s) => s.name),
    }, { onConflict: "user_id" });

    setSaving(false);
    toast({ title: "Đã lưu!", description: "Điểm số đã được lưu vào hồ sơ của bạn." });
  };

  const yearLabels: Record<string, string> = { year10: "Lớp 10", year11: "Lớp 11", year12: "Lớp 12" };

  return (
    <div className="min-h-screen pt-16">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-10">
            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 glow-primary">
              <BarChart3 className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-foreground">Phân tích học lực 3 năm</h1>
            <p className="text-muted-foreground mt-2">Nhập điểm trung bình các môn để nhận phân tích chi tiết</p>
          </div>

          <div className="space-y-6 mb-8">
            {(["year10", "year11", "year12"] as const).map((year) => (
              <div key={year} className="glass-card rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  {yearLabels[year]}
                  <span className="ml-auto text-sm text-muted-foreground">TB: {getAvg(year)}</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {subjects.map((s) => (
                    <div key={s}>
                      <label className="text-xs text-muted-foreground mb-1 block">{s}</label>
                      <input type="number" min="0" max="10" step="0.1" value={scores[year][s] ?? ""} onChange={(e) => handleScore(year, s, e.target.value)} placeholder="0-10"
                        className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center mb-10">
            <button onClick={handleSaveAndAnalyze} disabled={saving}
              className="flex items-center gap-2 px-8 py-3 rounded-xl gradient-primary text-primary-foreground font-heading font-semibold glow-primary hover:glow-primary-strong transition-shadow disabled:opacity-50">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Lưu & Phân tích
            </button>
            <button onClick={() => navigate("/dashboard")}
              className="px-8 py-3 rounded-xl glass-card text-foreground font-heading font-medium hover:bg-muted transition-colors">
              Xem Dashboard
            </button>
          </div>

          {analyzed && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">Biểu đồ năng lực</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={getRadarData()}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                      <PolarRadiusAxis domain={[0, 10]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                      <Radar name="Điểm" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-4">
                  <div className="glass-card rounded-2xl p-6">
                    <h3 className="font-heading font-semibold text-foreground mb-2">Trung bình toàn cấp</h3>
                    <div className="font-heading text-4xl font-bold gradient-primary-text">{getOverallAvg()}</div>
                  </div>
                  <div className="glass-card rounded-2xl p-6">
                    <h3 className="font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" /> Môn mạnh nhất
                    </h3>
                    <div className="space-y-2">
                      {getStrongWeak().strong.map((s) => (
                        <div key={s.name} className="flex justify-between items-center">
                          <span className="text-sm text-foreground">{s.name}</span>
                          <span className="text-sm font-semibold text-primary">{s.avg.toFixed(1)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-6">
                    <h3 className="font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
                      <TrendingDown className="w-4 h-4 text-destructive" /> Môn cần cải thiện
                    </h3>
                    <div className="space-y-2">
                      {getStrongWeak().weak.map((s) => (
                        <div key={s.name} className="flex justify-between items-center">
                          <span className="text-sm text-foreground">{s.name}</span>
                          <span className="text-sm font-semibold text-destructive">{s.avg.toFixed(1)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" /> Khối thi gợi ý
                </h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  {getSuggestedBlocks().map((b, i) => (
                    <div key={i} className="rounded-xl border border-border p-4 hover:border-primary transition-colors">
                      <div className="font-heading font-bold text-primary text-lg">{b.block}</div>
                      <div className="text-xs text-muted-foreground mt-1">{b.subjects.join(", ")}</div>
                      <div className="text-sm font-semibold text-foreground mt-2">Tổng: {b.total}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AnalysisPage;
