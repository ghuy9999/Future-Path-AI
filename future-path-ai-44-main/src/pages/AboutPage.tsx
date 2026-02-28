import { motion } from "framer-motion";
import { Brain, Target, Lightbulb, Globe, TrendingUp, Shield, Cpu, Database, Zap, Users, BarChart3, Award, GitBranch } from "lucide-react";

const sections = [
  { icon: Target, title: "Tính cấp thiết", content: "Mỗi năm có hơn 1 triệu học sinh tốt nghiệp THPT tại Việt Nam phải đối mặt với quyết định quan trọng nhất — chọn ngành, chọn trường. Hơn 60% sinh viên không hài lòng với ngành đã chọn (Bộ GD&ĐT). FuturePath AI giải quyết vấn đề này bằng phân tích đa chiều và AI cá nhân hóa." },
  { icon: Lightbulb, title: "Điểm khác biệt", content: "Khác hoàn toàn với chatbot tư vấn thông thường, FuturePath AI là một HỆ THỐNG PHÂN TÍCH THÔNG MINH — sử dụng thuật toán Weighted Vector Matching để đo lường mức độ phù hợp giữa năng lực học sinh và yêu cầu ngành nghề, kết hợp dữ liệu thị trường lao động thực tế." },
  { icon: Brain, title: "Mô hình phân tích đa chiều", content: "Hệ thống phân tích 5 chiều năng lực: (1) Toán học (2) Tư duy Logic (3) Sáng tạo (4) Giao tiếp (5) Công nghệ. Mỗi ngành nghề được biểu diễn dưới dạng vector kỹ năng, và thuật toán tính toán tỷ lệ phù hợp bằng weighted cosine similarity + gap penalty." },
  { icon: GitBranch, title: "Thuật toán Vector Matching", content: "Mỗi ngành nghề là một vector 5 chiều với trọng số. Điểm của học sinh được chuẩn hóa sang thang 0-100 và so sánh bằng thuật toán kết hợp 60% cosine similarity + 40% gap penalty. Kết quả trả về Top 3 ngành phù hợp nhất với breakdown chi tiết từng kỹ năng và confidence level." },
  { icon: Cpu, title: "Công nghệ sử dụng", content: "Frontend: React + TypeScript + Tailwind CSS + Framer Motion. Backend: Lovable Cloud với PostgreSQL, Edge Functions. AI: Gemini 3 Flash cho chatbot chuyên sâu. Thuật toán: Weighted Vector Matching tự phát triển. PDF: jsPDF + autoTable cho báo cáo chuyên nghiệp." },
  { icon: Globe, title: "Tác động xã hội", content: "FuturePath AI hướng đến giảm tỷ lệ chọn sai ngành xuống dưới 20%, giúp học sinh từ mọi vùng miền — đặc biệt vùng sâu vùng xa — tiếp cận tư vấn nghề chất lượng cao, hoàn toàn miễn phí, 24/7." },
  { icon: TrendingUp, title: "Tầm nhìn 5 năm", content: "2025: Ra mắt MVP. 2026: Tích hợp dữ liệu thị trường lao động real-time. 2027: Hợp tác trường THPT. 2028: Hợp tác Bộ GD&ĐT triển khai toàn quốc. 2029: Trở thành nền tảng định hướng nghề nghiệp #1 Đông Nam Á." },
];

const techStack = [
  { icon: Zap, name: "React + TypeScript", desc: "Frontend hiệu năng cao" },
  { icon: Database, name: "PostgreSQL", desc: "CSDL mạnh mẽ" },
  { icon: Brain, name: "Gemini AI", desc: "AI tiên tiến" },
  { icon: BarChart3, name: "Vector Matching", desc: "Thuật toán tự phát triển" },
  { icon: Shield, name: "RLS Security", desc: "Bảo mật cấp hàng" },
  { icon: Users, name: "Authentication", desc: "Xác thực người dùng" },
];

const criteria = [
  { label: "Tính sáng tạo", desc: "Thuật toán Vector Matching tự phát triển" },
  { label: "Ứng dụng thực tế", desc: "Giải quyết bài toán hướng nghiệp VN" },
  { label: "Công nghệ rõ ràng", desc: "Kiến trúc microservices hiện đại" },
  { label: "Cá nhân hóa", desc: "Dashboard + lộ trình 90 ngày riêng" },
  { label: "Tư duy AI", desc: "Kết hợp NLP + vector analysis" },
  { label: "UI chuyên nghiệp", desc: "Thiết kế startup-level" },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen pt-16">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-4">
              <Award className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">Competition-Ready AI System</span>
            </div>
            <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
              Giới thiệu <span className="gradient-primary-text">FuturePath AI</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Hệ thống phân tích nghề nghiệp đa chiều bằng AI — không phải chatbot thông thường, mà là nền tảng phân tích dữ liệu thông minh.
            </p>
          </div>

          <div className="space-y-6 mb-16">
            {sections.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
                className="glass-card rounded-2xl p-6 md:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                    <s.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-semibold text-foreground mb-2">{s.title}</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.content}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mb-16">
            <h2 className="font-heading text-2xl font-bold text-center mb-8 text-foreground">Công nghệ nền tảng</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {techStack.map((t, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                  className="glass-card rounded-xl p-4 text-center hover:glow-primary transition-shadow">
                  <t.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="font-heading font-semibold text-sm text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-8 glow-primary">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6 text-center">Tiêu chí chấm thi quốc gia</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {criteria.map((c, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30">
                  <div className="w-2 h-2 rounded-full gradient-primary mt-2 flex-shrink-0" />
                  <div>
                    <span className="font-heading font-semibold text-sm text-foreground">{c.label}</span>
                    <p className="text-xs text-muted-foreground mt-0.5">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AboutPage;
