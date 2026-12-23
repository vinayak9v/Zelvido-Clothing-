// app/api/auth/login/route.ts

import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import db from "../../../../../lib/db";
import { ok, fail, signToken } from "../../../../../lib/utils";

// POST /api/auth/login
// Body: { phone, password }

export async function POST(req: NextRequest) {
  try {
    const { phone, password } = await req.json();

    if (!phone?.trim()) {
      return fail("Phone number is required");
    }

    if (!password) {
      return fail("Password is required");
    }

    const [users]: any = await db.query(
      `
      SELECT *
      FROM user
      WHERE phone = ?
      LIMIT 1
      `,
      [phone.trim()]
    );

    if (users.length === 0) {
      return fail("Invalid credentials", 401);
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return fail("Invalid credentials", 401);
    }

    const token = signToken({
      userId: user.id,
    });

    // Save token
    await db.query(
      `
      INSERT INTO usertoken
      (userId, token, createdAt)
      VALUES (?, ?, NOW())
      `,
      [user.id, token]
    );

    return ok({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error: any) {
    return fail(error.message);
  }
}