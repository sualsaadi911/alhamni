-- مخطط قاعدة بيانات ألهمني. شغّله في Supabase > SQL Editor.
-- آمن للتكرار: لا يحذف جداول ولا بيانات، لكنه يستبدل سياسات الوصول (RLS) لهذه الجداول.
begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null default '',
  role text not null default 'member' check (role in
    ('executive_director','hr_manager','volunteer_manager','finance','legal','media','tech_support','member')),
  status text not null default 'active' check (status in ('active','inactive')),
  join_date date not null default current_date,
  avatar text,
  supervisor_id uuid,
  custom_permissions text[] not null default '{}',
  job_title text
);
create table if not exists public.cms_data (
  key text primary key, value jsonb not null, updated_at timestamptz default now());
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(), title text not null, description text, category text,
  icon text, image text, details text, is_active boolean default true,
  created_by text, created_at timestamptz default now());
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(), service_id text, service_title text, name text, email text,
  phone text, details text, status text default 'pending', note text, created_at timestamptz default now());
create table if not exists public.chatbot_conversations (
  id uuid primary key default gen_random_uuid(), session_id text, user_message text, assistant_message text,
  "timestamp" timestamptz default now());
-- نماذج الموقع العامة: تواصل / تبرع / تطوع
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact','donation','volunteer')),
  data jsonb not null check (octet_length(data::text) < 20000),
  status text not null default 'new',
  created_at timestamptz not null default now());
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(), tracking_id text unique not null,
  category text not null, title text not null check (length(title) < 500),
  description text not null check (length(description) < 20000),
  status text not null default 'new', priority text not null default 'medium',
  is_anonymous boolean not null default true, reporter_name text, reporter_contact text,
  internal_notes text, created_at timestamptz not null default now());
create table if not exists public.tasks (
  id text primary key, assigned_to text not null, assigned_by text not null,
  data jsonb not null, updated_at timestamptz not null default now());

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('finance','legal','volunteer','event','ticket')),
  data jsonb not null check (octet_length(data::text) < 50000),
  created_by uuid default auth.uid(), created_at timestamptz not null default now());
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  actor_uid uuid, actor_name text, actor_role text, action text not null,
  target_id text, target_name text, details text check (length(details) < 10000));
-- عدّاد السبام: بصمة IP مملّحة فقط، وتُحذف بعد ساعتين. لا ترتبط بأي بلاغ أو رسالة.
create table if not exists public.rate_salt (id boolean primary key default true check (id), salt text not null default gen_random_uuid()::text);
insert into public.rate_salt default values on conflict do nothing;
create table if not exists public.rate_limits (
  bucket text, hour timestamptz, n int not null default 1, primary key (bucket, hour));

-- حساب جديد = عضو بلا صلاحيات. الدور لا يؤخذ أبداً من بيانات المستخدم.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
    where id = auth.uid() and status = 'active' and role <> 'member')
$$;

-- مطابق لـ ROLE_PERMISSION_KEYS في src/lib/roles.ts
create or replace function public.has_perm(perm text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select
    case when cardinality(custom_permissions) > 0 then perm = any(custom_permissions)
    else perm = any(case role
      when 'executive_director' then array['canViewAllTasks','canAssignTasks','canViewFinance','canManageTransparency','canApproveTransparency','canManageReports','canViewAuditLog','canViewAnalytics','canManageServices']
      when 'hr_manager' then array['canManageUsers','canAssignTasks','canViewAllTasks','canDeleteTasks','canViewAuditLog','canManageBoardCards']
      when 'volunteer_manager' then array['canManageVolunteers']
      when 'finance' then array['canViewFinance']
      when 'legal' then array['canManageLegal','canManageTransparency','canManageReports']
      when 'media' then array['canManageMedia','canManageBoardCards','canManageServices']
      when 'tech_support' then array['canManageSystem','canManageServices']
      else array[]::text[] end) end
    from public.profiles where id = auth.uid() and status = 'active' and role <> 'member'), false)
$$;

create or replace function public.can_write_cms(k text) returns boolean
language sql stable set search_path = '' as $$
  select case
    when k in ('news','projects','announcements') then public.has_perm('canManageMedia')
    when k = 'settings' then public.has_perm('canManageMedia') or public.has_perm('canManageSystem')
    when k = 'board' then public.has_perm('canManageBoardCards') or public.has_perm('canManageMedia')
    when k in ('botRules','botSettings') then public.has_perm('canManageSystem')
    when k = 'governance' then public.has_perm('canManageTransparency')
    else false end
$$;

create or replace function public.can_read_submission(k text) returns boolean
language sql stable set search_path = '' as $$
  select case k
    when 'volunteer' then public.has_perm('canManageVolunteers')
    when 'donation' then public.has_perm('canViewFinance')
    when 'contact' then public.has_perm('canManageMedia') or public.has_perm('canManageSystem')
      or public.has_perm('canManageServices')
    else false end
$$;

create or replace function public.update_my_profile(new_name text, new_avatar text) returns void
language sql security definer set search_path = '' as $$
  update public.profiles set name = coalesce(nullif(trim(new_name), ''), name), avatar = coalesce(new_avatar, avatar)
  where id = auth.uid() and status = 'active'
$$;
revoke all on function public.update_my_profile(text, text) from public;
grant execute on function public.update_my_profile(text, text) to authenticated;

create or replace function public.can_use_record(k text) returns boolean
language sql stable set search_path = '' as $$
  select case k
    when 'finance' then public.has_perm('canViewFinance')
    when 'legal' then public.has_perm('canManageLegal')
    when 'volunteer' then public.has_perm('canManageVolunteers')
    when 'event' then public.has_perm('canManageVolunteers')
    when 'ticket' then public.has_perm('canManageSystem')
    else false end
$$;

-- هوية الفاعل والوقت من السيرفر، لا من المتصفح
create or replace function public.stamp_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select id, name, role into new.actor_uid, new.actor_name, new.actor_role
    from public.profiles where id = auth.uid();
  new.created_at := now();
  return new;
end $$;
drop trigger if exists stamp_audit on public.audit_log;
create trigger stamp_audit before insert on public.audit_log for each row execute function public.stamp_audit();

-- حد الإرسال لكل IP في الساعة (TG_ARGV[0])
create or replace function public.rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare h json; ip text; b text; c int;
begin
  h := nullif(current_setting('request.headers', true), '')::json;
  ip := coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', split_part(h->>'x-forwarded-for', ',', 1));
  if ip is null or ip = '' then return new; end if;
  select encode(sha256(convert_to(ip || s.salt || TG_TABLE_NAME, 'UTF8')), 'hex') into b from public.rate_salt s;
  delete from public.rate_limits where hour < now() - interval '2 hours';
  insert into public.rate_limits (bucket, hour) values (b, date_trunc('hour', now()))
    on conflict (bucket, hour) do update set n = public.rate_limits.n + 1 returning n into c;
  if c > TG_ARGV[0]::int then raise exception 'rate limit exceeded' using errcode = 'PT429'; end if;
  return new;
end $$;
drop trigger if exists rate_limit on public.submissions;
create trigger rate_limit before insert on public.submissions for each row execute function public.rate_limit('10');
drop trigger if exists rate_limit on public.reports;
create trigger rate_limit before insert on public.reports for each row execute function public.rate_limit('5');
drop trigger if exists rate_limit on public.service_requests;
create trigger rate_limit before insert on public.service_requests for each row execute function public.rate_limit('10');

-- موظف مُسندة له مهمة لا يستطيع إعادة إسنادها
create or replace function public.guard_task() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not public.has_perm('canAssignTasks') and
     (new.assigned_to <> old.assigned_to or new.assigned_by <> old.assigned_by or new.id <> old.id) then
    raise exception 'not allowed to reassign task';
  end if;
  return new;
end $$;
drop trigger if exists guard_task on public.tasks;
create trigger guard_task before update on public.tasks for each row execute function public.guard_task();

do $$
declare t text; p record;
begin
  foreach t in array array['profiles','cms_data','services','service_requests','chatbot_conversations','submissions','reports','tasks','records','audit_log','rate_limits','rate_salt'] loop
    execute format('alter table public.%I enable row level security', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

create policy profiles_read on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy cms_read on public.cms_data for select using (true);
create policy cms_insert on public.cms_data for insert with check (public.can_write_cms(key));
create policy cms_update on public.cms_data for update using (public.can_write_cms(key)) with check (public.can_write_cms(key));
create policy services_read on public.services for select using (is_active or public.has_perm('canManageServices'));
create policy services_write on public.services for all
  using (public.has_perm('canManageServices')) with check (public.has_perm('canManageServices'));
create policy requests_insert on public.service_requests for insert with check (status = 'pending' and note is null);
create policy requests_manage on public.service_requests for all
  using (public.has_perm('canManageServices')) with check (public.has_perm('canManageServices'));
-- محادثات البوت يكتبها السيرفر فقط (service_role)
create policy chat_read on public.chatbot_conversations for select using (public.has_perm('canManageSystem'));
create policy chat_delete on public.chatbot_conversations for delete using (public.has_perm('canManageSystem'));
create policy sub_insert on public.submissions for insert with check (status = 'new');
create policy sub_read on public.submissions for select using (public.can_read_submission(kind)
  or (kind = 'volunteer' and public.has_perm('canViewAnalytics')));
create policy sub_update on public.submissions for update
  using (public.can_read_submission(kind)) with check (public.can_read_submission(kind));
create policy rep_insert on public.reports for insert with check (status = 'new' and internal_notes is null);
create policy rep_read on public.reports for select using (public.has_perm('canManageReports'));
create policy rep_update on public.reports for update
  using (public.has_perm('canManageReports')) with check (public.has_perm('canManageReports'));
create policy tasks_read on public.tasks for select using (public.is_staff() and
  (public.has_perm('canViewAllTasks') or auth.uid()::text in (assigned_to, assigned_by)));
create policy tasks_insert on public.tasks for insert with check (public.has_perm('canAssignTasks'));
create policy tasks_update on public.tasks for update using (public.is_staff() and
  (public.has_perm('canAssignTasks') or auth.uid()::text = assigned_to)) with check (public.is_staff());
create policy tasks_delete on public.tasks for delete using (public.has_perm('canDeleteTasks'));

create policy records_all on public.records for all
  using (public.can_use_record(kind)) with check (public.can_use_record(kind));
create policy tickets_open on public.records for insert with check (kind = 'ticket' and public.is_staff());
create policy tickets_own on public.records for select using (kind = 'ticket' and created_by = auth.uid() and public.is_staff());
-- سجل العمليات: إضافة وقراءة فقط، بلا تعديل أو حذف
create policy audit_insert on public.audit_log for insert with check (public.is_staff());
create policy audit_read on public.audit_log for select using (public.has_perm('canViewAuditLog') or public.has_perm('canViewAnalytics'));

insert into storage.buckets (id, name, public) values ('documents','documents',false)
  on conflict (id) do update set public = false;
drop policy if exists alhamni_documents_insert on storage.objects;
create policy alhamni_documents_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and split_part(name, '/', 1) in ('finance','legal') and public.can_use_record(split_part(name, '/', 1)));
drop policy if exists alhamni_documents_read on storage.objects;
create policy alhamni_documents_read on storage.objects for select to authenticated
  using (bucket_id = 'documents' and split_part(name, '/', 1) in ('finance','legal') and public.can_use_record(split_part(name, '/', 1)));

insert into storage.buckets (id, name, public) values ('images','images',true) on conflict (id) do nothing;
drop policy if exists alhamni_images_insert on storage.objects;
create policy alhamni_images_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and public.is_staff());
-- تنبيه: لو عندك سياسات قديمة على storage.objects تسمح بالرفع للجميع، احذفها من Storage > Policies.

-- المفتاح لم يعد يُخزّن في جدول عام
update public.cms_data set value = value - 'apiKey' where key = 'botSettings';
commit;

-- أول حساب إداري: أنشئه من Authentication > Users، ثم شغّل (بعد تغيير البريد):
-- update public.profiles set role = 'hr_manager', name = 'الاسم' where email = 'you@example.com';
-- وبعدها تُنشأ بقية الحسابات من لوحة التحكم > إدارة المستخدمين.
