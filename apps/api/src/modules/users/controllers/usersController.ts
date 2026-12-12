import {
  User,
  UserImageParams,
  CompleteUserImageUploadRes,
  CompleteUserOnboardingRes,
  CompleteImageUploadReq,
  DeleteUserImageRes,
  InitializeImageUploadReq,
  InitializeImageUploadRes,
  CreateUserReq,
  CreateUserRes,
  DeleteUserRes,
  GetAllUsersReq,
  GetAllUsersRes,
  GetUserRes,
  UpdateUserEmailReq,
  UpdateUserEmailRes,
  UpdateUserPasswordReq,
  UpdateUserReq,
  UpdateUserRes,
  UpdateUserPreferencesReq,
  UpdateUserPreferencesRes,
  UpdateUserProfileReq,
  UpdateUserProfileRes,
} from "@repo/contract";
import { Request, Response } from "express";
import { usersService } from "../services/usersService";
import { PaginationReqExtended } from "api/middleware/pagination";

export const usersController = {
  getSelf: async (res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const user: User = await usersService.getByAuthUserId(authUserId);
    res.json(user);
  },
  updateProfile: async (_req: Request, res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const reqDto = res.locals.body as UpdateUserProfileReq;
    const user: UpdateUserProfileRes = await usersService.updateProfile(authUserId, reqDto);
    res.json(user);
  },
  updateEmail: async (_req: Request, res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const accessToken: string = res.locals.accessToken;
    const reqDto = res.locals.body as UpdateUserEmailReq;
    const user: UpdateUserEmailRes = await usersService.updateEmail(
      authUserId,
      accessToken,
      reqDto
    );
    res.json(user);
  },
  updatePassword: async (_req: Request, res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const accessToken: string = res.locals.accessToken;
    const reqDto = res.locals.body as UpdateUserPasswordReq;
    await usersService.updatePassword(authUserId, accessToken, reqDto);
    res.status(200).json();
  },
  acceptTerms: async (res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const user: User = await usersService.acceptTerms(authUserId);
    res.json(user);
  },
  completeOnboarding: async (res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const user: CompleteUserOnboardingRes = await usersService.completeOnboarding(authUserId);
    res.json(user);
  },
  initializeImageUpload: async (_req: Request, res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const { kind } = res.locals.params as UserImageParams;
    const reqDto = res.locals.body as InitializeImageUploadReq;
    const upload: InitializeImageUploadRes = await usersService.initializeImageUpload(
      authUserId,
      kind,
      reqDto
    );
    res.status(201).json(upload);
  },
  completeImageUpload: async (_req: Request, res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const { kind } = res.locals.params as UserImageParams;
    const reqDto = res.locals.body as CompleteImageUploadReq;
    const user: CompleteUserImageUploadRes = await usersService.completeImageUpload(
      authUserId,
      kind,
      reqDto
    );
    res.json(user);
  },
  deleteImage: async (res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const { kind } = res.locals.params as UserImageParams;
    const user: DeleteUserImageRes = await usersService.deleteImage(authUserId, kind);
    res.json(user);
  },
  getUserPreferences: async (res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const preferences: UpdateUserPreferencesRes = await usersService.getUserPreferences(authUserId);
    res.json(preferences);
  },
  updateUserPreferences: async (_req: Request, res: Response): Promise<void> => {
    const authUserId: string = res.locals.user.id;
    const reqDto = res.locals.body as UpdateUserPreferencesReq;
    const preferences: UpdateUserPreferencesRes = await usersService.updateUserPreferences(
      authUserId,
      reqDto
    );
    res.json(preferences);
  },
  getAllUsers: async (_req: Request, res: Response): Promise<void> => {
    const dto: GetAllUsersReq<PaginationReqExtended> = {
      ...res.locals.pagination,
      query: res.locals.query.query,
      role: res.locals.query.role,
      requiresFileUpload: res.locals.query.requiresFileUpload,
    };

    const users: GetAllUsersRes = await usersService.getAllUsersWithProfiles(dto);
    res.status(200).json(users);
  },

  getUser: async (_req: Request, res: Response): Promise<void> => {
    const reqDto = res.locals.params as { id: string };
    const resDto: GetUserRes = await usersService.getUserWithProfile(reqDto.id);
    res.status(200).json(resDto);
  },

  createUser: async (_req: Request, res: Response): Promise<void> => {
    const reqDto = res.locals.body as CreateUserReq;
    const resDto: CreateUserRes = await usersService.createUser(reqDto);
    res.status(201).json(resDto);
  },

  updateUser: async (_req: Request, res: Response): Promise<void> => {
    const id = res.locals.params.id;
    const reqDto = res.locals.body as UpdateUserReq;
    const authUserId: string = res.locals.user.id;
    const resDto: UpdateUserRes = await usersService.updateUser(id, reqDto, authUserId);
    res.status(200).json(resDto);
  },

  deleteUser: async (_req: Request, res: Response): Promise<void> => {
    const id = res.locals.params.id;
    const resDto: DeleteUserRes = await usersService.deleteUser(id);
    res.status(200).json(resDto);
  },
};
