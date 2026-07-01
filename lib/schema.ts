import { integer, text, sqliteTable, primaryKey, int } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Teams table
export const teams = sqliteTable('teams', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;

// Members table
export const members = sqliteTable('members', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  email: text('email'),
  role: text('role').default('member'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;

// Updates table
export const updates = sqliteTable('updates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  memberId: integer('member_id')
    .notNull()
    .references(() => members.id, { onDelete: 'cascade' }),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  weekOf: text('week_of').notNull(),
  thisWeek: text('this_week'),
  nextWeek: text('next_week'),
  blockers: text('blockers'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export type Update = typeof updates.$inferSelect;
export type NewUpdate = typeof updates.$inferInsert;

// Reports table
export const reports = sqliteTable('reports', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  weekOf: text('week_of').notNull(),
  summary: text('summary'),
  actionItems: text('action_items'), // JSON string
  status: text('status').default('draft'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`).notNull(),
  publishedAt: text('published_at'),
});

export type Report = typeof reports.$inferSelect;
export type NewReport = typeof reports.$inferInsert;
