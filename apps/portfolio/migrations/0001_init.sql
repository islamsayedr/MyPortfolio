-- xlancer on Cloudflare D1: Better Auth tables + portfolio content.
-- Replaces the Supabase/Postgres schema. Single admin; no profiles/roles.
-- App timestamps are ISO-8601 text; arrays are JSON text; booleans 0/1.

CREATE TABLE user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  email_verified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE session (
  id TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE
);
CREATE INDEX session_user_id_idx ON session(user_id);

CREATE TABLE account (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  access_token TEXT,
  refresh_token TEXT,
  id_token TEXT,
  access_token_expires_at INTEGER,
  refresh_token_expires_at INTEGER,
  scope TEXT,
  password TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX account_user_id_idx ON account(user_id);

CREATE TABLE verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER,
  updated_at INTEGER
);

CREATE TABLE work_projects (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 120),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 10000),
  presentation TEXT NOT NULL DEFAULT '' CHECK (length(presentation) <= 100000),
  image_url TEXT NOT NULL CHECK (length(image_url) BETWEEN 1 AND 2048),
  image_alt TEXT NOT NULL CHECK (length(trim(image_alt)) BETWEEN 1 AND 240),
  tags TEXT NOT NULL DEFAULT '[]',
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100000),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX work_projects_public_order ON work_projects(sort_order, created_at, id);

CREATE TABLE testimonials (
  id TEXT PRIMARY KEY,
  comment TEXT NOT NULL CHECK (length(trim(comment)) BETWEEN 1 AND 5000),
  reviewer_name TEXT NOT NULL CHECK (length(reviewer_name) BETWEEN 1 AND 120),
  reviewer_title TEXT NOT NULL DEFAULT '' CHECK (length(reviewer_title) <= 120),
  country TEXT NOT NULL CHECK (length(country) BETWEEN 1 AND 100),
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100000),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX testimonials_public_order ON testimonials(sort_order, created_at, id);

CREATE TABLE about_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brief TEXT NOT NULL DEFAULT '' CHECK (length(brief) <= 10000),
  updated_at TEXT NOT NULL
);

CREATE TABLE about_skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 100000),
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX about_skills_name_unique ON about_skills(lower(name));
CREATE INDEX about_skills_display_order ON about_skills(sort_order, name, id);

CREATE TABLE about_work_history (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
  company TEXT NOT NULL CHECK (length(company) BETWEEN 1 AND 120),
  start_month TEXT NOT NULL,
  end_month TEXT CHECK (end_month IS NULL OR end_month >= start_month),
  skills TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);
CREATE INDEX about_history_chronology ON about_work_history(start_month DESC, id);

CREATE TABLE subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE CHECK (
    email = lower(trim(email))
    AND length(email) BETWEEN 3 AND 254
    AND email LIKE '%_@_%._%'
  ),
  created_at TEXT NOT NULL
);
CREATE INDEX subscribers_created_order ON subscribers(created_at DESC, id DESC);
