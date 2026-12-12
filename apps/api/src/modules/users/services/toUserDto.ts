import { User } from "@repo/contract";
import { UserEntity } from "@repo/db-schema";
import { r2Adapter } from "api/adapters";

function publicUrl(objectKey: string | null): string | null {
  return objectKey ? r2Adapter.publicUrl(objectKey) : null;
}

// DB row → API user: drops internal columns and turns the images' R2 keys into public URLs
export function toUserDto(user: UserEntity): User {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    avatarUrl: publicUrl(user.avatarObjectKey),
    bio: user.bio,
    role: user.role,
    onboardingCompletedAt: user.onboardingCompletedAt,
    termsAcceptedAt: user.termsAcceptedAt,
  };
}
