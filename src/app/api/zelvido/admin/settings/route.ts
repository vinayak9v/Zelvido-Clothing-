// app/api/admin/settings/route.ts

import { NextRequest } from "next/server";
import { ok, fail } from "../../../../../lib/utils";
import { requireAdmin } from "../../../../../lib/adminAuth";
import {
  SETTING_KEYS,
  SECRET_KEYS,
  SettingKey,
  getSettings,
  saveSettings,
} from "../../../../../lib/settings";

// GET /api/admin/settings -- secrets ki value nahi, sirf last 4 characters bhejte hain
export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const settings = await getSettings();
    const values: Record<string, string> = {};
    const secrets: Record<string, string> = {};

    for (const key of SETTING_KEYS) {
      if (SECRET_KEYS.includes(key)) {
        secrets[key] = settings[key] ? `••••${settings[key].slice(-4)}` : "";
      } else {
        values[key] = settings[key];
      }
    }

    return ok({ values, secrets });
  } catch (error: any) {
    return fail(error.message);
  }
}

// PUT /api/admin/settings  Body: { CASHFREE_ENV, CASHFREE_CLIENT_ID, ... }
// Secret field khaali bheji to purani value hi rahegi
export async function PUT(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const updates: Partial<Record<SettingKey, string>> = {};

    for (const key of SETTING_KEYS) {
      if (typeof body[key] !== "string") continue;
      const value = body[key].trim();
      if (SECRET_KEYS.includes(key) && !value) continue;
      updates[key] = value;
    }

    if (updates.CASHFREE_ENV && !["PROD", "TEST"].includes(updates.CASHFREE_ENV)) {
      return fail("CASHFREE_ENV must be PROD or TEST");
    }

    await saveSettings(updates);
    return ok({ message: "Settings saved" });
  } catch (error: any) {
    return fail(error.message);
  }
}
