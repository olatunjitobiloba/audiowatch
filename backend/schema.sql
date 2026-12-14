-- AudioWatch — Supabase PostgreSQL Schema with Strict RLS

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper: updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Helper: immutable role trigger function
CREATE OR REPLACE FUNCTION public.prevent_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        RAISE EXCEPTION 'role column is immutable';
    END IF;
    RETURN NEW;
END;
$$;

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'member',
    telegram_chat_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER enforce_profiles_immutable_role
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.prevent_role_change();

-- 2. Streams
CREATE TABLE IF NOT EXISTS public.streams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    youtube_channel_id TEXT,
    youtube_video_id TEXT,
    youtube_url TEXT,
    monitoring_mode TEXT NOT NULL DEFAULT 'live' CHECK (monitoring_mode IN ('live', 'post_stream', 'historical')),
    context_mode TEXT NOT NULL DEFAULT 'speech' CHECK (context_mode IN ('speech', 'music', 'quiet')),
    status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'monitoring', 'completed', 'error')),
    quality_score NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    healthy_audio_pct NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    latest_lufs NUMERIC(6,2) DEFAULT -16.00,
    latest_dbfs NUMERIC(6,2) DEFAULT -18.00,
    latest_mos NUMERIC(4,2) DEFAULT 4.20,
    telegram_chat_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.streams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "streams_select_own" ON public.streams
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "streams_insert_own" ON public.streams
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "streams_update_own" ON public.streams
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "streams_delete_own" ON public.streams
    FOR DELETE TO authenticated
    USING (auth.uid() = user_id);

CREATE TRIGGER set_streams_updated_at
    BEFORE UPDATE ON public.streams
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 3. Anomalies
CREATE TABLE IF NOT EXISTS public.anomalies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stream_id UUID NOT NULL REFERENCES public.streams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    anomaly_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    timestamp_seconds INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    measured_value TEXT,
    possible_causes TEXT,
    recommended_action TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
    notified_telegram BOOLEAN NOT NULL DEFAULT FALSE,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.anomalies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anomalies_select_own" ON public.anomalies
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "anomalies_insert_own" ON public.anomalies
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "anomalies_update_own" ON public.anomalies
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "anomalies_delete_own" ON public.anomalies
    FOR DELETE TO authenticated
    USING (auth.uid() = user_id);

CREATE TRIGGER set_anomalies_updated_at
    BEFORE UPDATE ON public.anomalies
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 4. Alert Rules
CREATE TABLE IF NOT EXISTS public.alert_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    silence_dbfs_threshold NUMERIC(6,2) NOT NULL DEFAULT -50.00,
    silence_duration_sec INTEGER NOT NULL DEFAULT 10,
    low_volume_lufs_threshold NUMERIC(6,2) NOT NULL DEFAULT -30.00,
    excessive_loudness_lufs_threshold NUMERIC(6,2) NOT NULL DEFAULT -8.00,
    clipping_dbfs_threshold NUMERIC(6,2) NOT NULL DEFAULT -0.50,
    hum_frequency_hz INTEGER NOT NULL DEFAULT 50 CHECK (hum_frequency_hz IN (50, 60)),
    stereo_imbalance_db NUMERIC(5,2) NOT NULL DEFAULT 12.00,
    min_speech_mos NUMERIC(4,2) NOT NULL DEFAULT 2.50,
    cooldown_seconds INTEGER NOT NULL DEFAULT 120,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.alert_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "alert_rules_select_own" ON public.alert_rules
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "alert_rules_insert_own" ON public.alert_rules
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "alert_rules_update_own" ON public.alert_rules
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER set_alert_rules_updated_at
    BEFORE UPDATE ON public.alert_rules
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 5. AI Runs Observability
CREATE TABLE IF NOT EXISTS public.ai_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    stream_id UUID REFERENCES public.streams(id) ON DELETE SET NULL,
    engine TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('success', 'fallback', 'error')),
    latency_ms INTEGER NOT NULL DEFAULT 0,
    fallback_used BOOLEAN NOT NULL DEFAULT FALSE,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ai_runs_select_own" ON public.ai_runs
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "ai_runs_insert_own" ON public.ai_runs
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);
