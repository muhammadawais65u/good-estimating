-- Good Estimating — database schema (PostgreSQL / Neon).
-- Safe to run more than once: `npm run db:setup` applies it.

create table if not exists admin_users (
  id            serial primary key,
  email         text not null unique,
  name          text not null default 'Admin',
  password_hash text not null,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists leads (
  id            serial primary key,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  source        text not null check (source in ('hero', 'quote')),
  status        text not null default 'new'
                check (status in ('new', 'contacted', 'quoted', 'won', 'lost')),
  name          text not null,
  email         text not null,
  company       text,
  phone         text,
  location      text,
  project_type  text,
  services      text[] not null default '{}',
  trades        text[] not null default '{}',
  deadline      date,
  plans_link    text,
  file_names    text[] not null default '{}',
  notes         text,
  admin_notes   text,
  email_status  text not null default 'pending'
                check (email_status in ('pending', 'sent', 'failed', 'skipped')),
  ip_hash       text
);

create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);
create index if not exists leads_ip_idx on leads (ip_hash, created_at);

-- Failed sign-in attempts, used to rate-limit the login form.
create table if not exists login_attempts (
  id         serial primary key,
  ip_hash    text not null,
  created_at timestamptz not null default now()
);

create index if not exists login_attempts_ip_idx on login_attempts (ip_hash, created_at);

-- Roles & access (added later; safe on existing databases).
--   admin   : everything, including managing dashboard users
--   manager : view and update quote requests (no delete, no users)
--   viewer  : read-only
alter table admin_users add column if not exists role text not null default 'admin';
alter table admin_users add column if not exists active boolean not null default true;
alter table admin_users drop constraint if exists admin_users_role_check;
alter table admin_users add constraint admin_users_role_check
  check (role in ('admin', 'manager', 'viewer'));
