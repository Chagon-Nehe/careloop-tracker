import { NextResponse } from "next/server";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { errorResponse, parseBody, readJson } from "@/lib/apiResponse";
import type { LoginResponse } from "@/lib/types";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = parseBody(loginSchema, await readJson(request));
  if ("response" in parsed) return parsed.response;

  const { email, password } = parsed.data;

  try {
    const result: unknown = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (typeof result === "string" && result.includes("error=")) {
      return errorResponse(401, "Invalid email or password.");
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(401, "Invalid email or password.");
    }
    throw error;
  }

  const body: LoginResponse = { redirectTo: "/profile" };
  return NextResponse.json(body);
}
