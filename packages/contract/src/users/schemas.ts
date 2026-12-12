import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";
import { userPreferences, users } from "@repo/db-schema";
import { userRoleEnum } from "@repo/db-schema";
import { USER_IMAGE_KINDS } from "./consts";

// The API stores the images' R2 keys and sends their public URLs instead
export const UserSchema = createSelectSchema(users, {
  role: z.enum(userRoleEnum.enumValues),
})
  .omit({
    authUserId: true,
    avatarObjectKey: true,
    termsVersion: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    avatarUrl: z.url().nullable(),
  });

export const UserGetAllQuerySchema = createSelectSchema(users, {
  role: z.enum(userRoleEnum.enumValues).optional(),
})
  .pick({ role: true })
  .partial();

export const UserPostQuerySchema = createInsertSchema(users, {
  role: z.enum(userRoleEnum.enumValues).optional(),
}).omit({
  id: true,
  // Set only through the image upload endpoints, which check the file
  avatarObjectKey: true,
  // Set only by the user accepting the terms (POST /users/self/terms/accept)
  termsAcceptedAt: true,
  termsVersion: true,
  createdAt: true,
  updatedAt: true,
});

export const UserPutQuerySchema = createUpdateSchema(users, {
  role: z.enum(userRoleEnum.enumValues).optional(),
})
  .omit({
    id: true,
    authUserId: true,
    email: true,
    // Set only through the image upload endpoints, which check the file
    avatarObjectKey: true,
    // Set only by the user accepting the terms (POST /users/self/terms/accept)
    termsAcceptedAt: true,
    termsVersion: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial();

export const UserProfilePutQuerySchema = z.object({
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9._]+$/),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  bio: z.string().trim().max(160).nullable().optional(),
});

// Email and password changes re-check the current password; signOutOthers revokes every
// other session (the device making the change stays signed in)
export const UserEmailPutQuerySchema = z.object({
  email: z.email(),
  currentPassword: z.string().min(1),
  signOutOthers: z.boolean().optional(),
});

export const UserPasswordPutQuerySchema = z.object({
  currentPassword: z.string().min(1),
  password: z.string().min(6),
  signOutOthers: z.boolean().optional(),
});

// Which of the user's own images an upload / delete is for
export const UserImageParamsSchema = z.object({
  kind: z.enum(USER_IMAGE_KINDS),
});

export const UserPreferencesSchema = createSelectSchema(userPreferences).pick({
  theme: true,
  language: true,
});

export const UserPreferencesPutQuerySchema = UserPreferencesSchema;
