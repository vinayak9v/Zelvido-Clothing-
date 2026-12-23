// app/api/auth/register/route.ts

import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "../../../../../lib/db";
import { ok, fail, signToken } from "../../../../../lib/utils";

// POST /api/auth/register
// Body: { name, phone, password }

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { name, phone, password } = body;

    if (!name?.trim()) {
      return fail("Name is required");
    }

    if (!phone?.trim()) {
      return fail("Phone is required");
    }

    if (!password || password.length < 6) {
      return fail("Password must be at least 6 characters");
    }

    const phoneNumber = phone.trim();

    // Check phone exists
    const [phoneRows]: any = await db.query(
      "SELECT id FROM user WHERE phone = ? LIMIT 1",
      [phoneNumber]
    );

    if (phoneRows.length > 0) {
      return fail("Phone number already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result]: any = await db.query(
      `
      INSERT INTO user (
        name,
        phone,
        password,
        isVerified,
        createdAt,
        updatedAt
      )
      VALUES (?, ?, ?, 1, NOW(), NOW())
      `,
      [
        name.trim(),
        phoneNumber,
        hashedPassword,
      ]
    );

    const userId = result.insertId;

    // Register ke baad seedha login kar dein (no OTP step)
    const token = signToken({ userId });

    await db.query(
      `
      INSERT INTO usertoken
      (userId, token, createdAt)
      VALUES (?, ?, NOW())
      `,
      [userId, token]
    );

    return ok(
      {
        token,
        user: {
          id: userId,
          name: name.trim(),
          phone: phoneNumber,
        },
      },
      201
    );
  } catch (error: any) {
    return fail(error.message || "Registration failed");
  }
}
