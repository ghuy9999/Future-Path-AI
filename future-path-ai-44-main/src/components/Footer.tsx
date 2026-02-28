import { Link } from "react-router-dom";
import { Bot, Github, Mail, Globe } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border py-12 mt-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-heading font-bold text-foreground">FuturePath AI</span>
            </div>
            <p className="text-sm text-muted-foreground">Hệ thống định hướng tương lai thông minh cho học sinh Việt Nam.</p>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-3">Tính năng</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <Link to="/chat" className="block hover:text-foreground transition-colors">AI Chatbot</Link>
              <Link to="/quiz" className="block hover:text-foreground transition-colors">Trắc nghiệm</Link>
              <Link to="/analysis" className="block hover:text-foreground transition-colors">Phân tích học lực</Link>
            </div>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-3">Thông tin</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <Link to="/about" className="block hover:text-foreground transition-colors">Giới thiệu</Link>
              <Link to="/guide" className="block hover:text-foreground transition-colors">Hướng dẫn</Link>
            </div>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-3">Liên hệ</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <a href="mailto:contact@futurepath.ai" className="flex items-center gap-2 hover:text-foreground transition-colors">
                <Mail className="w-4 h-4" /> contact@futurepath.ai
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-foreground transition-colors">
                <Github className="w-4 h-4" /> GitHub
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-foreground transition-colors">
                <Globe className="w-4 h-4" /> Website
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p>© 2026 FuturePath AI – Hệ thống định hướng tương lai thông minh cho học sinh Việt Nam</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
