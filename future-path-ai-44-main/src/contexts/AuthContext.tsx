import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  profile: {
    name: string | null;
    created_at: string;
    age?: number | null;
    grade?: string | null;
    location?: string | null;
    economic_condition?: string | null;
    career_goal?: string | null;
    avatar_url?: string | null;
  } | null;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<NonNullable<AuthContextType['profile']>>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<{
    name: string | null;
    created_at: string;
    age?: number | null;
    grade?: string | null;
    location?: string | null;
    economic_condition?: string | null;
    career_goal?: string | null;
    avatar_url?: string | null;
  } | null>(null);

  const updateProfile = (data: Partial<typeof profile>) => {
    setProfile((p) => (p ? { ...p, ...data } : (data as any)));
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => fetchProfile(session.user.id), 0);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    let data: any = null;
    let error: any = null;
    try {
      ({ data, error } = await supabase
        .from("profiles")
        .select("name, created_at, age, grade, location, economic_condition, career_goal, avatar_url")
        .eq("user_id", userId)
        .maybeSingle());
    } catch (e: any) {
      // sometimes the avatar_url column isn't created yet; retry without it
      console.warn("fetchProfile failed, retrying without avatar_url", e.message || e);
      ({ data, error } = await supabase
        .from("profiles")
        .select("name, created_at, age, grade, location, economic_condition, career_goal")
        .eq("user_id", userId)
        .maybeSingle());
    }

    console.log("fetched profile from db", data, error);
    setProfile(data || null);
  };

  const refreshProfile = async () => {
    console.log("refreshProfile");
    if (user) {
      await fetchProfile(user.id);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin, data: { name } },
    });
    if (!error && data.user) {
      await supabase.from("profiles").insert({ user_id: data.user.id, name });
    }
    return { error: error as Error | null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut, profile, refreshProfile, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
