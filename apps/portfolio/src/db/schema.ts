import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

// Single D1 database (xlancer-db) holds Better Auth tables and app content.
// App timestamps are ISO-8601 text so dashboard optimistic-concurrency
// versions keep the exact string shape the UI already round-trips.
// Array fields (tags, skills) are JSON text; booleans are 0/1 integers.

// --- Better Auth tables (standard shape, mirrors tomor) ---
export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
})

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp_ms' }),
  refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp_ms' }),
  scope: text('scope'),
  password: text('password'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }),
})

// --- App content tables (ported from the Supabase/Postgres schema) ---
export const workProjects = sqliteTable('work_projects', {
  id: text('id').primaryKey(),
  // Read-only legacy URL alias; new rows leave this null.
  slug: text('slug').unique(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  presentation: text('presentation').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  imageAlt: text('image_alt').notNull(),
  tags: text('tags').notNull().default('[]'),
  published: integer('published', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, table => [index('work_projects_public_order').on(table.sortOrder, table.createdAt, table.id)])

export const testimonials = sqliteTable('testimonials', {
  id: text('id').primaryKey(),
  comment: text('comment').notNull(),
  reviewerName: text('reviewer_name').notNull(),
  reviewerTitle: text('reviewer_title').notNull().default(''),
  country: text('country').notNull(),
  published: integer('published', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, table => [index('testimonials_public_order').on(table.sortOrder, table.createdAt, table.id)])

export const aboutProfile = sqliteTable('about_profile', {
  id: integer('id').primaryKey(),
  brief: text('brief').notNull().default(''),
  updatedAt: text('updated_at').notNull(),
})

export const aboutSkills = sqliteTable('about_skills', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: text('updated_at').notNull(),
}, table => [
  uniqueIndex('about_skills_name_unique').on(sql`lower(${table.name})`),
  index('about_skills_display_order').on(table.sortOrder, table.name, table.id),
])

export const aboutWorkHistory = sqliteTable('about_work_history', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  company: text('company').notNull(),
  startMonth: text('start_month').notNull(),
  endMonth: text('end_month'),
  skills: text('skills').notNull().default('[]'),
  updatedAt: text('updated_at').notNull(),
}, table => [index('about_history_chronology').on(table.startMonth, table.id)])

export const subscribers = sqliteTable('subscribers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  createdAt: text('created_at').notNull(),
}, table => [index('subscribers_created_order').on(table.createdAt, table.id)])

export const schema = {
  user, session, account, verification,
  workProjects, testimonials, aboutProfile, aboutSkills, aboutWorkHistory, subscribers,
}
