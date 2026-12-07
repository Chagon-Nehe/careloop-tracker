import bcrypt from "bcryptjs";
import { Prisma, type Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CHECK_FORM, fail, ok, type ServiceResult } from "@/lib/serviceResult";
import type { SessionUser } from "@/lib/session";
import type { MessageResponse } from "@/lib/types";
import type {
  ChangePasswordInput,
  ProfileInput,
  RegisterInput,
} from "@/lib/validation";

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: Role;
  org: string | null;
}

export interface Assignee {
  id: string;
  name: string;
  role: Role;
}

export function getProfile(user: SessionUser): Profile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    org: user.org,
  };
}

export async function updateProfile(
  user: SessionUser,
  input: ProfileInput
): Promise<ServiceResult<Profile>> {
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name: input.name, org: input.org ?? null },
  });
  return ok(getProfile({ ...user, name: updated.name, org: updated.org }));
}

export async function registerUser(
  input: RegisterInput
): Promise<ServiceResult<MessageResponse>> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) {
    return fail(409, CHECK_FORM, {
      email: "An account with this email already exists",
    });
  }

  try {
    await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await bcrypt.hash(input.password, 12),
        role: "clinician",
        org: input.org,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return fail(409, CHECK_FORM, {
        email: "An account with this email already exists",
      });
    }
    throw error;
  }

  return ok({ message: "Account created. You can now sign in." });
}

export async function changePassword(
  user: SessionUser,
  input: ChangePasswordInput
): Promise<ServiceResult<MessageResponse>> {
  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });

  if (
    !record?.passwordHash ||
    !(await bcrypt.compare(input.currentPassword, record.passwordHash))
  ) {
    return fail(400, CHECK_FORM, {
      currentPassword: "That is not your current password",
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(input.newPassword, 12) },
  });
  return ok({ message: "Password changed." });
}

export async function listAssignableUsers(
  roles: Role[],
  excludeUserId?: string
): Promise<Assignee[]> {
  return prisma.user.findMany({
    where: {
      deactivatedAt: null,
      role: { in: roles },
      ...(excludeUserId ? { NOT: { id: excludeUserId } } : {}),
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true },
  });
}
