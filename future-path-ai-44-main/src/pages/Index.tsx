import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, MessageSquare, ClipboardCheck, BarChart3, Sparkles, Zap, Target, GraduationCap, TrendingUp, Shield, LayoutDashboard, FileDown, Award, Cpu } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import heroImage from "@/assets/hero-image.jpg";

const features = [
  { icon: Brain, title: "Thuật toán Vector Matching", desc: "Weighted Vector Matching phân tích 5 chiều năng lực với trọng số tối ưu." },
  { icon: LayoutDashboard, title: "Dashboard thông minh", desc: "Career Readiness Score, biểu đồ radar, top 3 ngành phù hợp nhất." },
  { icon: MessageSquare, title: "AI Chatbot chuyên sâu", desc: "Tư vấn nghề nghiệp cá nhân hóa, phân tích lương, rủi ro, roadmap." },
  { icon: ClipboardCheck, title: "Trắc nghiệm năng lực", desc: "15 câu hỏi đánh giá Logic, Xã hội, Sáng tạo với scoring algorithm." },
  { icon: BarChart3, title: "Phân tích học lực 3 năm", desc: "Radar chart, gợi ý khối thi, nhận diện môn mạnh/yếu tự động." },
  { icon: FileDown, title: "Báo cáo PDF chuyên nghiệp", desc: "Xuất báo cáo phân tích đầy đủ với lộ trình 90 ngày cá nhân hóa." },
];

const stats = [
  { value: "12+", label: "Ngành nghề phân tích" },
  { value: "5D", label: "Vector đa chiều" },
  { value: "90", label: "Ngày lộ trình" },
  { value: "AI", label: "Phân tích real-time" },
];

const demoFlow = [
  { step: "01", title: "Đăng ký tài khoản", desc: "Tạo tài khoản miễn phí trong 30 giây" },
  { step: "02", title: "Làm bài test (2-3 phút)", desc: "15 câu hỏi đánh giá năng lực đa chiều" },
  { step: "03", title: "AI phân tích & Dashboard", desc: "Vector Matching tạo hồ sơ năng lực" },
  { step: "04", title: "Kế hoạch 90 ngày", desc: "Lộ trình hành động cá nhân hóa" },
  { step: "05", title: "Xuất báo cáo PDF", desc: "Tải báo cáo chuyên nghiệp về máy" },
];

const Index = () => {
  const { user, profile } = useAuth();

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="FuturePath AI Hero" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
          <div className="absolute inset-0 gradient-mesh-bg" />
          {/* network lines overlay */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-20"
            viewBox="0 0 800 600"
            xmlns="http://www.w3.org/2000/svg"
          >
            <line x1="100" y1="100" x2="300" y2="200" stroke="hsl(250 95% 68% / 0.4)" strokeWidth="2" />
            <circle cx="100" cy="100" r="5" fill="hsl(250 95% 68% / 0.8)" />
            <circle cx="300" cy="200" r="5" fill="hsl(200 90% 55% / 0.8)" />
            <line x1="300" y1="200" x2="500" y2="120" stroke="hsl(200 90% 55% / 0.4)" strokeWidth="2" />
            <circle cx="500" cy="120" r="5" fill="hsl(250 95% 68% / 0.8)" />
            <line x1="500" y1="120" x2="650" y2="300" stroke="hsl(250 95% 68% / 0.3)" strokeWidth="2" />
            <circle cx="650" cy="300" r="5" fill="hsl(200 90% 55% / 0.8)" />
          </svg>
        </div>

        <div className="relative container mx-auto px-4 py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="grid md:grid-cols-2 items-center gap-12"
          >
            {/* text block */}
            <div className="text-center md:text-left">
              {user && profile?.name && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">
                  <span className="text-sm text-muted-foreground">Xin chào, </span>
                  <span className="text-sm font-semibold text-primary">{profile.name}</span>
                  <span className="text-sm text-muted-foreground"> 👋</span>
                </motion.div>
              )}

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm text-muted-foreground">
                  Hệ thống phân tích nghề nghiệp đa chiều bằng AI
                </span>
              </div>

              <h1 className="font-heading text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Phân tích <span className="gradient-primary-text">năng lực</span> của bạn
                <br />bằng{' '}
                <span className="gradient-primary-text">trí tuệ nhân tạo</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl">
                FuturePath AI sử dụng thuật toán Weighted Vector Matching phân tích 5 chiều
                năng lực, so sánh với 12+ ngành nghề để tạo lộ trình cá nhân hóa.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Link
                  to={user ? '/quiz' : '/register'}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-heading font-semibold gradient-primary text-primary-foreground glow-primary hover:glow-primary-strong transition-shadow transition-transform hover:scale-[1.03]"
                >
                  <Zap className="w-5 h-5" />
                  {user ? 'Bắt đầu phân tích' : 'Đăng ký & Phân tích miễn phí'}
                </Link>
                {user && (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-heading font-semibold glass-card text-foreground hover:bg-muted transition-colors transition-transform hover:scale-[1.03]"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    Xem Dashboard
                  </Link>
                )}
              </div>
            </div>

            {/* illustration */}
            <div className="flex justify-center md:justify-end">
              <Brain className="w-40 h-40 text-primary animate-pulse-glow" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                <div className="font-heading text-3xl font-bold gradient-primary-text">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-card rounded-2xl p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Target className="w-6 h-6 text-destructive" /> Vấn đề
                </h2>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><span className="text-destructive">•</span> 60% sinh viên không hài lòng với ngành đã chọn</li>
                  <li className="flex items-start gap-2"><span className="text-destructive">•</span> Học sinh chọn ngành theo cảm tính, thiếu dữ liệu</li>
                  <li className="flex items-start gap-2"><span className="text-destructive">•</span> Tư vấn hướng nghiệp truyền thống thiếu cá nhân hóa</li>
                  <li className="flex items-start gap-2"><span className="text-destructive">•</span> Vùng sâu vùng xa thiếu tiếp cận tư vấn chất lượng</li>
                </ul>
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Cpu className="w-6 h-6 text-primary" /> Giải pháp
                </h2>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><span className="text-primary">•</span> Thuật toán Vector Matching phân tích 5 chiều năng lực</li>
                  <li className="flex items-start gap-2"><span className="text-primary">•</span> AI cá nhân hóa dựa trên dữ liệu ngành nghề thực tế</li>
                  <li className="flex items-start gap-2"><span className="text-primary">•</span> Lộ trình 90 ngày + báo cáo PDF chuyên nghiệp</li>
                  <li className="flex items-start gap-2"><span className="text-primary">•</span> Miễn phí, truy cập 24/7 từ mọi nơi</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Demo Flow */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Quy trình <span className="gradient-primary-text">5 bước</span>
            </h2>
            <p className="text-muted-foreground">Từ đăng ký đến nhận báo cáo chỉ trong vài phút</p>
          </motion.div>
          <div className="grid md:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {demoFlow.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-5 text-center relative">
                <div className="font-heading text-3xl font-bold gradient-primary-text mb-2">{item.step}</div>
                <h3 className="font-heading font-semibold text-sm text-foreground mb-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Tính năng <span className="gradient-primary-text">nổi bật</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Hệ thống phân tích đa chiều kết hợp AI mang đến trải nghiệm tư vấn nghề nghiệp chưa từng có.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 hover:glow-primary transition-shadow group">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:glow-primary-strong transition-shadow">
                  <f.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2 text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Future Vision */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-card rounded-2xl p-8 md:p-12">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" /> Tầm nhìn phát triển
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { title: "Mô hình Freemium", desc: "Miễn phí cơ bản, nâng cấp premium với phân tích chuyên sâu hơn" },
                { title: "Hợp tác trường THPT", desc: "Tích hợp vào chương trình hướng nghiệp của các trường" },
                { title: "Trung tâm hướng nghiệp", desc: "Cung cấp công cụ cho các tổ chức tư vấn chuyên nghiệp" },
                { title: "Nền tảng quốc gia", desc: "Mở rộng thành hệ thống định hướng nghề cho toàn quốc" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full gradient-primary mt-2 flex-shrink-0" />
                  <div>
                    <h3 className="font-heading font-semibold text-sm text-foreground">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Đội ngũ <span className="gradient-primary-text">sáng lập</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Những bộ óc đằng sau FuturePath AI – kết hợp kinh nghiệm công nghệ và hướng
              nghiệp.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { name: 'Nguyễn Văn A', role: 'Founder & CEO' },
              { name: 'Trần Thị B', role: 'Lead Developer' },
              { name: 'Lê Văn C', role: 'Data Scientist' },
              { name: 'Phạm Thị D', role: 'Product Designer' },
            ].map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <div className="flex justify-center mb-4">
                  <Avatar className="h-20 w-20">
                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground">
                  {member.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="glass-card rounded-3xl p-10 md:p-16 text-center glow-primary">
            <Award className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Sẵn sàng khám phá <span className="gradient-primary-text">tương lai</span>?
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto mb-8">
              Hệ thống phân tích AI đa chiều giúp bạn tìm ra ngành nghề phù hợp nhất. Bắt đầu miễn phí ngay!
            </p>
            <Link to={user ? "/quiz" : "/register"}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-heading font-semibold gradient-primary text-primary-foreground glow-primary hover:glow-primary-strong transition-shadow">
              <Zap className="w-5 h-5" />
              {user ? "Phân tích năng lực ngay" : "Đăng ký miễn phí"}
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
