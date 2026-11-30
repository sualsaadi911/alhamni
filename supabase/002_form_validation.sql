-- تحقق النماذج داخل قاعدة البيانات (لا يمكن تجاوزه من المتصفح). آمن للتكرار ولا يمس البيانات الموجودة.
-- يُشغّل بعد schema.sql.
begin;
create or replace function public.validate_submission() returns trigger
language plpgsql set search_path = '' as $$
declare d jsonb := new.data; nm text; ph text; em text; msg text; amt numeric;
begin
  if jsonb_typeof(d) <> 'object' then raise exception 'invalid data' using errcode = '22023'; end if;
  nm := trim(coalesce(d->>'name','')); ph := coalesce(d->>'phone',''); em := coalesce(d->>'email','');
  msg := coalesce(d->>'message','');
  if length(nm) not between 3 and 80 or nm ~ '[0-9<>@/]' then raise exception 'invalid name' using errcode = '22023'; end if;
  if (new.kind <> 'contact' or ph <> '') and ph !~ '^(05[0-9]{8}|\+?9665[0-9]{8}|\+[0-9]{9,15})$' then
    raise exception 'invalid phone' using errcode = '22023'; end if;
  if (new.kind <> 'donation' or em <> '') and (length(em) > 254 or em !~ '^[^@[:space:]]+@[^@[:space:].]+(\.[^@[:space:].]+)+$') then
    raise exception 'invalid email' using errcode = '22023'; end if;
  if new.kind = 'contact' and (length(msg) not between 10 and 3000 or length(coalesce(d->>'subject','')) not between 3 and 150) then
    raise exception 'invalid message' using errcode = '22023'; end if;
  if new.kind = 'volunteer' and (coalesce(d->>'program','') = '' or length(msg) > 3000) then
    raise exception 'invalid volunteer form' using errcode = '22023'; end if;
  if new.kind = 'donation' then
    if jsonb_typeof(d->'amount') is distinct from 'number' then raise exception 'invalid amount' using errcode = '22023'; end if;
    amt := (d->>'amount')::numeric;
    if amt < 1 or amt > 1000000 then raise exception 'invalid amount' using errcode = '22023'; end if;
  end if;
  if (select count(*) from regexp_matches(msg, 'https?://|www\.', 'gi')) > 2 then
    raise exception 'too many links' using errcode = '22023'; end if;
  return new;
end $$;
drop trigger if exists validate_submission on public.submissions;
create trigger validate_submission before insert on public.submissions
  for each row execute function public.validate_submission();
commit;
