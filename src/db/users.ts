import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

const DEFAULT_ADMIN_EMAILS = ['yaswanthpasam107@gmail.com'];

function isAuthorizedAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const envList = (process.env.FACULTY_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return DEFAULT_ADMIN_EMAILS.includes(normalized) || envList.includes(normalized);
}

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const existingRole = existing[0]?.role;
    const assignedRole =
      existingRole === 'admin' || existingRole === 'faculty'
        ? existingRole
        : isAuthorizedAdminEmail(email)
          ? 'admin'
          : 'student';

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
        role: assignedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || null,
          role: assignedRole,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to upsert user:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}
