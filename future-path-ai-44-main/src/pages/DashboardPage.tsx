import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
} from "recharts";
import {
  Brain,
  Target,
  TrendingUp,
  AlertTriangle,
  Loader2,
  Sparkles,
  ArrowRight,
  Shield,
  Zap,
  Award,
  BarChart3,
  FileDown,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Bookmark,
  Building,
  Search,
  ClipboardCheck,
  MessageSquare,
  Save,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  generateDashboard,
  generate90DayPlan,
  type DashboardData,
  type AnalysisResult,
  fetchPersonalitySummary,
  computePersonalityBadge,
} from "@/services/aiAnalysisService";
import type { Json } from "@/integrations/supabase/types";
import { generateCareerPDF } from "@/services/pdfExportService";

const confidenceColors: Record<string, string> = {
  High: "text-green-400",
  Medium: "text-yellow-400",
  Low: "text-red-400",
};

const confidenceBg: Record<string, string> = {
  High: "bg-green-400/10 border-green-400/30",
  Medium: "bg-yellow-400/10 border-yellow-400/30",
  Low: "bg-red-400/10 border-red-400/30",
};

const trendIcons: Record<string, { icon: typeof TrendingUp; color: string; label: string }> = {
  rising: { icon: TrendingUp, color: "text-green-400", label: "Tăng trưởng" },
  stable: { icon: Shield, color: "text-blue-400", label: "Ổn định" },
  declining: { icon: AlertTriangle, color: "text-red-400", label: "Giảm" },
};

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [expandedCareer, setExpandedCareer] = useState<number>(0);
  const [showRoadmap, setShowRoadmap] = useState(false);

  // additional states for profile/stats
  const [profileInfo, setProfileInfo] = useState<any>(null);
  const [quizCount, setQuizCount] = useState(0);
  const [chatCount, setChatCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [personalityBadge, setPersonalityBadge] = useState("");
  const [personalitySummary, setPersonalitySummary] = useState("");
  const [savedCareers, setSavedCareers] = useState<string[]>([]);
  const [savedUniversities, setSavedUniversities] = useState<string[]>([]);
  // overview-specific state
  const [latestTest, setLatestTest] = useState<any>(null);
  const [lastChat, setLastChat] = useState<any>(null);

  // university / major recommendation state
  const [universities, setUniversities] = useState<any[]>([]);
  const [filteredUnis, setFilteredUnis] = useState<any[]>([]);
  const [selectedMajorFilter, setSelectedMajorFilter] = useState<string>("");
  const [locationFilter, setLocationFilter] = useState<string>("");
  const [compareUnis, setCompareUnis] = useState<any[]>([]);
  const [majorRecords, setMajorRecords] = useState<any[]>([]);
  const [majorComparison, setMajorComparison] = useState<[string, string]>(["", ""]);

  // saves toggle helpers
  const toggleSaveCareer = async (name: string) => {
    if (!user) return;
    const exists = savedCareers.includes(name);
    if (exists) {
      await supabase.from("saved_items").delete().eq("user_id", user.id).eq("category", "career").eq("item", name);
      setSavedCareers((prev) => prev.filter((x) => x !== name));
      setSavedCount((c) => c - 1);
    } else {
      await supabase.from("saved_items").insert({ user_id: user.id, category: "career", item: name });
      setSavedCareers((prev) => [...prev, name]);
      setSavedCount((c) => c + 1);
    }
  };

  const toggleSaveUniversity = async (id: string) => {
    if (!user) return;
    const exists = savedUniversities.includes(id);
    if (exists) {
      await supabase.from("saved_items").delete().eq("user_id", user.id).eq("category", "university").eq("item", id);
      setSavedUniversities((prev) => prev.filter((x) => x !== id));
      setSavedCount((c) => c - 1);
    } else {
      await supabase.from("saved_items").insert({ user_id: user.id, category: "university", item: id });
      setSavedUniversities((prev) => [...prev, id]);
      setSavedCount((c) => c + 1);
    }
  };

  const handleUniCompareToggle = (uni: any) => {
    setCompareUnis((prev) => {
      const exists = prev.find((u) => u.id === uni.id);
      if (exists) return prev.filter((u) => u.id !== uni.id);
      if (prev.length >= 2) return prev;
      return [...prev, uni];
    });
  };
  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  // recompute filtered university list when the source data or filters change
  useEffect(() => {
    let list = universities;
    if (selectedMajorFilter) {
      list = list.filter((u) => u.majors?.includes(selectedMajorFilter));
    }
    if (locationFilter) {
      list = list.filter((u) => u.location?.toLowerCase().includes(locationFilter.toLowerCase()));
    }
    setFilteredUnis(list);
  }, [selectedMajorFilter, locationFilter, universities]);

  const loadData = async () => {
    setLoading(true);

    // Fetch profile info
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user!.id)
      .maybeSingle();
    setProfileInfo(profile || null);

    // Fetch quiz results (latest career test)
    const { data: quiz } = await supabase
      .from("quiz_results")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setLatestTest(quiz);

    // fetch chat count and saved items in parallel (to update stats)
    const [quizCountRes, chatCountRes, savedItemsRes] = await Promise.all([
      supabase.from("quiz_results").select("id", { count: "exact", head: true }).eq("user_id", user!.id),
      supabase.from("ai_chat_history").select("id", { count: "exact", head: true }).eq("user_id", user!.id),
      supabase.from("saved_items").select("id,category,item").eq("user_id", user!.id),
    ]);

    // fetch last chat message separately
    const { data: lastChatRow } = await supabase
      .from("ai_chat_history")
      .select("response,created_at")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setLastChat(lastChatRow);
    setQuizCount(quizCountRes.count || 0);
    setChatCount(chatCountRes.count || 0);
    const savedList = savedItemsRes.data || [];
    setSavedCount(savedList.length);
    setSavedCareers(savedList.filter((r: any) => r.category === "career").map((r: any) => r.item));
    setSavedUniversities(savedList.filter((r: any) => r.category === "university").map((r: any) => r.item));

        // count all saved resources
        setSavedCount(savedList.length);
    const profileFields = ["name", "age", "grade", "location", "economic_condition", "career_goal"];
    const filledProfile = profileFields.filter((f) => profile && profile[f]).length;
    const hasQuizFlag = !!quiz;
    const hasChatFlag = (!!chatCountRes.count && chatCountRes.count > 0);

    // We'll include scores flag after we fetch them below

    if (!quiz) {
      // no quiz data, nothing further to do
      // but we still want to compute progress with whatever we have
      const totalFields = profileFields.length + 3; // quiz, scores, chat
      const filledCount = filledProfile + (hasQuizFlag ? 1 : 0) + (0) + (hasChatFlag ? 1 : 0);
      setProgressPct(Math.round((filledCount / totalFields) * 100));

      setLoading(false);
      return;
    }

    // Fetch academic scores
    const { data: scores } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    // compute progress again now that we know if scores exist
    const hasScoresFlag = !!scores;
    {
      const totalFields = profileFields.length + 3; // quiz, scores, chat
      const filledCount = filledProfile + (hasQuizFlag ? 1 : 0) + (hasScoresFlag ? 1 : 0) + (hasChatFlag ? 1 : 0);
      setProgressPct(Math.round((filledCount / totalFields) * 100));
    }

    // Build academic average map
    let academicScores: Record<string, number> | undefined;
    if (scores) {
      const allYears = [scores.year10, scores.year11, scores.year12].filter(Boolean) as Record<string, number>[];
      if (allYears.length > 0) {
        academicScores = {};
        const subjects = new Set(allYears.flatMap((y) => Object.keys(y)));
        for (const s of subjects) {
          const vals = allYears.map((y) => y[s]).filter((v) => v != null) as number[];
          if (vals.length > 0) academicScores[s] = vals.reduce((a, b) => a + b, 0) / vals.length;
        }
      }
    }

    // Simulate AI analysis loading
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 2000));

    const dashboard = generateDashboard(
      quiz.logic_score || 0,
      quiz.social_score || 0,
      quiz.creative_score || 0,
      academicScores
    );

    setData(dashboard);

    // persist the analysis snapshot so we can review or audit later
    if (user) {
      try {
        // Supabase JSONB field expects a generic Json type; cast appropriately
        const jsonData = JSON.parse(JSON.stringify(dashboard)) as Json;
        await supabase.from("analysis_results").upsert(
          { user_id: user.id, data: jsonData },
          { onConflict: "user_id" }
        );
      } catch (err) {
        console.error("failed to save analysis snapshot", err);
      }
    }

    // post-processing: badge and personality summary
    const badge = computePersonalityBadge(dashboard.studentVector);
    setPersonalityBadge(badge);
    try {
      const summary = await fetchPersonalitySummary(dashboard);
      setPersonalitySummary(summary);
    } catch (e) {
      console.error("summary generation failed", e);
    }

    // fetch university & major lists for recommendation/compare
    const [{ data: ulist }, { data: mlist }] = await Promise.all([
      supabase.from("universities").select("*").limit(500),
      supabase.from("majors").select("*").limit(500),
    ]);
    if (ulist) {
      setUniversities(ulist);
      setFilteredUnis(ulist);
    }
    if (mlist) {
      setMajorRecords(mlist as any);
    }

    // default major filter to top career name
    setSelectedMajorFilter(dashboard.topCareers[0]?.career.name || "");

    setAnalyzing(false);
    setLoading(false);
  };
  const handleExportPDF = () => {
    if (!data || !user) return;
    const plan = generate90DayPlan(data.topCareers[0], data.skillGaps);
    generateCareerPDF(data, plan, user.email || "");
  };

  if (loading || analyzing) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <Brain className="absolute inset-0 m-auto w-10 h-10 text-primary animate-pulse" />
          </div>
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            {analyzing ? "AI đang phân tích dữ liệu..." : "Đang tải dữ liệu..."}
          </h2>
          <p className="text-sm text-muted-foreground">
            {analyzing ? "Thuật toán Vector Matching đang xử lý hồ sơ của bạn" : "Vui lòng đợi"}
          </p>
          {analyzing && (
            <div className="mt-6 max-w-xs mx-auto space-y-2">
              {["Phân tích năng lực...", "So sánh ngành nghề...", "Tạo lộ trình..."].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.6 }}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Loader2 className="w-3 h-3 animate-spin text-primary" />
                  {step}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md mx-4">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 glow-primary">
            <Brain className="w-10 h-10 text-primary-foreground" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-3">Chưa có dữ liệu phân tích</h2>
          <p className="text-muted-foreground mb-6">
            Bạn cần làm bài trắc nghiệm năng lực trước để AI có thể phân tích và tạo dashboard.
          </p>
          <button onClick={() => navigate("/quiz")} className="px-8 py-3 rounded-xl gradient-primary text-primary-foreground font-heading font-semibold glow-primary hover:glow-primary-strong transition-shadow">
            Làm trắc nghiệm ngay
          </button>
        </motion.div>
      </div>
    );
  }

  const plan = generate90DayPlan(data.topCareers[0], data.skillGaps);

  return (
    <div className="min-h-screen pt-16">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-xs font-medium text-primary uppercase tracking-wider">AI Analysis Dashboard</span>
              </div>
              <h1 className="font-heading text-3xl font-bold text-foreground">Dashboard phân tích nghề nghiệp</h1>
              <p className="text-muted-foreground text-sm mt-1">Kết quả phân tích đa chiều bằng thuật toán Vector Matching</p>
            </div>
            <button onClick={handleExportPDF} className="flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-primary-foreground font-heading font-semibold glow-primary hover:glow-primary-strong transition-shadow">
              <FileDown className="w-4 h-4" />
              Tải báo cáo PDF
            </button>
          </div>
        </motion.div>

        {/* Overview cards: latest test, saved items, last chat */}
        {data && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="glass-card rounded-2xl p-4">
              <h4 className="font-semibold text-foreground mb-2">Bài kiểm tra gần nhất</h4>
              {latestTest ? (
                <div className="text-sm text-foreground">
                  Logic: {latestTest.logic_score}, Xã hội: {latestTest.social_score}, Sáng tạo: {latestTest.creative_score}
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">Chưa có</div>
              )}
            </div>
            <div className="glass-card rounded-2xl p-4">
              <h4 className="font-semibold text-foreground mb-2">Tài nguyên đã lưu</h4>
              <div className="text-2xl font-bold text-primary">{savedCount}</div>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <h4 className="font-semibold text-foreground mb-2">Chat AI cuối</h4>
              {lastChat ? (
                <p className="text-sm text-foreground line-clamp-2">{lastChat.response}</p>
              ) : (
                <div className="text-xs text-muted-foreground">Chưa có</div>
              )}
            </div>
          </motion.div>
        )}

        {/* Profile / progress section */}
        {data && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 mb-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative w-32 h-32 mb-4">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                  <motion.circle
                    cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - progressPct / 100) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <GraduationCap className="w-12 h-12 text-primary animate-pulse-glow" />
                </div>
              </div>
              <h2 className="font-heading text-xl font-semibold text-foreground">Tiến trình tự khám phá</h2>
              {/* show basic profile name/email */}
              {profileInfo?.name && (
                <p className="text-sm text-foreground mb-1">{profileInfo.name}</p>
              )}
              {user?.email && (
                <p className="text-xs text-muted-foreground mb-2">{user.email}</p>
              )}
              <button
                onClick={() => navigate("/profile")}
                className="mt-2 text-xs text-primary underline"
              >
                Chỉnh sửa hồ sơ
              </button>

              <div className="font-heading text-3xl font-bold gradient-primary-text mb-2">{progressPct}%</div>
              <div className="px-4 py-1 rounded-full bg-secondary/20 text-secondary text-xs">
                {personalityBadge}
              </div>
              {personalitySummary && (
                <p className="text-sm text-muted-foreground mt-3 max-w-prose">{personalitySummary}</p>
              )}

              {/* stats row */}
              <div className="mt-6 grid grid-cols-3 gap-4 w-full">
                <div className="flex flex-col items-center">
                  <ClipboardCheck className="w-6 h-6 text-primary" />
                  <span className="font-semibold text-foreground mt-1">{quizCount}</span>
                  <span className="text-xs text-muted-foreground">Bài trắc nghiệm</span>
                </div>
                <div className="flex flex-col items-center">
                  <MessageSquare className="w-6 h-6 text-primary" />
                  <span className="font-semibold text-foreground mt-1">{chatCount}</span>
                  <span className="text-xs text-muted-foreground">Phiên chat</span>
                </div>
                <div className="flex flex-col items-center">
                  <Save className="w-6 h-6 text-primary" />
                  <span className="font-semibold text-foreground mt-1">{savedCount}</span>
                  <span className="text-xs text-muted-foreground">Đã lưu</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Top Row: Readiness + Radar */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Career Readiness Score */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-semibold text-foreground">Career Readiness Score</h3>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-32 h-32 flex-shrink-0">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                  <motion.circle
                    cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - data.careerReadinessScore / 100) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-heading text-3xl font-bold gradient-primary-text">{data.careerReadinessScore}</span>
                  <span className="text-xs text-muted-foreground">/100</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground leading-relaxed">{data.readinessLabel}</p>
              </div>
            </div>
          </motion.div>

          {/* Radar Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-semibold text-foreground">Biểu đồ năng lực</h3>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={data.radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }} />
                <Radar name="Điểm" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Top 3 Career Recommendations */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" />
            <h2 className="font-heading text-xl font-semibold text-foreground">Top 3 ngành nghề phù hợp</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {data.topCareers.map((result, i) => {
              const isExpanded = expandedCareer === i;
              const TrendIcon = trendIcons[result.career.trend].icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className={`glass-card rounded-2xl p-5 cursor-pointer transition-all hover:glow-primary ${i === 0 ? "ring-1 ring-primary/30" : ""}`}
                  onClick={() => setExpandedCareer(isExpanded ? -1 : i)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`px-2 py-1 rounded-md text-xs font-medium border ${confidenceBg[result.confidence]}`}>
                      <span className={confidenceColors[result.confidence]}>{result.confidence}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {i === 0 && (
                        <div className="px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/30">
                          #1 Match
                        </div>
                      )}
                      <button onClick={() => toggleSaveCareer(result.career.name)} className="p-1 rounded hover:bg-muted/50">
                        <Bookmark className={`w-4 h-4 ${savedCareers.includes(result.career.name) ? "text-primary" : "text-muted-foreground"}`} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-heading font-bold text-foreground text-lg mb-1">{result.career.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4">{result.career.description}</p>

                  {/* Match Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Mức phù hợp</span>
                      <span className="font-bold text-primary">{result.matchPercentage}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.matchPercentage}%` }}
                        transition={{ duration: 1, delay: 0.5 + i * 0.2 }}
                        className="h-full rounded-full gradient-primary"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <TrendIcon className={`w-3 h-3 ${trendIcons[result.career.trend].color}`} />
                      {trendIcons[result.career.trend].label}
                    </div>
                    <span>{result.career.salaryRange}</span>
                  </div>

                  {/* Expanded Breakdown */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border mt-4 pt-4 space-y-2">
                          {result.explanation && (
                            <p className="text-sm text-muted-foreground mb-2">{result.explanation}</p>
                          )}
                          <h4 className="text-xs font-semibold text-foreground mb-2">Phân tích chi tiết</h4>
                          {result.breakdown.map((b, j) => (
                            <div key={j} className="flex items-center gap-2 text-xs">
                              <span className="w-20 text-muted-foreground">{b.skill}</span>
                              <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                <div className="h-full rounded-full gradient-primary" style={{ width: `${b.contribution}%` }} />
                              </div>
                              <span className="text-muted-foreground w-16 text-right">{b.studentScore} / {b.careerWeight}</span>
                            </div>
                          ))}
                          <div className="mt-3">
                            <h4 className="text-xs font-semibold text-foreground mb-1">Yêu cầu:</h4>
                            <div className="flex flex-wrap gap-1">
                              {result.career.requirements.map((r, j) => (
                                <span key={j} className="px-2 py-0.5 rounded-md text-xs bg-muted text-muted-foreground">{r}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex justify-center mt-2">
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Skill Gaps */}
        {data.skillGaps.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-semibold text-foreground">Gợi ý cải thiện kỹ năng</h3>
            </div>
            <div className="space-y-4">
              {data.skillGaps.map((gap, i) => (
                <div key={i} className="rounded-xl bg-muted/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm text-foreground">{gap.skill}</span>
                    <span className="text-xs text-muted-foreground">{gap.current} → {gap.recommended}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden mb-2">
                    <div className="h-full rounded-full bg-destructive/50" style={{ width: `${gap.current}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground">💡 {gap.improvement}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* University Recommendations / Filters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="glass-card rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Building className="w-5 h-5 text-primary" />
            <h3 className="font-heading font-semibold text-foreground">Gợi ý trường đại học</h3>
          </div>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <select
              value={selectedMajorFilter}
              onChange={(e) => setSelectedMajorFilter(e.target.value)}
              className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground w-full md:w-1/2"
            >
              <option value="">Chọn ngành</option>
              {Array.from(new Set(universities.flatMap((u) => u.majors || []))).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Địa điểm"
              className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground w-full md:w-1/2"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {filteredUnis.map((u) => (
              <div key={u.id} className="glass-card rounded-xl p-4 relative">
                <h4 className="font-medium text-foreground text-lg mb-1">{u.name}</h4>
                <p className="text-xs text-muted-foreground mb-1">{u.location}</p>
                <p className="text-xs text-muted-foreground mb-1">Ngành: {u.majors?.join(", ")}</p>
                <p className="text-xs text-muted-foreground">Điểm TB: {u.average_score}</p>
                <div className="absolute top-2 right-2 flex gap-1">
                  <button onClick={() => toggleSaveUniversity(u.id)} className="p-1 rounded hover:bg-muted/50">
                    <Bookmark className={`w-4 h-4 ${savedUniversities.includes(u.id) ? "text-primary" : "text-muted-foreground"}`} />
                  </button>
                  <input
                    type="checkbox"
                    checked={!!compareUnis.find((x) => x.id === u.id)}
                    onChange={() => handleUniCompareToggle(u)}
                    className="w-4 h-4 cursor-pointer"
                    title="So sánh"
                  />
                </div>
              </div>
            ))}
          </div>
          {compareUnis.length === 2 && (
            <div className="glass-card rounded-2xl p-6 mt-4">
              <h4 className="font-heading font-semibold text-foreground mb-3">So sánh trường</h4>
              <div className="grid md:grid-cols-2 gap-6">
                {compareUnis.map((u) => (
                  <div key={u.id} className="space-y-2">
                    <h5 className="font-medium text-primary">{u.name}</h5>
                    <p className="text-xs text-muted-foreground">Địa điểm: {u.location}</p>
                    <p className="text-xs text-muted-foreground">Ngành: {u.majors?.join(", ")}</p>
                    <p className="text-xs text-muted-foreground">Điểm TB: {u.average_score}</p>
                    <p className="text-xs text-muted-foreground">{u.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Major comparison */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <h4 className="font-heading font-semibold text-foreground mb-2">So sánh ngành học</h4>
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <select
                value={majorComparison[0]}
                onChange={(e) => setMajorComparison([e.target.value, majorComparison[1]])}
                className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground w-full md:w-1/2"
              >
                <option value="">Ngành 1</option>
                {majorRecords.map((m) => (
                  <option key={m.name} value={m.name}>{m.name}</option>
                ))}
              </select>
              <select
                value={majorComparison[1]}
                onChange={(e) => setMajorComparison([majorComparison[0], e.target.value])}
                className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground w-full md:w-1/2"
              >
                <option value="">Ngành 2</option>
                {majorRecords.map((m) => (
                  <option key={m.name} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>
            {majorComparison[0] && majorComparison[1] && (
              <div className="glass-card rounded-2xl p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {majorComparison.map((name) => {
                    const rec = majorRecords.find((m) => m.name === name);
                    if (!rec) return null;
                    return (
                      <div key={name} className="space-y-2">
                        <h5 className="font-medium text-primary">{rec.name}</h5>
                        <p className="text-xs text-muted-foreground">Yêu cầu môn: {rec.required_subjects?.join(", ")}</p>
                        <p className="text-xs text-muted-foreground">Tính cách phù hợp: {rec.suitable_personality}</p>
                        <p className="text-xs text-muted-foreground">Triển vọng: {rec.future_trend}</p>
                        <p className="text-xs text-muted-foreground">Mức lương: {rec.average_salary}</p>
                        <p className="text-xs text-muted-foreground">Rủi ro tự động hóa: {rec.automation_risk}</p>
                        <p className="text-xs text-muted-foreground">Mức cạnh tranh: {rec.competitiveness_level}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* 90-Day Roadmap Toggle */}
        {/* 90-Day Roadmap Toggle */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <button
            onClick={() => setShowRoadmap(!showRoadmap)}
            className="w-full glass-card rounded-2xl p-6 flex items-center justify-between hover:glow-primary transition-shadow mb-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <ArrowRight className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="text-left">
                <h3 className="font-heading font-semibold text-foreground">Kế hoạch hành động 90 ngày</h3>
                <p className="text-xs text-muted-foreground">Lộ trình cá nhân hóa cho ngành {data.topCareers[0].career.name}</p>
              </div>
            </div>
            {showRoadmap ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
          </button>

          <AnimatePresence>
            {showRoadmap && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden space-y-4 mb-6"
              >
                {[plan.phase1, plan.phase2, plan.phase3].map((phase, i) => (
                  <div key={i} className="glass-card rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-primary-foreground ${
                        i === 0 ? "bg-green-500" : i === 1 ? "bg-blue-500" : "bg-purple-500"
                      }`}>
                        {i + 1}
                      </div>
                      <h4 className="font-heading font-semibold text-foreground">{phase.title}</h4>
                    </div>
                    <ul className="space-y-2">
                      {phase.tasks.map((task, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <div className="w-1.5 h-1.5 rounded-full gradient-primary mt-1.5 flex-shrink-0" />
                          {task}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
