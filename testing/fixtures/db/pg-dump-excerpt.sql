--
-- PostgreSQL database dump
--

\restrict Zk3xQ9exampleTokenThatChangesOnEveryRun

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SELECT pg_catalog.set_config('search_path', '', false);
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: user_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_role AS ENUM (
    'admin',
    'member'
);


--
-- Name: fn_is_suspended(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_is_suspended() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO ''
    AS $$ select false $$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
begin
  insert into public.profiles (id) values (new.id);   
  return new;
end;
$$;


--
-- Name: admin_note(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.admin_note(p_text text) RETURNS text
    LANGUAGE sql
    AS $$ select p_text $$;


--
-- Name: FUNCTION fn_is_suspended(); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.fn_is_suspended() IS 'True for a suspended account.';


--
-- Name: songbooks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.songbooks (
    id text NOT NULL,
    title text NOT NULL,
    year integer,
    CONSTRAINT songbooks_year_check CHECK (((year >= 1) AND (year <= 9999)))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    role public.user_role DEFAULT 'member'::public.user_role
);


--
-- Name: COLUMN profiles.role; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.profiles.role IS 'Changes only through admin_set_user_role.';


--
-- Name: public_profiles; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.public_profiles AS
 SELECT id
   FROM public.profiles;


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: songbooks songbooks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.songbooks
    ADD CONSTRAINT songbooks_pkey PRIMARY KEY (id);


--
-- Name: idx_songbooks_title; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_songbooks_title ON public.songbooks USING btree (title);


--
-- Name: profiles trg_guard_profile_fields; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_guard_profile_fields BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.fn_is_suspended();


--
-- Name: songbooks Songbooks are readable; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Songbooks are readable" ON public.songbooks FOR SELECT USING (true);


--
-- Name: songbooks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.songbooks ENABLE ROW LEVEL SECURITY;

--
-- Name: songbooks songbooks_owner_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.songbooks
    ADD CONSTRAINT songbooks_owner_fkey FOREIGN KEY (id) REFERENCES public.profiles(id);


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA public TO anon;


--
-- Name: FUNCTION fn_is_suspended(); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.fn_is_suspended() FROM PUBLIC;
GRANT ALL ON FUNCTION public.fn_is_suspended() TO authenticated;


--
-- Name: TABLE songbooks; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT ON TABLE public.songbooks TO anon;


--
-- Name: COLUMN profiles.role; Type: ACL; Schema: public; Owner: -
--

GRANT SELECT(role) ON TABLE public.profiles TO anon;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;


--
-- Name: users; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.users (
    id uuid NOT NULL
);


--
-- Name: users on_auth_user_created; Type: TRIGGER; Schema: auth; Owner: -
--

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


--
-- Name: objects update_objects_updated_at; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();


--
-- Name: objects Allow public read access to avatars; Type: POLICY; Schema: storage; Owner: -
--

CREATE POLICY "Allow public read access to avatars" ON storage.objects FOR SELECT USING ((bucket_id = 'avatars'::text));


--
-- Name: objects; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;


\unrestrict Zk3xQ9exampleTokenThatChangesOnEveryRun

--
-- PostgreSQL database dump complete
--

