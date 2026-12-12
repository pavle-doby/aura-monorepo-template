import { registry } from "api/openapi/registry";
import { UserSchema, UserPreferencesSchema, PaginatedUsersSchema } from "api/openapi/schemas";
import {
  ImageUploadBodySchema,
  ImageUploadCompleteBodySchema,
  ImageUploadResponseSchema,
  UserEmailPutQuerySchema,
  UserGetAllQuerySchema,
  UserImageParamsSchema,
  UserPasswordPutQuerySchema,
  UserPostQuerySchema,
  UserPreferencesPutQuerySchema,
  UserProfilePutQuerySchema,
  UserPutQuerySchema,
} from "@repo/contract";
import { ParamsIdSchema, SearchSchema, ApiErrorSchema } from "@repo/contract";
import { PaginationParams } from "api/middleware/pagination";

// GET /users/self
registry.registerPath({
  method: "get",
  path: "/v1/users/self",
  operationId: "getUserSelf",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "Current authenticated user",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// PUT /users/self/profile
registry.registerPath({
  method: "put",
  path: "/v1/users/self/profile",
  operationId: "updateUserProfile",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { "application/json": { schema: UserProfilePutQuerySchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: "Profile updated",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// PUT /users/self/email
registry.registerPath({
  method: "put",
  path: "/v1/users/self/email",
  operationId: "updateUserEmail",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { "application/json": { schema: UserEmailPutQuerySchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: "Email changed",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// PUT /users/self/password
registry.registerPath({
  method: "put",
  path: "/v1/users/self/password",
  operationId: "updateUserPassword",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { "application/json": { schema: UserPasswordPutQuerySchema } },
      required: true,
    },
  },
  responses: {
    200: { description: "Password changed" },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// POST /users/self/onboarding/complete
registry.registerPath({
  method: "post",
  path: "/v1/users/self/onboarding/complete",
  operationId: "completeUserOnboarding",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "Onboarding completed",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// POST /users/self/terms/accept
registry.registerPath({
  method: "post",
  path: "/v1/users/self/terms/accept",
  operationId: "acceptUserTerms",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "Terms of Service and Privacy Policy accepted",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// POST /users/self/images/{kind}/uploads
registry.registerPath({
  method: "post",
  path: "/v1/users/self/images/{kind}/uploads",
  operationId: "initializeUserImageUpload",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    params: UserImageParamsSchema,
    body: {
      content: { "application/json": { schema: ImageUploadBodySchema } },
      required: true,
    },
  },
  responses: {
    201: {
      description:
        "Presigned R2 upload for a new avatar, cover photo, cutout or wallpaper image / video",
      content: { "application/json": { schema: ImageUploadResponseSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// POST /users/self/images/{kind}/uploads/complete
registry.registerPath({
  method: "post",
  path: "/v1/users/self/images/{kind}/uploads/complete",
  operationId: "completeUserImageUpload",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    params: UserImageParamsSchema,
    body: {
      content: { "application/json": { schema: ImageUploadCompleteBodySchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: "Image saved; returns the updated user",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// DELETE /users/self/images/{kind}
registry.registerPath({
  method: "delete",
  path: "/v1/users/self/images/{kind}",
  operationId: "deleteUserImage",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: { params: UserImageParamsSchema },
  responses: {
    200: {
      description: "Image removed; returns the updated user",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// GET /users/preferences
registry.registerPath({
  method: "get",
  path: "/v1/users/preferences",
  operationId: "getUserPreferences",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "Current authenticated user's preferences",
      content: { "application/json": { schema: UserPreferencesSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// PUT /users/preferences
registry.registerPath({
  method: "put",
  path: "/v1/users/preferences",
  operationId: "updateUserPreferences",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { "application/json": { schema: UserPreferencesPutQuerySchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: "Preferences updated",
      content: { "application/json": { schema: UserPreferencesSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// GET /users
registry.registerPath({
  method: "get",
  path: "/v1/users",
  operationId: "getUsers",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    query: PaginationParams
      //
      .extend(SearchSchema.shape)
      .extend(UserGetAllQuerySchema.shape),
  },
  responses: {
    200: {
      description: "Paginated list of users",
      content: { "application/json": { schema: PaginatedUsersSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// GET /users/:id
registry.registerPath({
  method: "get",
  path: "/v1/users/{id}",
  operationId: "getUser",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    params: ParamsIdSchema,
  },
  responses: {
    200: {
      description: "User by ID",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// POST /users
registry.registerPath({
  method: "post",
  path: "/v1/users",
  operationId: "createUser",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { "application/json": { schema: UserPostQuerySchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: "User created",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// PUT /users/:id
registry.registerPath({
  method: "put",
  path: "/v1/users/{id}",
  operationId: "updateUser",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    params: ParamsIdSchema,
    body: {
      content: { "application/json": { schema: UserPutQuerySchema } },
      required: true,
    },
  },
  responses: {
    200: {
      description: "User updated",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});

// DELETE /users/:id
registry.registerPath({
  method: "delete",
  path: "/v1/users/{id}",
  operationId: "deleteUser",
  tags: ["Users"],
  security: [{ bearerAuth: [] }],
  request: {
    params: ParamsIdSchema,
  },
  responses: {
    200: {
      description: "User deleted",
      content: { "application/json": { schema: UserSchema } },
    },
    default: {
      description: "Error",
      content: { "application/json": { schema: ApiErrorSchema } },
    },
  },
});
