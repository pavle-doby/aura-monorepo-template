import type { Request } from "express";
import {
  ErrorCodeAuth,
  ErrorCode,
  AuthLogInUserReq,
  AuthLogInUserRes,
  AuthSignUpUserReq,
  AuthSignUpUserRes,
  AuthRefreshTokenReq,
  AuthRefreshTokenRes,
  AuthForgotPasswordReq,
  AuthResetPasswordReq,
  AuthGoogleUrlReq,
  AuthGoogleUrlRes,
  AuthGoogleReq,
  AuthGoogleRes,
  User,
} from "@repo/contract";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  InternalServerError,
  TooManyRequestsError,
} from "@repo/contract";
import { env } from "api/env";
import { createIsolatedSupabaseClient, supabase } from "api/adapters";
import { authRepository } from "../repository/authRepository";
import { CreateUser } from "../repository/types";
import { toUserDto } from "api/modules/users/services/toUserDto";
import type { UserEntity } from "@repo/db-schema";

// Shared tail of every sign-in: the user's stored preferences plus the public user DTO
async function withPreferences(user: UserEntity) {
  const preferences = await authRepository.getUserPreferences(user.id);

  if (!preferences) {
    throw new InternalServerError({ code: ErrorCode.SERVER_ERROR });
  }

  return { user: toUserDto(user), preferences };
}

// Google's `full_name` → first word as first name, the rest as last name
function splitFullName(fullName: unknown): Pick<CreateUser, "firstName" | "lastName"> {
  const [firstName = null, ...rest] =
    typeof fullName === "string" ? fullName.trim().split(/\s+/).filter(Boolean) : [];
  return { firstName, lastName: rest.join(" ") || null };
}

export const authService = {
  signUp: async ({ dto }: { dto: AuthSignUpUserReq }): Promise<AuthSignUpUserRes> => {
    const { data, error } = await supabase.auth.signUp({
      email: dto.email,
      password: dto.password,
    });

    // Handle Supabase auth errors
    if (error) {
      if (error.status === 429) {
        throw new TooManyRequestsError({
          code: ErrorCodeAuth.RATE_LIMIT_EXCEEDED,
          error,
        });
      }

      throw new BadRequestError({
        code: error.code || ErrorCodeAuth.BAD_REQUEST,
        error: error,
      });
    }

    const authUserId = data.user!.id;

    const user: CreateUser = {
      authUserId,
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: "user",
    };

    const existingUser = await authRepository.getUserByAuthUserId(authUserId);

    if (existingUser) {
      throw new ConflictError({
        code: ErrorCodeAuth.USER_EXISTS,
      });
    }

    const userDb = await authRepository.createUser(user, {
      language: dto.language,
      theme: dto.theme,
    });

    if (!userDb) throw new InternalServerError({ code: ErrorCode.SERVER_ERROR });

    const userDto: User = toUserDto(userDb);

    return {
      user: userDto,
      preferences: { language: dto.language, theme: dto.theme },
      accessToken: data.session?.access_token ?? "",
      refreshToken: data.session?.refresh_token ?? "",
    };
  },

  logIn: async ({ dto }: { dto: AuthLogInUserReq }): Promise<AuthLogInUserRes> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: dto.email,
      password: dto.password,
    });

    // Handle Supabase auth errors
    if (error) {
      throw new BadRequestError({
        code: ErrorCodeAuth.INVALID_CREDENTIALS,
        error,
      });
    }

    const user = await authRepository.getUserByAuthUserId(data.user.id);

    if (!user) {
      throw new NotFoundError({
        code: ErrorCodeAuth.USER_NOT_FOUND,
      });
    }

    return {
      ...(await withPreferences(user)),
      accessToken: data.session?.access_token ?? "",
      refreshToken: data.session?.refresh_token ?? "",
    };
  },

  googleUrl: async ({ dto }: { dto: AuthGoogleUrlReq }): Promise<AuthGoogleUrlRes> => {
    const redirectTo = new URL("/auth/callback", env.WEB_APP_URL);
    if (dto.next) {
      redirectTo.searchParams.set("next", dto.next);
    }

    // Implicit flow (the client default): Supabase returns the tokens in the callback URL's
    // fragment, so the API keeps no state between this call and `google`
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo.toString(), skipBrowserRedirect: true },
    });

    if (error || !data.url) {
      throw new BadRequestError({ code: ErrorCodeAuth.GOOGLE_FAILED, error });
    }

    return { url: data.url };
  },

  google: async ({ dto }: { dto: AuthGoogleReq }): Promise<AuthGoogleRes> => {
    const { data, error } = await supabase.auth.getUser(dto.accessToken);

    if (error || !data.user.email) {
      throw new UnauthorizedError({ code: ErrorCodeAuth.GOOGLE_FAILED, error });
    }

    // Supabase links a Google identity to an existing account with the same email, so a
    // returning email user resolves to their existing row here
    const authUser = data.user;
    const user =
      (await authRepository.getUserByAuthUserId(authUser.id)) ??
      (await authRepository.createUser(
        {
          authUserId: authUser.id,
          email: authUser.email!,
          ...splitFullName(authUser.user_metadata.full_name),
          role: "user",
        },
        { language: dto.language, theme: dto.theme }
      ));

    return {
      ...(await withPreferences(user)),
      accessToken: dto.accessToken,
      refreshToken: dto.refreshToken,
    };
  },

  signOut: async ({ req }: { req: Request }) => {
    const token = req.headers.authorization;

    if (token) {
      // Sign out from Supabase
      await supabase.auth.signOut();
    }

    return;
  },

  refreshToken: async ({ dto }: { dto: AuthRefreshTokenReq }): Promise<AuthRefreshTokenRes> => {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: dto.refreshToken,
    });

    if (error) {
      throw new UnauthorizedError({
        code: ErrorCodeAuth.INVALID_REFRESH_TOKEN,
        error,
      });
    }

    return {
      accessToken: data.session?.access_token ?? "",
      refreshToken: data.session?.refresh_token ?? "",
    };
  },

  forgotPassword: async ({ dto }: { dto: AuthForgotPasswordReq }): Promise<void> => {
    const { error } = await supabase.auth.resetPasswordForEmail(dto.email, {
      redirectTo: `${env.WEB_APP_URL}/auth/reset`,
    });

    // Other errors are swallowed so the response never reveals whether the email exists
    if (error?.status === 429) {
      throw new TooManyRequestsError({
        code: ErrorCodeAuth.RATE_LIMIT_EXCEEDED,
        error,
      });
    }
  },

  resetPassword: async ({ dto }: { dto: AuthResetPasswordReq }): Promise<void> => {
    // verifyOtp stores a session on the client, so never use the shared singleton here
    const client = createIsolatedSupabaseClient();

    const { error: verifyError } = await client.auth.verifyOtp({
      type: "recovery",
      token_hash: dto.tokenHash,
    });

    if (verifyError) {
      if (verifyError.status === 429) {
        throw new TooManyRequestsError({
          code: ErrorCodeAuth.RATE_LIMIT_EXCEEDED,
          error: verifyError,
        });
      }

      throw new BadRequestError({
        code: ErrorCodeAuth.RESET_LINK_INVALID,
        error: verifyError,
      });
    }

    const { error: updateError } = await client.auth.updateUser({ password: dto.password });

    if (updateError) {
      if (updateError.code === "same_password") {
        throw new BadRequestError({
          code: ErrorCodeAuth.SAME_PASSWORD,
          error: updateError,
        });
      }

      throw new BadRequestError({
        code: updateError.code || ErrorCodeAuth.BAD_REQUEST,
        error: updateError,
      });
    }

    // Best effort: log out every other device that still holds the old session
    await client.auth.signOut({ scope: "others" });
  },
};
