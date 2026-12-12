import {
  CreateUserReq,
  UpdateUserReq,
  UpdateUserProfileReq,
  UpdateUserPreferencesReq,
  UserPreferences,
  Search,
  FilterUser,
  PaginationRes,
} from "@repo/contract";
import { db, schema } from "@repo/db";
import { UserEntity } from "@repo/db-schema";
import { PaginationReqExtended } from "api/middleware/pagination";
import { eq, desc, ilike, or, and, count, isNull } from "drizzle-orm";

// Columns that hold the R2 key of one of the user's images
export type UserImageColumn = "avatarObjectKey";

export const usersRepository = {
  getUserByAuthUserId: async (authUserId: string): Promise<UserEntity | undefined> => {
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.authUserId, authUserId))
      .limit(1);

    return user;
  },
  getByEmail: async (email: string): Promise<UserEntity | undefined> => {
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);

    return user;
  },
  getByUsername: async (username: string): Promise<UserEntity | undefined> => {
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.username, username))
      .limit(1);

    return user;
  },
  completeOnboarding: async (id: string): Promise<void> => {
    await db
      .update(schema.users)
      .set({ onboardingCompletedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(schema.users.id, id), isNull(schema.users.onboardingCompletedAt)));
  },
  acceptTerms: async (id: string, version: string): Promise<UserEntity | undefined> => {
    const now = new Date();
    const [user] = await db
      .update(schema.users)
      .set({ termsAcceptedAt: now, termsVersion: version, updatedAt: now })
      .where(eq(schema.users.id, id))
      .returning();

    return user;
  },
  getUserPreferences: async (userId: string): Promise<UserPreferences | undefined> => {
    const [preferences] = await db
      .select({
        theme: schema.userPreferences.theme,
        language: schema.userPreferences.language,
      })
      .from(schema.userPreferences)
      .where(eq(schema.userPreferences.userId, userId));

    return preferences;
  },
  updateUserPreferences: async (
    userId: string,
    data: UpdateUserPreferencesReq
  ): Promise<UserPreferences | undefined> => {
    const [preferences] = await db
      .update(schema.userPreferences)
      .set(data)
      .where(eq(schema.userPreferences.userId, userId))
      .returning({
        theme: schema.userPreferences.theme,
        language: schema.userPreferences.language,
      });

    return preferences;
  },
  getAllUsersWithProfiles: async ({
    offset,
    limit,
    page,
    query,
    role,
  }: PaginationReqExtended & Partial<Search & FilterUser>): Promise<PaginationRes<UserEntity>> => {
    const searchCondition = query
      ? or(
          ilike(schema.users.username, `%${query}%`),
          ilike(schema.users.firstName, `%${query}%`),
          ilike(schema.users.lastName, `%${query}%`)
        )
      : undefined;

    const roleFilterCondition = role ? eq(schema.users.role, role) : undefined;

    const whereClause = and(searchCondition, roleFilterCondition);

    // Get total count
    const [countResult] = await db
      //
      .select({ count: count() })
      .from(schema.users)
      .where(whereClause);

    const total = countResult?.count || 0;

    // Get paginated data
    const data = await db.query.users.findMany({
      where: whereClause,
      offset,
      limit,
      orderBy: [desc(schema.users.createdAt)],
    });

    return {
      data,
      pagination: {
        total,
        page,
        limit: limit || total,
      },
    };
  },
  getUserWithProfile: async (id: string): Promise<UserEntity | undefined> => {
    return await db.query.users.findFirst({
      where: eq(schema.users.id, id),
    });
  },
  createUser: async (data: CreateUserReq): Promise<UserEntity[]> => {
    return await db.insert(schema.users).values(data).returning();
  },
  updateUser: async (
    id: string,
    data: UpdateUserReq | UpdateUserProfileReq
  ): Promise<UserEntity[]> => {
    return await db.update(schema.users).set(data).where(eq(schema.users.id, id)).returning();
  },
  setEmail: async (id: string, email: string): Promise<UserEntity | undefined> => {
    const [user] = await db
      .update(schema.users)
      .set({ email, updatedAt: new Date() })
      .where(eq(schema.users.id, id))
      .returning();

    return user;
  },
  setImageObjectKey: async (
    id: string,
    column: UserImageColumn,
    objectKey: string | null
  ): Promise<UserEntity | undefined> => {
    const [user] = await db
      .update(schema.users)
      .set({ [column]: objectKey, updatedAt: new Date() })
      .where(eq(schema.users.id, id))
      .returning();

    return user;
  },
  deleteUser: async (id: string): Promise<UserEntity[]> => {
    return await db.delete(schema.users).where(eq(schema.users.id, id)).returning();
  },
};
