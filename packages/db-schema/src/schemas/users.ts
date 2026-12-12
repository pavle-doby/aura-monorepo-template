import { pgTable, varchar, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { userRoleEnum } from "./enums";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  authUserId: uuid("auth_user_id").notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  // Null until the user picks one in onboarding (Postgres allows many nulls in a unique column)
  username: varchar("username", { length: 255 }).unique(),
  // R2 object key of the uploaded avatar; the API turns it into a public URL
  avatarObjectKey: text("avatar_object_key"),
  bio: text("bio"),
  role: userRoleEnum("role").notNull().default("user"),
  onboardingCompletedAt: timestamp("onboarding_completed_at", { withTimezone: true }),
  // When the user accepted the Terms of Service and Privacy Policy, and which version
  // (TERMS_VERSION in @repo/contract). Null for accounts that haven't accepted yet.
  termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }),
  termsVersion: varchar("terms_version", { length: 32 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
