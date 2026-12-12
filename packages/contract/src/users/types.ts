import { z } from "zod";
import { UserEntity } from "@repo/db-schema";
import { PaginationReq, PaginationRes, Search } from "../shared";
import {
  UserGetAllQuerySchema,
  UserEmailPutQuerySchema,
  UserImageParamsSchema,
  UserPasswordPutQuerySchema,
  UserPostQuerySchema,
  UserPreferencesPutQuerySchema,
  UserPreferencesSchema,
  UserProfilePutQuerySchema,
  UserPutQuerySchema,
  UserSchema,
} from "./schemas";

export type User = z.infer<typeof UserSchema>;

export type UserExtended = User & {};

export type UserRole = UserEntity["role"];

export type FilterUser = {
  role?: UserRole;
  requiresFileUpload?: boolean;
};

// GET /users → get all users
export type GetAllUsersReq<Pagination = PaginationReq> = Pagination &
  Partial<Search> &
  z.infer<typeof UserGetAllQuerySchema>;
export type GetAllUsersRes = PaginationRes<UserExtended>;

// GET /users/:id → get user by id
export type GetUserReq = Pick<User, "id">;
export type GetUserRes = UserExtended | undefined;

// POST /users → create new user
export type CreateUserReq = z.infer<typeof UserPostQuerySchema>;
export type CreateUserRes = User;

// PUT /users/:id → update user by id
export type UpdateUserReq = z.infer<typeof UserPutQuerySchema>;
export type UpdateUserRes = User | undefined;

// PUT /users/self/profile → update own profile info
export type UpdateUserProfileReq = z.infer<typeof UserProfilePutQuerySchema>;
export type UpdateUserProfileRes = User;

// POST /users/self/terms/accept → accept the current Terms of Service and Privacy Policy
export type AcceptUserTermsRes = User;

// POST /users/self/onboarding/complete → mark onboarding as finished
export type CompleteUserOnboardingRes = User;

// PUT /users/self/email → change own sign-in email
export type UpdateUserEmailReq = z.infer<typeof UserEmailPutQuerySchema>;
export type UpdateUserEmailRes = User;

// PUT /users/self/password → change own password
export type UpdateUserPasswordReq = z.infer<typeof UserPasswordPutQuerySchema>;

// POST /users/self/images/:kind/uploads → presigned R2 upload for a new image of that kind
// POST /users/self/images/:kind/uploads/complete → check the uploaded file and save it
// DELETE /users/self/images/:kind → remove that image
export type UserImageParams = z.infer<typeof UserImageParamsSchema>;
export type UserImageKind = UserImageParams["kind"];
export type CompleteUserImageUploadRes = User;
export type DeleteUserImageRes = User;

export type UserPreferences = z.infer<typeof UserPreferencesSchema>;
export type UpdateUserPreferencesReq = z.infer<typeof UserPreferencesPutQuerySchema>;
export type UpdateUserPreferencesRes = UserPreferences;

// DELETE /users/:id → delete user by id
export type DeleteUserRes = User | undefined;
