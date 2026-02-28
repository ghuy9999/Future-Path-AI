/**
 * FuturePath AI – Weighted Vector Matching Algorithm
 * Hệ thống phân tích đa chiều với thuật toán matching vector có trọng số
 */

// ===== CAREER VECTOR DEFINITIONS =====
export interface CareerVector {
  name: string;
  vector: SkillVector;
  salaryRange: string;
  trend: "rising" | "stable" | "declining";
  automationRisk: "low" | "medium" | "high";
  description: string;
  requirements: string[];
}

export interface SkillVector {
  math: number;       // 0-100
  logic: number;      // 0-100
  creativity: number; // 0-100
  communication: number; // 0-100
  technology: number; // 0-100
}

export interface AnalysisResult {
  career: CareerVector;
  matchPercentage: number;
  confidence: "High" | "Medium" | "Low";
  breakdown: { skill: string; studentScore: number; careerWeight: number; contribution: number }[];
  explanation?: string;
}

export interface DashboardData {
  studentVector: SkillVector;
  careerReadinessScore: number;
  readinessLabel: string;
  topCareers: AnalysisResult[];
  skillGaps: { skill: string; current: number; recommended: number; improvement: string }[];
  radarData: { subject: string; score: number }[];
}

// Career database with skill vectors (weights 0-100)
const CAREER_DATABASE: CareerVector[] = [
  {
    name: "Kỹ sư phần mềm",
    vector: { math: 80, logic: 90, creativity: 60, communication: 40, technology: 95 },
    salaryRange: "15-80 triệu/tháng",
    trend: "rising",
    automationRisk: "low",
    description: "Thiết kế, phát triển và bảo trì phần mềm, ứng dụng web/mobile",
    requirements: ["Toán rời rạc", "Cấu trúc dữ liệu", "Thuật toán", "Lập trình"],
  },
  {
    name: "Trí tuệ nhân tạo (AI/ML)",
    vector: { math: 95, logic: 95, creativity: 70, communication: 35, technology: 90 },
    salaryRange: "20-100 triệu/tháng",
    trend: "rising",
    automationRisk: "low",
    description: "Nghiên cứu và phát triển các mô hình AI, machine learning",
    requirements: ["Toán cao cấp", "Xác suất thống kê", "Python", "Deep Learning"],
  },
  {
    name: "Khoa học dữ liệu",
    vector: { math: 90, logic: 85, creativity: 55, communication: 50, technology: 85 },
    salaryRange: "18-70 triệu/tháng",
    trend: "rising",
    automationRisk: "low",
    description: "Phân tích dữ liệu lớn để rút ra insight kinh doanh",
    requirements: ["Thống kê", "SQL", "Python/R", "Data Visualization"],
  },
  {
    name: "Bác sĩ Y khoa",
    vector: { math: 75, logic: 80, creativity: 40, communication: 70, technology: 30 },
    salaryRange: "15-80 triệu/tháng",
    trend: "stable",
    automationRisk: "low",
    description: "Chẩn đoán, điều trị bệnh và chăm sóc sức khỏe cộng đồng",
    requirements: ["Sinh học", "Hóa học", "6 năm ĐH + nội trú", "Chứng chỉ hành nghề"],
  },
  {
    name: "Luật sư",
    vector: { math: 40, logic: 85, creativity: 50, communication: 90, technology: 25 },
    salaryRange: "12-150 triệu/tháng",
    trend: "stable",
    automationRisk: "medium",
    description: "Tư vấn pháp lý, đại diện tranh tụng và soạn thảo văn bản pháp luật",
    requirements: ["Cử nhân Luật", "Đào tạo nghề luật sư", "Chứng chỉ hành nghề"],
  },
  {
    name: "Marketing Manager",
    vector: { math: 50, logic: 60, creativity: 85, communication: 90, technology: 65 },
    salaryRange: "15-60 triệu/tháng",
    trend: "rising",
    automationRisk: "medium",
    description: "Xây dựng chiến lược marketing, quản lý thương hiệu và chiến dịch",
    requirements: ["Marketing", "Data Analytics", "Content Strategy", "Leadership"],
  },
  {
    name: "Thiết kế UX/UI",
    vector: { math: 40, logic: 65, creativity: 95, communication: 60, technology: 70 },
    salaryRange: "12-50 triệu/tháng",
    trend: "rising",
    automationRisk: "medium",
    description: "Thiết kế giao diện và trải nghiệm người dùng cho sản phẩm số",
    requirements: ["Figma/Sketch", "Design Thinking", "User Research", "Prototyping"],
  },
  {
    name: "Nhà tâm lý học",
    vector: { math: 35, logic: 70, creativity: 60, communication: 95, technology: 20 },
    salaryRange: "10-40 triệu/tháng",
    trend: "rising",
    automationRisk: "low",
    description: "Tư vấn, trị liệu tâm lý và nghiên cứu hành vi con người",
    requirements: ["Cử nhân Tâm lý", "Thạc sĩ chuyên sâu", "Chứng chỉ trị liệu"],
  },
  {
    name: "Tài chính – Ngân hàng",
    vector: { math: 90, logic: 80, creativity: 30, communication: 65, technology: 55 },
    salaryRange: "12-80 triệu/tháng",
    trend: "stable",
    automationRisk: "medium",
    description: "Phân tích tài chính, quản lý đầu tư và rủi ro",
    requirements: ["Tài chính", "Kế toán", "CFA/ACCA", "Excel nâng cao"],
  },
  {
    name: "Kiến trúc sư",
    vector: { math: 70, logic: 65, creativity: 95, communication: 55, technology: 60 },
    salaryRange: "12-50 triệu/tháng",
    trend: "stable",
    automationRisk: "low",
    description: "Thiết kế công trình, quy hoạch không gian sống và làm việc",
    requirements: ["Vẽ kỹ thuật", "AutoCAD/Revit", "5 năm đại học", "Mỹ thuật"],
  },
  {
    name: "Giáo viên / Giảng viên",
    vector: { math: 55, logic: 60, creativity: 65, communication: 95, technology: 40 },
    salaryRange: "8-30 triệu/tháng",
    trend: "stable",
    automationRisk: "low",
    description: "Giảng dạy, nghiên cứu và phát triển chương trình giáo dục",
    requirements: ["Cử nhân Sư phạm", "Kỹ năng giảng dạy", "Nghiên cứu giáo dục"],
  },
  {
    name: "Quản trị kinh doanh",
    vector: { math: 60, logic: 70, creativity: 60, communication: 85, technology: 50 },
    salaryRange: "12-100 triệu/tháng",
    trend: "stable",
    automationRisk: "medium",
    description: "Quản lý doanh nghiệp, phát triển chiến lược kinh doanh",
    requirements: ["MBA", "Leadership", "Finance basics", "Strategic thinking"],
  },
];

// Skill weights for matching (importance of each dimension)
const SKILL_WEIGHTS: Record<keyof SkillVector, number> = {
  math: 0.20,
  logic: 0.25,
  creativity: 0.20,
  communication: 0.20,
  technology: 0.15,
};

const SKILL_LABELS: Record<keyof SkillVector, string> = {
  math: "Toán học",
  logic: "Tư duy Logic",
  creativity: "Sáng tạo",
  communication: "Giao tiếp",
  technology: "Công nghệ",
};

/**
 * Normalize a raw score (1-5 scale from quiz) to 0-100 scale
 */
export function normalizeScore(raw: number, max: number): number {
  return Math.round(Math.min(100, Math.max(0, (raw / max) * 100)));
}

/**
 * Calculate weighted cosine similarity between student and career vectors
 */
function weightedMatch(student: SkillVector, career: SkillVector): number {
  const skills = Object.keys(SKILL_WEIGHTS) as (keyof SkillVector)[];
  
  let weightedDotProduct = 0;
  let weightedStudentMag = 0;
  let weightedCareerMag = 0;
  
  for (const skill of skills) {
    const w = SKILL_WEIGHTS[skill];
    const s = student[skill] * w;
    const c = career[skill] * w;
    weightedDotProduct += s * c;
    weightedStudentMag += s * s;
    weightedCareerMag += c * c;
  }
  
  const magnitude = Math.sqrt(weightedStudentMag) * Math.sqrt(weightedCareerMag);
  if (magnitude === 0) return 0;
  
  const cosineSimilarity = weightedDotProduct / magnitude;
  
  // Also factor in absolute distance (penalize large gaps)
  let totalGapPenalty = 0;
  for (const skill of skills) {
    const gap = Math.abs(student[skill] - career[skill]);
    totalGapPenalty += (gap / 100) * SKILL_WEIGHTS[skill];
  }
  
  // Blend cosine similarity (60%) with gap penalty (40%)
  const matchScore = (cosineSimilarity * 0.6 + (1 - totalGapPenalty) * 0.4) * 100;
  return Math.round(Math.min(100, Math.max(0, matchScore)));
}

function getConfidence(pct: number): "High" | "Medium" | "Low" {
  if (pct > 80) return "High";
  if (pct >= 60) return "Medium";
  return "Low";
}

/**
 * Build student skill vector from quiz scores
 */
export function buildStudentVector(
  logicScore: number,
  socialScore: number,
  creativeScore: number,
  academicScores?: Record<string, number>
): SkillVector {
  // Base from quiz (each group max 25 → normalize to 100)
  const logicNorm = normalizeScore(logicScore, 25);
  const socialNorm = normalizeScore(socialScore, 25);
  const creativeNorm = normalizeScore(creativeScore, 25);
  
  // Derive math and technology from logic + academic scores
  let mathScore = logicNorm * 0.7 + creativeNorm * 0.1 + socialNorm * 0.2;
  let techScore = logicNorm * 0.6 + creativeNorm * 0.3 + socialNorm * 0.1;
  
  if (academicScores) {
    const mathAcademic = academicScores["Toán"] || 0;
    const tinAcademic = academicScores["Tin"] || 0;
    if (mathAcademic > 0) mathScore = mathScore * 0.5 + normalizeScore(mathAcademic, 10) * 0.5;
    if (tinAcademic > 0) techScore = techScore * 0.5 + normalizeScore(tinAcademic, 10) * 0.5;
  }
  
  return {
    math: Math.round(mathScore),
    logic: logicNorm,
    creativity: creativeNorm,
    communication: socialNorm,
    technology: Math.round(techScore),
  };
}

/**
 * Main analysis function – returns top 3 career matches with explainable breakdown
 */
export function analyzeCareerMatch(studentVector: SkillVector): AnalysisResult[] {
  const skills = Object.keys(SKILL_WEIGHTS) as (keyof SkillVector)[];
  
  const results: AnalysisResult[] = CAREER_DATABASE.map((career) => {
    const matchPercentage = weightedMatch(studentVector, career.vector);
    
    const breakdown = skills.map((skill) => ({
      skill: SKILL_LABELS[skill],
      studentScore: studentVector[skill],
      careerWeight: career.vector[skill],
      contribution: Math.round(
        (1 - Math.abs(studentVector[skill] - career.vector[skill]) / 100) * SKILL_WEIGHTS[skill] * 100
      ),
    }));
    
    return {
      career,
      matchPercentage,
      confidence: getConfidence(matchPercentage),
      breakdown,
      explanation: generateCareerExplanation(studentVector, career),
    };
  });
  
  results.sort((a, b) => b.matchPercentage - a.matchPercentage);
  return results.slice(0, 3);
}

/**
 * Calculate Career Readiness Score (0-100)
 */
export function calculateReadinessScore(vector: SkillVector): { score: number; label: string } {
  const skills = Object.keys(SKILL_WEIGHTS) as (keyof SkillVector)[];
  let total = 0;
  for (const skill of skills) {
    total += vector[skill] * SKILL_WEIGHTS[skill];
  }
  const score = Math.round(total);
  
  let label: string;
  if (score >= 80) label = "Xuất sắc – Bạn có nền tảng rất vững chắc để theo đuổi nghề nghiệp mong muốn.";
  else if (score >= 65) label = "Tốt – Bạn có tiềm năng lớn, cần phát triển thêm một số kỹ năng.";
  else if (score >= 50) label = "Khá – Bạn cần tập trung cải thiện các kỹ năng yếu để tăng khả năng cạnh tranh.";
  else label = "Cần cải thiện – Hãy bắt đầu từ những kỹ năng nền tảng trước.";
  
  return { score, label };
}

/**
 * Identify skill gaps and improvement suggestions
 */
export function identifySkillGaps(
  vector: SkillVector,
  topCareer: CareerVector
): { skill: string; current: number; recommended: number; improvement: string }[] {
  const skills = Object.keys(SKILL_WEIGHTS) as (keyof SkillVector)[];
  const gaps = skills
    .map((skill) => ({
      skill: SKILL_LABELS[skill],
      current: vector[skill],
      recommended: topCareer.vector[skill],
      gap: topCareer.vector[skill] - vector[skill],
    }))
    .filter((g) => g.gap > 10)
    .sort((a, b) => b.gap - a.gap);
  
  const improvementMap: Record<string, string> = {
    "Toán học": "Luyện giải bài tập nâng cao, tham gia các khóa toán online trên Coursera/Khan Academy",
    "Tư duy Logic": "Giải puzzles, học lập trình cơ bản, tham gia câu lạc bộ STEM",
    "Sáng tạo": "Tham gia workshop thiết kế, viết blog cá nhân, học kỹ năng storytelling",
    "Giao tiếp": "Tham gia CLB hùng biện, thuyết trình, hoạt động tình nguyện",
    "Công nghệ": "Học lập trình Python/JavaScript, tham gia hackathon, làm project cá nhân",
  };
  
  return gaps.map((g) => ({
    skill: g.skill,
    current: g.current,
    recommended: g.recommended,
    improvement: improvementMap[g.skill] || "Tìm mentor và luyện tập thường xuyên",
  }));
}

/**
 * Generate complete dashboard data
 */
export function generateDashboard(
  logicScore: number,
  socialScore: number,
  creativeScore: number,
  academicScores?: Record<string, number>
): DashboardData {
  const studentVector = buildStudentVector(logicScore, socialScore, creativeScore, academicScores);
  const topCareers = analyzeCareerMatch(studentVector);
  const { score: careerReadinessScore, label: readinessLabel } = calculateReadinessScore(studentVector);
  const skillGaps = topCareers.length > 0 ? identifySkillGaps(studentVector, topCareers[0].career) : [];
  
  const radarData = (Object.keys(SKILL_LABELS) as (keyof SkillVector)[]).map((key) => ({
    subject: SKILL_LABELS[key],
    score: studentVector[key],
  }));
  
  return {
    studentVector,
    careerReadinessScore,
    readinessLabel,
    topCareers,
    skillGaps,
    radarData,
  };
}

/**
 * Generate a short explanation for why a career suits the student.
 */
export function generateCareerExplanation(student: SkillVector, career: CareerVector): string {
  const strong: string[] = [];
  (Object.keys(SKILL_WEIGHTS) as (keyof SkillVector)[]).forEach((skill) => {
    if (student[skill] >= career.vector[skill] || student[skill] >= 80) {
      strong.push(SKILL_LABELS[skill]);
    }
  });
  const trendDesc = career.trend === "rising" ? "đang tăng trưởng" : career.trend === "stable" ? "ổn định" : "có xu hướng giảm";
  return `Ngành **${career.name}** ${trendDesc} với mức lương ${career.salaryRange}. Bạn có điểm mạnh ở ${strong.join(", ")}, phù hợp với yêu cầu công việc và giúp bạn tiến nhanh từ vị trí nhân viên đến chuyên gia.`;
}

/**
 * Determine a simple personality badge based on dominant skills.
 */
export function computePersonalityBadge(vector: SkillVector): string {
  const sorted = Object.entries(vector).sort((a, b) => b[1] - a[1]);
  const top = sorted[0][0] as keyof SkillVector;
  switch (top) {
    case "logic":
      return "Analytical Thinker";
    case "creativity":
      return "Creative Explorer";
    case "communication":
      return "Social Connector";
    case "technology":
      return "Tech Enthusiast";
    case "math":
      return "Mathematical Mind";
    default:
      return "Balanced Learner";
  }
}

/**
 * Call the Supabase /functions/summary endpoint to obtain a personality summary.
 */
export async function fetchPersonalitySummary(dashboard: DashboardData): Promise<string> {
  const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/summary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ dashboardData: dashboard }),
  });
  const json = await resp.json();
  return json.summary || "";
}

/**
 * Generate 90-day personalized plan
 */
export function generate90DayPlan(topCareer: AnalysisResult, skillGaps: DashboardData["skillGaps"]) {
  const careerName = topCareer.career.name;
  
  return {
    phase1: {
      title: "Giai đoạn 1: Khám phá & Nền tảng (0–30 ngày)",
      tasks: [
        `Tìm hiểu chi tiết ngành ${careerName}: đọc bài viết, xem video`,
        ...(skillGaps.length > 0 ? [`Bắt đầu cải thiện ${skillGaps[0].skill}: ${skillGaps[0].improvement}`] : []),
        "Kết nối với 2-3 người đang làm trong ngành để hiểu thực tế",
        "Lập danh sách 5 trường ĐH phù hợp và điểm chuẩn",
        "Tham gia 1 khóa học online miễn phí liên quan",
      ],
    },
    phase2: {
      title: "Giai đoạn 2: Phát triển kỹ năng (30–60 ngày)",
      tasks: [
        `Hoàn thành 1 mini project liên quan đến ${careerName}`,
        ...(skillGaps.length > 1 ? [`Cải thiện ${skillGaps[1].skill}: ${skillGaps[1].improvement}`] : []),
        "Tham gia 1 cuộc thi/hackathon học thuật",
        "Viết 1 bài blog chia sẻ kiến thức đã học",
        "Luyện tập kỹ năng phỏng vấn và thuyết trình",
      ],
    },
    phase3: {
      title: "Giai đoạn 3: Xây dựng hồ sơ (60–90 ngày)",
      tasks: [
        "Hoàn thiện portfolio/CV cá nhân",
        "Tổng hợp chứng chỉ và thành tích",
        `Xác định rõ chiến lược thi vào ngành ${careerName}`,
        "Lập kế hoạch học tập cho 3 năm tới",
        "Chuẩn bị hồ sơ xét tuyển đại học",
      ],
    },
  };
}

export { SKILL_LABELS, CAREER_DATABASE };
