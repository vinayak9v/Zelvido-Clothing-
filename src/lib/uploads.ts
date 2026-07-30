import path from "path";

// Deliberately OUTSIDE public/: `next start` snapshots public/ at boot, so files
// written there after startup 404 until the process restarts -- which also makes
// next/image return "isn't a valid image" for them.
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
