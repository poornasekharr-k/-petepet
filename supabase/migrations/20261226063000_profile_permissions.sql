-- Phase 4 requires the existing owner policies on profiles.
grant select, insert, update on public.profiles to authenticated;
notify pgrst, 'reload schema';
