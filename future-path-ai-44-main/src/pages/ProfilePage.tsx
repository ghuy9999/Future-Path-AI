import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Calendar, MessageSquare, ClipboardCheck, BarChart3, Loader2, Camera } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const ProfilePage = () => {
  const { user, profile, refreshProfile, updateProfile } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState({ chatCount: 0, quizCount: 0, hasScores: false });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: profile?.name || "",
    age: profile?.age ?? "",
    grade: profile?.grade || "",
    location: profile?.location || "",
    economic_condition: profile?.economic_condition || "",
    career_goal: profile?.career_goal || "",
  });

  // keep form synced when profile data arrives/changes (e.g. after save)
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        age: profile.age ?? "",
        grade: profile.grade || "",
        location: profile.location || "",
        economic_condition: profile.economic_condition || "",
        career_goal: profile.career_goal || "",
      });
    }
  }, [profile]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>((profile as any)?.avatar_url || null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const [chatRes, quizRes, scoresRes] = await Promise.all([
        supabase.from("ai_chat_history").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("quiz_results").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("scores").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      ]);
      setStats({
        chatCount: chatRes.count || 0,
        quizCount: quizRes.count || 0,
        hasScores: (scoresRes.count || 0) > 0,
      });
      // fetch avatar url from profile table (in case it's not in auth context)
      const { data: profileData } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("user_id", user.id)
        .maybeSingle();
      if (profileData?.avatar_url) setAvatarUrl(profileData.avatar_url);
      setLoading(false);
    };
    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const joinedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" })
    : new Date(user?.created_at || "").toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" });

  const handleFormChange = (field: string, value: any) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Vui lòng chọn tệp ảnh");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Kích thước ảnh tối đa 2MB");
      return;
    }
    setAvatarError("");
    setAvatarUploading(true);
    const ext = file.name.split(".").pop();
    const fileName = `${user.id}-${Date.now()}.${ext}`;

    const { data, error } = await supabase.storage
      .from("avatars")
      .upload(fileName, file, { upsert: true });
    if (error) {
      setAvatarError(error.message);
      setAvatarUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(fileName);
    const publicUrl = urlData.publicUrl;
    setAvatarUrl(publicUrl);

    // persist immediately
    const { error: dbError } = await supabase.from("profiles").upsert(
      { user_id: user.id, avatar_url: publicUrl },
      { onConflict: "user_id" }
    );
    if (dbError) setAvatarError(dbError.message);
    setAvatarUploading(false);
  };

  const saveProfile = async () => {
    console.log("saveProfile called", { form, avatarUrl, userId: user?.id });
    if (!user) {
      console.warn("saveProfile: no user");
      return;
    }
    console.log("current profile context before save", profile);
    setLoading(true);
    // only include avatar_url field if the column exists / value is provided
    const payload: any = {
      user_id: user.id,
      name: form.name,
      age: form.age ? parseInt(form.age as any, 10) : null,
      grade: form.grade,
      location: form.location,
      economic_condition: form.economic_condition,
      career_goal: form.career_goal,
    };
    // don't include avatar_url if we know column may not exist
    if (avatarUrl != null) {
      payload.avatar_url = avatarUrl;
    }

    console.log("upsert payload", payload);
    const { data, error } = await supabase.from("profiles").upsert(payload, { onConflict: "user_id", returning: "representation" });
    console.log("upsert result", data, error);
    if (error) {
      console.error("profile save error", error);
      toast({ title: "Lỗi", description: error.message || "Không thể lưu hồ sơ", variant: "destructive" });
    } else {
      // update context using local form values so UI reflects edit instantly
      updateProfile({
        name: form.name || null,
        age: form.age ? parseInt(form.age as any, 10) : null,
        grade: form.grade || null,
        location: form.location || null,
        economic_condition: form.economic_condition || null,
        career_goal: form.career_goal || null,
        avatar_url: avatarUrl || (profile as any)?.avatar_url || null,
      });

      // refresh from server as well, but don't rely on its timing
      await refreshProfile();
      console.log("profile context after refresh", profile);
      setEditing(false);
      toast({ title: "Thành công", description: "Hồ sơ đã được cập nhật" });
    }
    setLoading(false);
  };

  const statCards = [
    { icon: MessageSquare, label: "Tin nhắn AI", value: stats.chatCount, color: "text-primary" },
    { icon: ClipboardCheck, label: "Bài trắc nghiệm", value: stats.quizCount, color: "text-accent" },
    { icon: BarChart3, label: "Phân tích học lực", value: stats.hasScores ? "Đã nhập" : "Chưa có", color: "text-primary" },
  ];

  return (
    <div className="min-h-screen pt-16">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Profile header */}
          <div className="glass-card rounded-2xl p-8 text-center mb-8">
            <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full gradient-primary flex items-center justify-center glow-primary-strong">
                  <User className="w-10 h-10 text-primary-foreground" />
                </div>
              )}
            </div>
            {editing ? (
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 text-sm text-primary cursor-pointer">
                  <Camera className="w-4 h-4" />
                  <span>Thay đổi avatar</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                {avatarUploading && (
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                )}
                {avatarError && (
                  <div className="text-xs text-destructive mt-1">{avatarError}</div>
                )}
                <input
                  type="text"
                  value={form.name}
                  placeholder="Tên"
                  onChange={(e) => handleFormChange("name", e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                />
                <input
                  type="number"
                  value={form.age}
                  placeholder="Tuổi"
                  onChange={(e) => handleFormChange("age", e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                />
                <input
                  type="text"
                  value={form.grade}
                  placeholder="Lớp"
                  onChange={(e) => handleFormChange("grade", e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                />
                <input
                  type="text"
                  value={form.location}
                  placeholder="Địa điểm"
                  onChange={(e) => handleFormChange("location", e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                />
                <input
                  type="text"
                  value={form.economic_condition}
                  placeholder="Điều kiện kinh tế"
                  onChange={(e) => handleFormChange("economic_condition", e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                />
                <input
                  type="text"
                  value={form.career_goal}
                  placeholder="Mục tiêu nghề nghiệp"
                  onChange={(e) => handleFormChange("career_goal", e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                />
                <button
                  onClick={saveProfile}
                  className="mt-3 px-6 py-2 rounded-xl gradient-primary text-primary-foreground font-semibold"
                >
                  Lưu
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="mt-2 px-4 py-2 rounded-lg text-sm text-muted-foreground"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <>
                <h1 className="font-heading text-2xl font-bold text-foreground">{profile?.name || "Người dùng"}</h1>
                <p className="text-sm text-muted-foreground mt-1">{user?.email}</p>
                <div className="flex items-center justify-center gap-2 mt-3 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  Tham gia: {joinedDate}
                </div>
                {/* additional profile info display */}
                <div className="mt-2 text-sm text-foreground space-y-1">
                  {profile?.age != null && <div>Tuổi: {profile.age}</div>}
                  {profile?.grade && <div>Lớp: {profile.grade}</div>}
                  {profile?.location && <div>Địa điểm: {profile.location}</div>}
                  {profile?.economic_condition && <div>Điều kiện: {profile.economic_condition}</div>}
                  {profile?.career_goal && <div>Mục tiêu: {profile.career_goal}</div>}
                </div>
                <button
                  onClick={() => setEditing(true)}
                  className="mt-4 text-xs text-primary underline"
                >
                  Chỉnh sửa hồ sơ
                </button>
              </>
            )}
          </div>

          {/* Stats */}
          <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Thống kê sử dụng</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statCards.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <s.icon className={`w-8 h-8 mx-auto mb-3 ${s.color}`} />
                <div className="font-heading text-2xl font-bold text-foreground">{s.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;
