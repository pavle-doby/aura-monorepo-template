import {
  AcceptUserTermsRes,
  CompleteUserImageUploadRes,
  CompleteUserOnboardingRes,
  CompleteImageUploadReq,
  CreateUserReq,
  CreateUserRes,
  DeleteUserImageRes,
  DeleteUserRes,
  ErrorCodeAuth,
  ErrorCodeUser,
  GetAllUsersReq,
  TERMS_VERSION,
  GetAllUsersRes,
  GetUserRes,
  InitializeImageUploadReq,
  USER_IMAGE_UPLOAD_RULES,
  InitializeImageUploadRes,
  UpdateUserEmailReq,
  UpdateUserEmailRes,
  UpdateUserPasswordReq,
  UpdateUserReq,
  UpdateUserRes,
  UpdateUserPreferencesReq,
  UpdateUserPreferencesRes,
  UpdateUserProfileReq,
  UpdateUserProfileRes,
  User,
  UserImageKind,
} from "@repo/contract";
import {
  BadRequestError,
  ErrorCode,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  InternalServerError,
  TooManyRequestsError,
} from "@repo/contract";
import { UserEntity } from "@repo/db-schema";
import { createIsolatedSupabaseClient, supabase } from "api/adapters";
import { logger } from "api/logger";
import { imageUploadsService } from "api/modules/uploads/services/imageUploadsService";
import { usersRepository, type UserImageColumn } from "../repository/usersRepository";
import { PaginationReqExtended } from "api/middleware/pagination";
import { toUserDto } from "./toUserDto";

// Where each kind of user image keeps its R2 key
const IMAGE_COLUMNS: Record<UserImageKind, UserImageColumn> = {
  avatar: "avatarObjectKey",
};

async function getUserEntity(authUserId: string): Promise<UserEntity> {
  const user = await usersRepository.getUserByAuthUserId(authUserId);

  if (!user) {
    throw new NotFoundError({ code: ErrorCodeUser.NOT_FOUND });
  }

  return user;
}

// Re-checks the current password by signing in on a throwaway client (its session is the
// caller's to sign out), so a stolen access token alone can't change the email or password
async function signInWithCurrentPassword(
  email: string,
  password: string
): Promise<ReturnType<typeof createIsolatedSupabaseClient>> {
  const client = createIsolatedSupabaseClient();
  const { error } = await client.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.status === 429) {
      throw new TooManyRequestsError({ code: ErrorCodeAuth.RATE_LIMIT_EXCEEDED, error });
    }

    throw new BadRequestError({ code: ErrorCodeUser.WRONG_PASSWORD, error });
  }

  return client;
}

// Best effort: the change itself already succeeded, so a failed sign-out is only logged
async function signOutOtherSessions(accessToken: string): Promise<void> {
  const { error } = await supabase.auth.admin.signOut(accessToken, "others");

  if (error) {
    logger.warn({ err: error }, "Signing out other sessions failed");
  }
}

export const usersService = {
  getByAuthUserId: async (authUserId: string): Promise<User> => {
    return toUserDto(await getUserEntity(authUserId));
  },
  getByEmail: async (email: string): Promise<User> => {
    const userDb = await usersRepository.getByEmail(email);

    if (!userDb) {
      throw new NotFoundError({ code: ErrorCodeUser.NOT_FOUND });
    }

    return toUserDto(userDb);
  },
  updateProfile: async (
    authUserId: string,
    profile: UpdateUserProfileReq
  ): Promise<UpdateUserProfileRes> => {
    const user = await getUserEntity(authUserId);
    const owner = await usersRepository.getByUsername(profile.username);

    if (owner && owner.id !== user.id) {
      throw new ConflictError({ code: ErrorCodeUser.USERNAME_TAKEN });
    }

    const [userRes] = await usersRepository.updateUser(user.id, {
      ...profile,
      bio: profile.bio || null,
    });

    if (!userRes) {
      throw new InternalServerError();
    }

    return toUserDto(userRes);
  },
  updateEmail: async (
    authUserId: string,
    accessToken: string,
    { email, currentPassword, signOutOthers }: UpdateUserEmailReq
  ): Promise<UpdateUserEmailRes> => {
    const user = await getUserEntity(authUserId);
    const client = await signInWithCurrentPassword(user.email, currentPassword);
    await client.auth.signOut({ scope: "local" });

    // ponytail: the email changes right away, without a confirmation link to the new address;
    // switch to Supabase's email-change flow (and sync users.email on confirm) if ownership matters
    const { error } = await supabase.auth.admin.updateUserById(authUserId, {
      email,
      email_confirm: true,
    });

    if (error) {
      if (error.code === "email_exists") {
        throw new ConflictError({ code: ErrorCodeUser.EMAIL_TAKEN, error });
      }

      throw new BadRequestError({ code: error.code || ErrorCodeAuth.BAD_REQUEST, error });
    }

    const updated = await usersRepository.setEmail(user.id, email);

    if (!updated) {
      throw new InternalServerError();
    }

    if (signOutOthers) {
      await signOutOtherSessions(accessToken);
    }

    return toUserDto(updated);
  },
  updatePassword: async (
    authUserId: string,
    accessToken: string,
    { currentPassword, password, signOutOthers }: UpdateUserPasswordReq
  ): Promise<void> => {
    const user = await getUserEntity(authUserId);
    const client = await signInWithCurrentPassword(user.email, currentPassword);
    const { error } = await client.auth.updateUser({ password });
    await client.auth.signOut({ scope: "local" });

    if (error) {
      if (error.code === "same_password") {
        throw new BadRequestError({ code: ErrorCodeAuth.SAME_PASSWORD, error });
      }

      throw new BadRequestError({ code: error.code || ErrorCodeAuth.BAD_REQUEST, error });
    }

    if (signOutOthers) {
      await signOutOtherSessions(accessToken);
    }
  },
  completeOnboarding: async (authUserId: string): Promise<CompleteUserOnboardingRes> => {
    const user = await getUserEntity(authUserId);
    await usersRepository.completeOnboarding(user.id);
    return usersService.getByAuthUserId(authUserId);
  },
  // Records that the user accepted the current Terms of Service and Privacy Policy
  acceptTerms: async (authUserId: string): Promise<AcceptUserTermsRes> => {
    const user = await getUserEntity(authUserId);
    const updated = await usersRepository.acceptTerms(user.id, TERMS_VERSION);

    if (!updated) {
      throw new InternalServerError();
    }

    return toUserDto(updated);
  },
  // User images (avatar): uploaded straight to R2, then saved right away (no form to submit)
  initializeImageUpload: async (
    authUserId: string,
    kind: UserImageKind,
    dto: InitializeImageUploadReq
  ): Promise<InitializeImageUploadRes> => {
    const user = await getUserEntity(authUserId);
    return imageUploadsService.initialize(
      imageUploadsService.keyPrefix(user.id, kind),
      dto,
      USER_IMAGE_UPLOAD_RULES[kind]
    );
  },
  completeImageUpload: async (
    authUserId: string,
    kind: UserImageKind,
    { objectKey }: CompleteImageUploadReq
  ): Promise<CompleteUserImageUploadRes> => {
    const user = await getUserEntity(authUserId);
    await imageUploadsService.verify(
      objectKey,
      imageUploadsService.keyPrefix(user.id, kind),
      USER_IMAGE_UPLOAD_RULES[kind]
    );

    const column = IMAGE_COLUMNS[kind];
    const updated = await usersRepository.setImageObjectKey(user.id, column, objectKey);

    if (!updated) {
      throw new InternalServerError();
    }

    // The old file goes only after the DB points at the new one
    const oldKey = user[column];
    if (oldKey && oldKey !== objectKey) {
      await imageUploadsService.deleteQuietly([oldKey]);
    }

    return toUserDto(updated);
  },
  deleteImage: async (authUserId: string, kind: UserImageKind): Promise<DeleteUserImageRes> => {
    const user = await getUserEntity(authUserId);
    const column = IMAGE_COLUMNS[kind];
    const updated = await usersRepository.setImageObjectKey(user.id, column, null);

    if (!updated) {
      throw new InternalServerError();
    }

    const oldKey = user[column];
    if (oldKey) {
      await imageUploadsService.deleteQuietly([oldKey]);
    }

    return toUserDto(updated);
  },
  getUserPreferences: async (authUserId: string): Promise<UpdateUserPreferencesRes> => {
    const user = await usersRepository.getUserByAuthUserId(authUserId);
    const preferences = user && (await usersRepository.getUserPreferences(user.id));

    if (!preferences) {
      throw new NotFoundError({ code: ErrorCodeUser.NOT_FOUND });
    }

    return preferences;
  },
  updateUserPreferences: async (
    authUserId: string,
    data: UpdateUserPreferencesReq
  ): Promise<UpdateUserPreferencesRes> => {
    const user = await usersRepository.getUserByAuthUserId(authUserId);
    const preferences = user && (await usersRepository.updateUserPreferences(user.id, data));

    if (!preferences) {
      throw new NotFoundError({ code: ErrorCodeUser.NOT_FOUND });
    }

    return preferences;
  },
  getAllUsersWithProfiles: async (
    dto: GetAllUsersReq<PaginationReqExtended>
  ): Promise<GetAllUsersRes> => {
    const { data, pagination } = await usersRepository.getAllUsersWithProfiles(dto);
    return { data: data.map(toUserDto), pagination };
  },
  getUserWithProfile: async (id: string): Promise<GetUserRes> => {
    const user = await usersRepository.getUserWithProfile(id);
    return user ? toUserDto(user) : undefined;
  },
  createUser: async (user: CreateUserReq): Promise<CreateUserRes> => {
    const existingUser = await usersRepository.getUserByAuthUserId(user.authUserId);

    if (existingUser) {
      throw new ConflictError({ code: ErrorCodeUser.ALREADY_EXISTS });
    }

    const [userRes] = await usersRepository.createUser(user);

    if (!userRes) {
      throw new InternalServerError();
    }

    return toUserDto(userRes);
  },
  updateUser: async (
    id: string,
    user: UpdateUserReq,
    authUserId: string
  ): Promise<UpdateUserRes> => {
    // Users edit only themselves; admins edit anyone and are the only ones who can change a role
    const caller = await usersRepository.getUserByAuthUserId(authUserId);
    const isAdmin = caller?.role === "admin";
    if (!caller || (caller.id !== id && !isAdmin) || (user.role !== undefined && !isAdmin)) {
      throw new ForbiddenError({ code: ErrorCode.FORBIDDEN });
    }

    const existingUser = await usersRepository.getUserWithProfile(id);

    if (!existingUser) {
      throw new NotFoundError({ code: ErrorCodeUser.NOT_FOUND });
    }

    const [userRes] = await usersRepository.updateUser(id, user);
    return userRes ? toUserDto(userRes) : undefined;
  },
  deleteUser: async (id: string): Promise<DeleteUserRes> => {
    const [user] = await usersRepository.deleteUser(id);

    if (!user) {
      return undefined;
    }

    const imageKeys = Object.values(IMAGE_COLUMNS)
      .map((column) => user[column])
      .filter((key): key is string => !!key);
    await imageUploadsService.deleteQuietly(imageKeys);

    return toUserDto(user);
  },
};
