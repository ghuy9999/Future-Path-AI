
-- Universities table (public data, no RLS needed for read)
CREATE TABLE public.universities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  majors TEXT[] DEFAULT '{}',
  admission_blocks TEXT[] DEFAULT '{}',
  average_score NUMERIC(4,2),
  location TEXT,
  description TEXT,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Universities are publicly readable" ON public.universities FOR SELECT USING (true);

-- Majors table (public data)
CREATE TABLE public.majors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  required_subjects TEXT[] DEFAULT '{}',
  suitable_personality TEXT,
  future_trend TEXT,
  average_salary TEXT,
  automation_risk TEXT,
  competitiveness_level TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.majors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Majors are publicly readable" ON public.majors FOR SELECT USING (true);

-- Abbreviation mappings table
CREATE TABLE public.abbreviation_mappings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  abbreviation TEXT NOT NULL UNIQUE,
  full_text TEXT NOT NULL
);
ALTER TABLE public.abbreviation_mappings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Abbreviations are publicly readable" ON public.abbreviation_mappings FOR SELECT USING (true);

-- User profiles
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  name TEXT,
  age INTEGER,
  grade TEXT,
  location TEXT,
  economic_condition TEXT,
  career_goal TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Scores table
CREATE TABLE public.scores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  year10 JSONB DEFAULT '{}',
  year11 JSONB DEFAULT '{}',
  year12 JSONB DEFAULT '{}',
  overall_average NUMERIC(4,2),
  strong_subjects TEXT[] DEFAULT '{}',
  weak_subjects TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own scores" ON public.scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scores" ON public.scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own scores" ON public.scores FOR UPDATE USING (auth.uid() = user_id);

-- Quiz results table
CREATE TABLE public.quiz_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  logic_score INTEGER DEFAULT 0,
  social_score INTEGER DEFAULT 0,
  creative_score INTEGER DEFAULT 0,
  dominant_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own quiz" ON public.quiz_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz" ON public.quiz_results FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own quiz" ON public.quiz_results FOR UPDATE USING (auth.uid() = user_id);


-- Saved items (bookmark/career or university favorites)
CREATE TABLE public.saved_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  item TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own saved items" ON public.saved_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own saved items" ON public.saved_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can manage own saved items" ON public.saved_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own saved items" ON public.saved_items FOR DELETE USING (auth.uid() = user_id);

-- AI analysis results snapshot (to record dashboard computations)
CREATE TABLE public.analysis_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.analysis_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own analysis" ON public.analysis_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own analysis" ON public.analysis_results FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own analysis" ON public.analysis_results FOR UPDATE USING (auth.uid() = user_id);

-- Insert abbreviation mappings
INSERT INTO public.abbreviation_mappings (abbreviation, full_text) VALUES
('cntt', 'Công nghệ thông tin'),
('it', 'Công nghệ thông tin'),
('bkhn', 'Đại học Bách khoa Hà Nội'),
('uit', 'Đại học Công nghệ Thông tin – ĐHQG TP.HCM'),
('fpt', 'Đại học FPT'),
('hust', 'Đại học Bách khoa Hà Nội'),
('neu', 'Đại học Kinh tế Quốc dân'),
('ueh', 'Đại học Kinh tế TP.HCM'),
('ngành y', 'Y khoa'),
('luật sư', 'Luật'),
('môn tin', 'Tin học'),
('khối a', 'A00 (Toán, Lý, Hóa)'),
('khối b', 'B00 (Toán, Hóa, Sinh)'),
('khối c', 'C00 (Văn, Sử, Địa)'),
('khối d', 'D01 (Toán, Văn, Anh)'),
('ktpm', 'Kỹ thuật phần mềm'),
('attt', 'An toàn thông tin'),
('khmt', 'Khoa học máy tính'),
('qtkd', 'Quản trị kinh doanh'),
('tcnh', 'Tài chính ngân hàng'),
('marketing', 'Marketing'),
('dược', 'Dược học'),
('xây dựng', 'Kỹ thuật xây dựng'),
('kiến trúc', 'Kiến trúc'),
('sư phạm', 'Sư phạm');

-- Insert sample universities
INSERT INTO public.universities (name, majors, admission_blocks, average_score, location, description) VALUES
('Đại học Bách khoa Hà Nội', ARRAY['Công nghệ thông tin','Kỹ thuật phần mềm','Khoa học máy tính','Điện tử viễn thông'], ARRAY['A00','A01','D01'], 27.5, 'Hà Nội', 'Trường đại học kỹ thuật hàng đầu Việt Nam'),
('Đại học Công nghệ Thông tin – ĐHQG TP.HCM', ARRAY['Công nghệ thông tin','An toàn thông tin','Khoa học dữ liệu','Trí tuệ nhân tạo'], ARRAY['A00','A01','D01'], 26.0, 'TP.HCM', 'Trường đại học CNTT hàng đầu phía Nam'),
('Đại học FPT', ARRAY['Công nghệ thông tin','Quản trị kinh doanh','Thiết kế đồ họa','Trí tuệ nhân tạo'], ARRAY['A00','A01','D01'], 22.0, 'Hà Nội, Đà Nẵng, TP.HCM', 'Trường đại học tư thục hàng đầu về CNTT'),
('Đại học Kinh tế Quốc dân', ARRAY['Quản trị kinh doanh','Tài chính ngân hàng','Marketing','Kinh tế học'], ARRAY['A00','A01','D01'], 26.5, 'Hà Nội', 'Trường đại học kinh tế hàng đầu Việt Nam'),
('Đại học Y Hà Nội', ARRAY['Y khoa','Răng hàm mặt','Y học dự phòng','Điều dưỡng'], ARRAY['B00'], 28.0, 'Hà Nội', 'Trường đại học y khoa hàng đầu Việt Nam');

-- Insert sample majors
INSERT INTO public.majors (name, required_subjects, suitable_personality, future_trend, average_salary, automation_risk, competitiveness_level) VALUES
('Công nghệ thông tin', ARRAY['Toán','Tin học','Tiếng Anh'], 'Logic, kiên nhẫn, tư duy hệ thống', 'Rất cao – nhu cầu tăng mạnh', '15-50 triệu/tháng', 'Thấp', 'Rất cao'),
('Y khoa', ARRAY['Sinh học','Hóa học','Toán'], 'Cẩn thận, kiên nhẫn, yêu thương con người', 'Ổn định – luôn cần', '20-80 triệu/tháng', 'Rất thấp', 'Cực cao'),
('Quản trị kinh doanh', ARRAY['Toán','Văn','Tiếng Anh'], 'Lãnh đạo, giao tiếp, sáng tạo', 'Ổn định', '12-40 triệu/tháng', 'Trung bình', 'Cao'),
('Luật', ARRAY['Văn','Sử','GDCD'], 'Tư duy phản biện, giao tiếp, đạo đức', 'Ổn định', '10-35 triệu/tháng', 'Thấp', 'Cao'),
('Thiết kế đồ họa', ARRAY['Mỹ thuật','Tin học'], 'Sáng tạo, thẩm mỹ, tỉ mỉ', 'Tăng trưởng', '10-30 triệu/tháng', 'Trung bình', 'Trung bình'),
('Trí tuệ nhân tạo', ARRAY['Toán','Tin học','Tiếng Anh'], 'Logic cao, nghiên cứu, sáng tạo', 'Rất cao – ngành hot nhất', '20-70 triệu/tháng', 'Rất thấp', 'Rất cao'),
('Tài chính ngân hàng', ARRAY['Toán','Tiếng Anh'], 'Phân tích, cẩn thận, chịu áp lực', 'Ổn định', '12-45 triệu/tháng', 'Trung bình cao', 'Cao');

-- AI chat history table (stores user questions and assistant responses)
CREATE TABLE public.ai_chat_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_chat_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own chat history" ON public.ai_chat_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chat history" ON public.ai_chat_history FOR INSERT WITH CHECK (auth.uid() = user_id);
