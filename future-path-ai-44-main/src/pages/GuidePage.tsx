import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MessageSquare, ClipboardCheck, BarChart3, UserPlus, LogIn, Zap, ArrowRight, LayoutDashboard, FileDown } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Bước 1: Tạo tài khoản", desc: "Đăng ký miễn phí với email. Xác nhận email để kích hoạt.", link: "/register", linkText: "Đăng ký ngay" },
  { icon: ClipboardCheck, title: "Bước 2: Làm trắc nghiệm năng lực (2-3 phút)", desc: "15 câu hỏi đánh giá 3 nhóm: Logic, Xã hội, Sáng tạo. Kết quả được AI phân tích tự động.", link: "/quiz", linkText: "Làm trắc nghiệm" },
  { icon: LayoutDashboard, title: "Bước 3: Xem Dashboard AI", desc: "Career Readiness Score, biểu đồ radar năng lực, Top 3 ngành phù hợp với explainable AI breakdown.", link: "/dashboard", linkText: "Xem Dashboard" },
  { icon: BarChart3, title: "Bước 4: Nhập điểm học lực (tùy chọn)", desc: "Nhập điểm 3 năm THPT để AI kết hợp phân tích sâu hơn, gợi ý khối thi tối ưu.", link: "/analysis", linkText: "Phân tích điểm" },
  { icon: FileDown, title: "Bước 5: Tải báo cáo PDF", desc: "Xuất báo cáo phân tích đầy đủ với lộ trình 90 ngày cá nhân hóa.", link: "/dashboard", linkText: "Tải báo cáo" },
  { icon: MessageSquare, title: "Bước 6: Chat với AI (tuỳ chọn)", desc: "Hỏi AI về ngành nghề cụ thể, so sánh trường ĐH, xem roadmap sự nghiệp chi tiết.", link: "/chat", linkText: "Chat với AI" },
];

const GuidePage = () => {
  return (
    <div className="min-h-screen pt-16">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-12">
            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 glow-primary">
              <Zap className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-foreground">Hướng dẫn sử dụng</h1>
            <p className="text-muted-foreground mt-2">6 bước đơn giản từ đăng ký đến nhận báo cáo AI</p>
          </div>

          <div className="space-y-6">
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 flex items-start gap-5">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 glow-primary">
                  <step.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{step.desc}</p>
                  <Link to={step.link} className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium">
                    {step.linkText} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default GuidePage;
