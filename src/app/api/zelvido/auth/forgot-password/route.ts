// app/api/auth/forgot-password/route.ts

import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "../../../../../lib/db";
import { ok, fail } from "../../../../../lib/utils";

// POST /api/auth/forgot-password
// Body: { phone, newPassword }
// No OTP verification - phone number hi identity check hai.

export async function POST(req: NextRequest) {
  try {
    const { phone, newPassword } = await req.json();

    if (!phone?.trim()) {
      return fail("Phone number is required");
    }

    if (!newPassword || newPassword.length < 6) {
      return fail("Password must be at least 6 characters");
    }

    const phoneNumber = phone.trim();

    const [users]: any = await db.query(
      "SELECT id FROM user WHERE phone = ? LIMIT 1",
      [phoneNumber]
    );

    if (users.length === 0) {
      return fail("No account found with this phone number", 404);
    }

    const userId = users[0].id;
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      `
      UPDATE user
      SET password = ?, updatedAt = NOW()
      WHERE id = ?
      `,
      [hashedPassword, userId]
    );

    // Purane sabhi sessions revoke kar dein
    await db.query(
      "DELETE FROM usertoken WHERE userId = ?",
      [userId]
    );

    return ok({
      message: "Password reset successful. Please login with your new password.",
    });
  } catch (error: any) {
    return fail(error.message || "Password reset failed");
  }
}
