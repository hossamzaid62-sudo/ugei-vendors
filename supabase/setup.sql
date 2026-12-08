-- =========================================================
-- UGEI Vendor Registration — إعداد قاعدة البيانات
-- انسخ الملف كله والصقه في Supabase > SQL Editor > Run
-- آمن لو اتشغل أكتر من مرة.
-- =========================================================

-- 1) أعضاء فريق التعاقدات المسموح لهم يدخلوا لوحة التحكم
create table if not exists public.admins (
  email      text primary key check (lower(email) like '%@ugei.com.eg'),
  name       text,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  -- لازم الإيميل يكون على دومين الشركة، ومتضاف في جدول admins
  select lower(coalesce(auth.jwt() ->> 'email', '')) like '%@ugei.com.eg'
     and exists (
       select 1 from public.admins
       where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
     );
$$;

drop policy if exists "admins read admins" on public.admins;
create policy "admins read admins" on public.admins
  for select to authenticated using (public.is_admin());

-- 2) جدول المقاولين والموردين
create sequence if not exists public.contractor_seq start 1;

create table if not exists public.contractors (
  id                uuid primary key default gen_random_uuid(),
  ref_no            text unique not null default ('UG-V-' || lpad(nextval('public.contractor_seq')::text, 4, '0')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  submission_id     uuid,

  company_name_ar   text not null,
  company_name_en   text,
  legal_form        text,
  established_year  int,
  governorate       text,
  address           text,
  website           text,

  contact_name      text not null,
  contact_title     text,
  mobile            text,
  whatsapp          text,
  email             text,

  vendor_type       text not null,
  trades            text[] not null default '{}',
  other_trades      text,
  regions           text[] not null default '{}',
  certifications    text[] not null default '{}',
  consultants       text[] not null default '{}',
  other_consultants text,

  years_experience  int,
  staff_count       int,
  max_project_value text,
  portfolio_link    text,
  past_clients      jsonb not null default '[]',

  cr_number         text,
  cr_expiry         date,
  tax_card_number   text,
  vat_registered    boolean,
  files             jsonb not null default '{}',
  notes_from_vendor text,

  -- خاص بفريق التعاقدات
  status            text not null default 'new'
                    check (status in ('new','review','approved','rejected','blacklist')),
  rating            int check (rating between 1 and 5),
  admin_notes       text,
  possible_duplicate_of uuid references public.contractors(id) on delete set null,
  status_history    jsonb not null default '[]',
  reviewed_by       text,
  reviewed_at       timestamptz,
  source            text not null default 'web',
  internal          jsonb not null default '{}'   -- بيانات داخلية (من شيت الشركة): حجم التعامل، شروط الدفع، المشاريع...
);

-- لو الجدول اتعمل قبل كده من غير العمود ده
alter table public.contractors add column if not exists certifications text[] not null default '{}';
alter table public.contractors add column if not exists consultants text[] not null default '{}';
alter table public.contractors add column if not exists other_consultants text;
alter table public.contractors add column if not exists internal jsonb not null default '{}';
create index if not exists contractors_source_idx on public.contractors(source);

create index if not exists contractors_status_idx on public.contractors(status);
create index if not exists contractors_trades_idx on public.contractors using gin(trades);
create index if not exists contractors_mobile_idx on public.contractors(mobile);
create index if not exists contractors_cr_idx on public.contractors(cr_number);

alter table public.contractors enable row level security;

-- الزائر (المقاول) مالوش أي صلاحية مباشرة على الجدول: التسجيل بيتم من الدالة submit_vendor بس
drop policy if exists "admin select" on public.contractors;
drop policy if exists "admin update" on public.contractors;
drop policy if exists "admin delete" on public.contractors;
drop policy if exists "admin insert" on public.contractors;
create policy "admin select" on public.contractors for select to authenticated using (public.is_admin());
create policy "admin update" on public.contractors for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.contractors for delete to authenticated using (public.is_admin());
create policy "admin insert" on public.contractors for insert to authenticated with check (public.is_admin());

-- صلاحيات صريحة: الزائر ملوش أي وصول للجداول، وفريق التعاقدات بيتحكم فيه الـ RLS فوق
revoke all on public.contractors from anon;
revoke all on public.admins from anon;
grant select, insert, update, delete on public.contractors to authenticated;
grant select on public.admins to authenticated;
grant usage on sequence public.contractor_seq to authenticated;

-- 3) تسجيل تغيير الحالة تلقائيًا (مين غيّر وإمتى)
create or replace function public.contractors_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.status_history := coalesce(old.status_history, '[]'::jsonb) || jsonb_build_object(
      'from', old.status, 'to', new.status,
      'by', coalesce(auth.jwt() ->> 'email', 'system'), 'at', now());
    new.reviewed_by := coalesce(auth.jwt() ->> 'email', new.reviewed_by);
    new.reviewed_at := now();
  end if;
  return new;
end $$;

drop trigger if exists contractors_touch on public.contractors;
create trigger contractors_touch before update on public.contractors
  for each row execute function public.contractors_touch();

-- 4) دالة التسجيل (اللي صفحة التسجيل بتستدعيها)
create or replace function public.submit_vendor(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_id   uuid;
  v_ref  text;
  v_dup  uuid;
  v_mob  text := regexp_replace(coalesce(p->>'mobile',''), '[^0-9]', '', 'g');
  v_cr   text := nullif(trim(coalesce(p->>'cr_number','')), '');
  v_year int;
  v_exp  int;
  v_staff int;
  v_crexp date;
begin
  if length(p::text) > 80000 then raise exception 'payload_too_large'; end if;
  if coalesce(trim(p->>'company_name_ar'),'') = '' then raise exception 'missing_company'; end if;
  if coalesce(trim(p->>'contact_name'),'') = '' then raise exception 'missing_contact'; end if;
  if v_mob !~ '^01[0125][0-9]{8}$' then raise exception 'invalid_mobile'; end if;
  if coalesce(p->>'vendor_type','') not in ('subcontractor','supply_install','supplier','manufacturer') then
    raise exception 'invalid_vendor_type';
  end if;
  if jsonb_typeof(p->'trades') is distinct from 'array' then raise exception 'invalid_trades'; end if;

  -- أرقام اختيارية: لو مش رقم صحيح بتتساب فاضية بدل ما التسجيل يقع
  begin v_year  := nullif(p->>'established_year','')::int; exception when others then v_year := null; end;
  begin v_exp   := nullif(p->>'years_experience','')::int; exception when others then v_exp := null; end;
  begin v_staff := nullif(p->>'staff_count','')::int;      exception when others then v_staff := null; end;
  begin v_crexp := nullif(p->>'cr_expiry','')::date;        exception when others then v_crexp := null; end;

  -- لو نفس السجل التجاري أو نفس الموبايل متسجل قبل كده: بنقبل التسجيل ونعلّم عليه "مكرر محتمل"
  select id into v_dup from public.contractors
   where (v_cr is not null and cr_number = v_cr) or mobile = v_mob
   order by created_at limit 1;

  insert into public.contractors (
    submission_id, company_name_ar, company_name_en, legal_form, established_year, governorate, address, website,
    contact_name, contact_title, mobile, whatsapp, email,
    vendor_type, trades, other_trades, regions, certifications, consultants, other_consultants,
    years_experience, staff_count, max_project_value, portfolio_link, past_clients,
    cr_number, cr_expiry, tax_card_number, vat_registered, files, notes_from_vendor,
    possible_duplicate_of
  ) values (
    nullif(p->>'submission_id','')::uuid,
    left(trim(p->>'company_name_ar'), 200), left(nullif(trim(p->>'company_name_en'),''), 200),
    left(nullif(p->>'legal_form',''), 80), v_year, left(nullif(p->>'governorate',''), 60),
    left(nullif(p->>'address',''), 300), left(nullif(p->>'website',''), 300),
    left(trim(p->>'contact_name'), 120), left(nullif(p->>'contact_title',''), 120), v_mob,
    left(nullif(regexp_replace(coalesce(p->>'whatsapp',''), '[^0-9+]', '', 'g'),''), 20),
    left(nullif(lower(trim(p->>'email')),''), 160),
    p->>'vendor_type',
    coalesce(array(select left(x, 120) from jsonb_array_elements_text(p->'trades') x limit 80), '{}'),
    left(nullif(p->>'other_trades',''), 500),
    coalesce(array(select left(x, 80) from jsonb_array_elements_text(coalesce(p->'regions','[]'::jsonb)) x limit 20), '{}'),
    coalesce(array(select left(x, 40) from jsonb_array_elements_text(coalesce(p->'certifications','[]'::jsonb)) x limit 10), '{}'),
    coalesce(array(select left(x, 80) from jsonb_array_elements_text(coalesce(p->'consultants','[]'::jsonb)) x limit 30), '{}'),
    left(nullif(p->>'other_consultants',''), 500),
    v_exp, v_staff, left(nullif(p->>'max_project_value',''), 60), left(nullif(p->>'portfolio_link',''), 500),
    case when jsonb_typeof(p->'past_clients') = 'array' then p->'past_clients' else '[]'::jsonb end,
    left(v_cr, 60), v_crexp, left(nullif(p->>'tax_card_number',''), 60),
    case when p->>'vat_registered' in ('true','false') then (p->>'vat_registered')::boolean else null end,
    case when jsonb_typeof(p->'files') = 'object' then p->'files' else '{}'::jsonb end,
    left(nullif(p->>'notes_from_vendor',''), 2000),
    v_dup
  ) returning id, ref_no into v_id, v_ref;

  return jsonb_build_object('ref', v_ref);
end $$;

revoke all on function public.submit_vendor(jsonb) from public;
grant execute on function public.submit_vendor(jsonb) to anon, authenticated;

-- 5) دالة بسيطة عشان المشروع ميتقفلش (Free plan بيقفل بعد أسبوع من غير نشاط)
create or replace function public.ping() returns int language sql stable as $$ select 1 $$;
grant execute on function public.ping() to anon;

-- 6) مكان تخزين المستندات (مقفول — محدش يقرأه غير فريق التعاقدات)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vendor-docs', 'vendor-docs', false, 10485760,
        array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "vendor docs upload" on storage.objects;
drop policy if exists "vendor docs admin read" on storage.objects;
drop policy if exists "vendor docs admin delete" on storage.objects;

-- المقاول يقدر يرفع بس (ميقدرش يقرأ أو يمسح)، وجوا فولدر باسم رقم عشوائي
create policy "vendor docs upload" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'vendor-docs'
    and (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  );
create policy "vendor docs admin read" on storage.objects for select to authenticated
  using (bucket_id = 'vendor-docs' and public.is_admin());
create policy "vendor docs admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'vendor-docs' and public.is_admin());

-- =========================================================
-- 7) ضيف إيميلات فريقك (عدّل الإيميلات وشغّل السطر ده)
--    وبعدها اعمل لكل واحد User من Authentication > Users > Add user
-- =========================================================
-- insert into public.admins (email, name) values
--   ('hossam.eldeen@ugei.com.eg', 'Hossam Zayed')
-- on conflict (email) do nothing;

-- ===== تعيين كلمة مرور لعضو في الفريق (من لوحة الإدارة) =====
-- أي أدمن مسجّل دخول يقدر يعيّن كلمة مرور لإيميل متضاف في جدول admins.
-- لو الإيميل ملوش حساب، بيتعمله حساب مفعّل على طول.
create or replace function public.admin_set_password(target_email text, new_password text)
returns text
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  em  text := lower(trim(target_email));
  uid uuid;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  if em not like '%@ugei.com.eg' then
    raise exception 'domain not allowed';
  end if;
  if not exists (select 1 from public.admins where lower(email) = em) then
    raise exception 'not in team';
  end if;
  if length(coalesce(new_password, '')) < 8 then
    raise exception 'password too short';
  end if;

  select id into uid from auth.users where lower(email) = em;

  if uid is not null then
    update auth.users
       set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()),
           updated_at = now()
     where id = uid;
    return 'updated';
  end if;

  uid := gen_random_uuid();
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password,
                          email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                          created_at, updated_at, confirmation_token, recovery_token,
                          email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em,
          extensions.crypt(new_password, extensions.gen_salt('bf')),
          now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
          now(), now(), '', '', '', '');
  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true),
          'email', now(), now(), now());
  return 'created';
end;
$$;

revoke all on function public.admin_set_password(text, text) from public, anon;
grant execute on function public.admin_set_password(text, text) to authenticated;
