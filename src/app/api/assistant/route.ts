import { answerQuestion } from '@/features/ai-chat/api/answer';
import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { question?: unknown } | null;
  const question = typeof body?.question === 'string' ? body.question.trim().slice(0, 300) : '';
  if (!question) return NextResponse.json({ error: 'Ask a question.' }, { status: 400 });

  try {
    return NextResponse.json({ answer: await answerQuestion(question) });
  } catch {
    return NextResponse.json({ error: 'Could not read your data.' }, { status: 500 });
  }
}
