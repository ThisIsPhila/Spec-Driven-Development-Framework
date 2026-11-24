begin;

-- A snapshot and its project must belong to the same account.
alter table public.sdd_projects
  add constraint sdd_projects_id_user_id_key unique (id, user_id);

alter table public.sdd_snapshots
  add constraint sdd_snapshots_project_owner_fkey
    foreign key (project_id, user_id)
    references public.sdd_projects (id, user_id) on delete cascade;

alter table public.sdd_snapshots
  drop constraint sdd_snapshots_project_id_fkey;

-- New Supabase projects can require explicit Data API grants.
revoke all on public.sdd_projects, public.sdd_snapshots from public, anon, authenticated;
grant select, insert, update on public.sdd_projects to authenticated;
grant select, insert on public.sdd_snapshots to authenticated;

commit;
