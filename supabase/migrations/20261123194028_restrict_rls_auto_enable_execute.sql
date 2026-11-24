-- Keep the project's automatic RLS event trigger while preventing direct RPC access.
revoke execute on function public.rls_auto_enable()
  from public, anon, authenticated, service_role;
