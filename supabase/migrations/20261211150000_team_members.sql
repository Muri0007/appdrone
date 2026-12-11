-- F2 · T2.4 – Lista da equipe com e-mail. O e-mail fica em auth.users, que a API não expõe; esta função devolve só
-- as pessoas da empresa pedida, e só para quem é membro dela.
-- Desfazer: supabase/rollback/20261211150000_team_members.down.sql

create function public.organization_members(p_org uuid)
returns table (user_id uuid, full_name text, email text, role public.org_role, joined_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.is_member(p_org) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select m.user_id, p.full_name, u.email::text, m.role, m.created_at
    from public.memberships m
    join auth.users u on u.id = m.user_id
    left join public.profiles p on p.id = m.user_id
    where m.organization_id = p_org
    order by m.role, coalesce(p.full_name, u.email::text);
end;
$$;
revoke execute on function public.organization_members(uuid) from public, anon;
grant execute on function public.organization_members(uuid) to authenticated;
