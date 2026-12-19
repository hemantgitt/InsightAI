// ============================================================
// Route Handler — Single User (update + delete)
// ============================================================
// Calls the server data layer in features/users/api/data.ts.
// ============================================================

import { deleteUser, updateUser, UserError } from '@/features/users/api/data';
import { OVERVIEW_TAG } from '@/features/overview/api/data';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

type Params = { params: Promise<{ id: string }> };

function errorResponse(error: unknown) {
  if (error instanceof UserError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const user = await updateUser(id, await request.json());
    revalidateTag(OVERVIEW_TAG, { expire: 0 });
    return NextResponse.json(user);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    await deleteUser(id);
    revalidateTag(OVERVIEW_TAG, { expire: 0 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
