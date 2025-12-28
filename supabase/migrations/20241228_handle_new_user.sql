-- Allow password_hash to be null since we use Supabase Auth
alter table public.users alter column password_hash drop not null;

-- Create a function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, new.raw_user_meta_data->>'name');
  return new;
end;
$$ language plpgsql security definer;

-- Create the trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill existing users from auth.users to public.users
insert into public.users (id, email, name)
select id, email, raw_user_meta_data->>'name'
from auth.users
where id not in (select id from public.users);
