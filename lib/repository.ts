import { db } from './db';
import { teams, members, updates, reports, Team, NewTeam, Member, NewMember, Update, NewUpdate, Report, NewReport } from './schema';
import { eq, and, sql } from 'drizzle-orm';

// Teams Repository
export const teamsRepository = {
  async findAll(): Promise<Team[]> {
    return db.select().from(teams);
  },

  async findById(id: number): Promise<Team | null> {
    const result = await db.select().from(teams).where(eq(teams.id, id));
    return result[0] || null;
  },

  async create(data: Omit<NewTeam, 'createdAt' | 'updatedAt'>): Promise<Team> {
    const now = new Date().toISOString();
    const result = await db
      .insert(teams)
      .values({ ...data, createdAt: now, updatedAt: now })
      .returning();
    return result[0];
  },

  async update(id: number, data: Partial<Omit<NewTeam, 'createdAt'>>): Promise<Team> {
    const now = new Date().toISOString();
    const result = await db
      .update(teams)
      .set({ ...data, updatedAt: now })
      .where(eq(teams.id, id))
      .returning();
    return result[0];
  },

  async delete(id: number): Promise<void> {
    await db.delete(teams).where(eq(teams.id, id));
  },
};

// Members Repository
export const membersRepository = {
  async findAll(): Promise<Member[]> {
    return db.select().from(members);
  },

  async findByTeamId(teamId: number): Promise<Member[]> {
    return db.select().from(members).where(eq(members.teamId, teamId));
  },

  async findById(id: number): Promise<Member | null> {
    const result = await db.select().from(members).where(eq(members.id, id));
    return result[0] || null;
  },

  async create(data: Omit<NewMember, 'createdAt'>): Promise<Member> {
    const now = new Date().toISOString();
    const result = await db
      .insert(members)
      .values({ ...data, createdAt: now })
      .returning();
    return result[0];
  },

  async update(id: number, data: Partial<Omit<NewMember, 'createdAt'>>): Promise<Member> {
    const result = await db
      .update(members)
      .set(data)
      .where(eq(members.id, id))
      .returning();
    return result[0];
  },

  async delete(id: number): Promise<void> {
    await db.delete(members).where(eq(members.id, id));
  },
};

// Updates Repository
export const updatesRepository = {
  async findAll(): Promise<Update[]> {
    return db.select().from(updates);
  },

  async findByTeamId(teamId: number): Promise<Update[]> {
    return db.select().from(updates).where(eq(updates.teamId, teamId));
  },

  async findByWeekOf(weekOf: string): Promise<Update[]> {
    return db.select().from(updates).where(eq(updates.weekOf, weekOf));
  },

  async findByTeamIdAndWeek(teamId: number, weekOf: string): Promise<Update[]> {
    return db
      .select()
      .from(updates)
      .where(and(eq(updates.teamId, teamId), eq(updates.weekOf, weekOf)));
  },

  async findById(id: number): Promise<Update | null> {
    const result = await db.select().from(updates).where(eq(updates.id, id));
    return result[0] || null;
  },

  async create(data: Omit<NewUpdate, 'createdAt' | 'updatedAt'>): Promise<Update> {
    const now = new Date().toISOString();
    const result = await db
      .insert(updates)
      .values({ ...data, createdAt: now, updatedAt: now })
      .returning();
    return result[0];
  },

  async update(id: number, data: Partial<Omit<NewUpdate, 'createdAt'>>): Promise<Update> {
    const now = new Date().toISOString();
    const result = await db
      .update(updates)
      .set({ ...data, updatedAt: now })
      .where(eq(updates.id, id))
      .returning();
    return result[0];
  },

  async delete(id: number): Promise<void> {
    await db.delete(updates).where(eq(updates.id, id));
  },
};

// Reports Repository
export const reportsRepository = {
  async findAll(): Promise<Report[]> {
    return db.select().from(reports);
  },

  async findByTeamId(teamId: number): Promise<Report[]> {
    return db.select().from(reports).where(eq(reports.teamId, teamId));
  },

  async findByWeekOf(weekOf: string): Promise<Report[]> {
    return db.select().from(reports).where(eq(reports.weekOf, weekOf));
  },

  async findById(id: number): Promise<Report | null> {
    const result = await db.select().from(reports).where(eq(reports.id, id));
    return result[0] || null;
  },

  async create(data: Omit<NewReport, 'createdAt'>): Promise<Report> {
    const now = new Date().toISOString();
    const result = await db
      .insert(reports)
      .values({ ...data, createdAt: now })
      .returning();
    return result[0];
  },

  async update(id: number, data: Partial<Omit<NewReport, 'createdAt'>>): Promise<Report> {
    const result = await db
      .update(reports)
      .set(data)
      .where(eq(reports.id, id))
      .returning();
    return result[0];
  },

  async delete(id: number): Promise<void> {
    await db.delete(reports).where(eq(reports.id, id));
  },

  async findLatestByTeamId(teamId: number, limit = 5): Promise<Report[]> {
    return db
      .select()
      .from(reports)
      .where(eq(reports.teamId, teamId))
      .orderBy(sql`${reports.createdAt} DESC`)
      .limit(limit);
  },
};
