// src/lib/settings.ts -- admin "Settings" se save hone wali store settings
import db from "./db";

export const SETTING_KEYS = [
  "CASHFREE_ENV",
  "CASHFREE_CLIENT_ID",
  "CASHFREE_CLIENT_SECRET",
  "GMAIL_USER",
  "GMAIL_APP_PASSWORD",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

// Ye values admin ko kabhi wapas nahi bheji jaati, sirf "set hai ya nahi"
export const SECRET_KEYS: SettingKey[] = ["CASHFREE_CLIENT_SECRET", "GMAIL_APP_PASSWORD"];

// Table pehli baar use hone par khud ban jaati hai, alag migration chalane ki zaroorat nahi
let tableReady: Promise<unknown> | null = null;

function ensureTable() {
  tableReady ??= db
    .query(
      `CREATE TABLE IF NOT EXISTS \`setting\` (
        \`name\` VARCHAR(100) NOT NULL,
        \`value\` TEXT NULL,
        \`updatedAt\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`name\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
    )
    .catch((err) => {
      tableReady = null;
      throw err;
    });
  return tableReady;
}

// DB mein value ho to wo, warna .env wali value
export async function getSettings(): Promise<Record<SettingKey, string>> {
  await ensureTable();
  const [rows]: any = await db.query(
    "SELECT name, value FROM setting WHERE name IN (?)",
    [SETTING_KEYS]
  );

  const saved: Record<string, string> = {};
  for (const row of rows) saved[row.name] = row.value ?? "";

  const result = {} as Record<SettingKey, string>;
  for (const key of SETTING_KEYS) {
    result[key] = saved[key] || process.env[key] || "";
  }
  return result;
}

export async function saveSettings(values: Partial<Record<SettingKey, string>>) {
  await ensureTable();
  for (const [name, value] of Object.entries(values)) {
    await db.query(
      `INSERT INTO setting (name, value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE value = VALUES(value)`,
      [name, value]
    );
  }
}

export async function getCashfreeConfig() {
  const s = await getSettings();
  const isProd = s.CASHFREE_ENV !== "TEST";

  return {
    clientId: s.CASHFREE_CLIENT_ID,
    clientSecret: s.CASHFREE_CLIENT_SECRET,
    // Frontend ka Cashfree JS SDK isi mode se chalta hai
    mode: isProd ? "production" : "sandbox",
    ordersUrl: isProd
      ? "https://api.cashfree.com/pg/orders"
      : "https://sandbox.cashfree.com/pg/orders",
  };
}
