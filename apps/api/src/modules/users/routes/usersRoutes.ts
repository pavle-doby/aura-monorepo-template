import { Router, Request, Response } from "express";
import { usersController } from "../controllers/usersController";
import { pagination } from "api/middleware/pagination";
import { validate } from "api/middleware/validate";
import {
  ImageUploadBodySchema,
  ImageUploadCompleteBodySchema,
  UserEmailPutQuerySchema,
  UserGetAllQuerySchema,
  UserImageParamsSchema,
  UserPasswordPutQuerySchema,
  UserPostQuerySchema,
  UserPreferencesPutQuerySchema,
  UserProfilePutQuerySchema,
  UserPutQuerySchema,
} from "@repo/contract";
import { ParamsIdSchema, SearchSchema } from "@repo/contract";
import { validateAdminRole } from "api/middleware/validateRole";

const router: Router = Router();

// GET /users/self → fetch current user
router.get(
  //
  "/self",
  async (_req: Request, res: Response) => {
    await usersController.getSelf(res);
  }
);

// PUT /users/self/profile → update current user's profile info
router.put(
  //
  "/self/profile",
  validate(UserProfilePutQuerySchema),
  async (req: Request, res: Response) => {
    await usersController.updateProfile(req, res);
  }
);

// PUT /users/self/email → change current user's sign-in email
router.put(
  //
  "/self/email",
  validate(UserEmailPutQuerySchema),
  async (req: Request, res: Response) => {
    await usersController.updateEmail(req, res);
  }
);

// PUT /users/self/password → change current user's password
router.put(
  //
  "/self/password",
  validate(UserPasswordPutQuerySchema),
  async (req: Request, res: Response) => {
    await usersController.updatePassword(req, res);
  }
);

// POST /users/self/onboarding/complete → mark onboarding as finished
router.post(
  //
  "/self/onboarding/complete",
  async (_req: Request, res: Response) => {
    await usersController.completeOnboarding(res);
  }
);

// POST /users/self/terms/accept → accept the current Terms of Service and Privacy Policy
router.post(
  //
  "/self/terms/accept",
  async (_req: Request, res: Response) => {
    await usersController.acceptTerms(res);
  }
);

// POST /users/self/images/:kind/uploads → presigned R2 URL for a new image (e.g. avatar)
router.post(
  //
  "/self/images/:kind/uploads",
  validate(UserImageParamsSchema, "params"),
  validate(ImageUploadBodySchema),
  async (req: Request, res: Response) => {
    await usersController.initializeImageUpload(req, res);
  }
);

// POST /users/self/images/:kind/uploads/complete → verify the uploaded file and save it
router.post(
  //
  "/self/images/:kind/uploads/complete",
  validate(UserImageParamsSchema, "params"),
  validate(ImageUploadCompleteBodySchema),
  async (req: Request, res: Response) => {
    await usersController.completeImageUpload(req, res);
  }
);

// DELETE /users/self/images/:kind → remove the current user's image of that kind
router.delete(
  //
  "/self/images/:kind",
  validate(UserImageParamsSchema, "params"),
  async (_req: Request, res: Response) => {
    await usersController.deleteImage(res);
  }
);

// GET /users/preferences → fetch current user's preferences
router.get(
  //
  "/preferences",
  async (_req: Request, res: Response) => {
    await usersController.getUserPreferences(res);
  }
);

// PUT /users/preferences → update current user's preferences
router.put(
  //
  "/preferences",
  validate(UserPreferencesPutQuerySchema),
  async (req: Request, res: Response) => {
    await usersController.updateUserPreferences(req, res);
  }
);

// GET /users → get all users
router.get(
  //
  "/",
  validateAdminRole(),
  pagination(),
  validate(SearchSchema, "query"),
  validate(UserGetAllQuerySchema, "query"),
  async (req: Request, res: Response) => {
    await usersController.getAllUsers(req, res);
  }
);

// GET /users/:id → get user by id
router.get(
  //
  "/:id",
  validateAdminRole(),
  validate(ParamsIdSchema, "params"),
  async (req: Request, res: Response) => {
    await usersController.getUser(req, res);
  }
);

// POST /users → create new user
router.post(
  //
  "/",
  validateAdminRole(),
  validate(UserPostQuerySchema),
  async (req: Request, res: Response) => {
    await usersController.createUser(req, res);
  }
);

// PUT /users/:id → update user by id
router.put(
  //
  "/:id",
  validate(ParamsIdSchema, "params"),
  validate(UserPutQuerySchema),
  async (req: Request, res: Response) => {
    await usersController.updateUser(req, res);
  }
);

// DELETE /users/:id → delete user by id
router.delete(
  //
  "/:id",
  validateAdminRole(),
  validate(ParamsIdSchema, "params"),
  async (req: Request, res: Response) => {
    await usersController.deleteUser(req, res);
  }
);

export default router;
