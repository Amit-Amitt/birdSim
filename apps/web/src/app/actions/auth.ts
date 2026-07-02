"use server";

import { prisma } from "@birdsim/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import crypto from "crypto";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const parsed = registerSchema.safeParse({ name, email, password });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "User already exists with this email" };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Create user and auto-verify email for instant usability,
    // or let it be verified. Let's auto-verify for smooth setup.
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "USER",
        emailVerified: new Date(), // Auto-verified for ease of use
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "Something went wrong during registration" };
  }
}

export async function forgotPassword(formData: FormData) {
  const email = formData.get("email") as string;
  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address" };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return success to prevent email enumeration
      return { success: true, message: "If this email is registered, a reset link has been generated." };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600 * 1000); // 1 hour

    // Clean existing tokens for this email/identifier
    await prisma.verificationToken.deleteMany({
      where: { identifier: `reset-password:${email}` },
    });

    await prisma.verificationToken.create({
      data: {
        identifier: `reset-password:${email}`,
        token,
        expires,
      },
    });

    // Output the reset link to terminal for verification
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
    console.log(`[PASSWORD RESET LINK]: ${resetUrl}`);

    return { success: true, message: "Reset link generated. Check console logs for link." };
  } catch (error) {
    console.error("Forgot password error:", error);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function resetPassword(formData: FormData) {
  const token = formData.get("token") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!token || !email || !password || password.length < 6) {
    return { error: "Invalid password or missing fields" };
  }

  try {
    const tokenRecord = await prisma.verificationToken.findFirst({
      where: {
        identifier: `reset-password:${email}`,
        token,
      },
    });

    if (!tokenRecord || tokenRecord.expires < new Date()) {
      return { error: "Reset token has expired or is invalid" };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { email },
        data: { passwordHash },
      }),
      prisma.verificationToken.delete({
        where: { token },
      }),
    ]);

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "Something went wrong resetting your password." };
  }
}
