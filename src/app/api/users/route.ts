// ============================================================
// Route Handler — Users (list + create)
// ============================================================
// The browser's API for users (called from features/users/api/service.ts).
// Each handler checks auth, then calls the server data layer in
// features/users/api/data.ts.
// ============================================================

import { createUser, getUsers, UserError } from '@/features/users/api/data';
import { userSchema } from '@/features/users/schemas/user';
import { OVERVIEW_TAG } from '@/features/overview/api/data';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

function errorResponse(error: unknown) {
  if (error instanceof UserError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
}

export async function GET(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = request.nextUrl;

  try {
    const data = await getUsers({
      page: Number(searchParams.get('page') ?? 1),
      limit: Number(searchParams.get('limit') ?? 10),
      roles: searchParams.get('roles') ?? undefined,
      search: searchParams.get('search') ?? undefined,
      sort: searchParams.get('sort') ?? undefined
    });
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = userSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input.' },
      { status: 400 }
    );
  }

  try {
    const user = await createUser(parsed.data);
    revalidateTag(OVERVIEW_TAG, { expire: 0 });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
