CREATE TABLE public.agent_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES public.business_agents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  version integer NOT NULL,
  config jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (agent_id, version)
);
GRANT SELECT, INSERT ON public.agent_versions TO authenticated;
GRANT ALL ON public.agent_versions TO service_role;
ALTER TABLE public.agent_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner views versions" ON public.agent_versions FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owner adds versions" ON public.agent_versions FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id AND EXISTS (SELECT 1 FROM public.business_agents a WHERE a.id = agent_id AND a.user_id = (select auth.uid())));
CREATE INDEX agent_visitors_session_idx ON public.agent_visitors(agent_id, session_hash);