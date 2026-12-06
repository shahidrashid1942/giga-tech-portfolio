import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getData, saveData } from '../../../lib/data';
import { meanLanguages } from '../../../lib/github';

export async function POST(req) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || req.headers.get('x-admin') !== pw) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const b = await req.json();
  try {
    if (b.action === 'load') return NextResponse.json({ data: await getData() });
    if (b.action === 'save') {
      await saveData(b.data);
      revalidatePath('/');
      return NextResponse.json({ data: b.data });
    }
    if (b.action === 'languages') {
      const d = await getData();
      d.ghUsers = b.users;
      d.langs = await meanLanguages(b.users);
      await saveData(d);
      revalidatePath('/');
      return NextResponse.json({ data: d });
    }
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
  return NextResponse.json({ error: 'Bad action' }, { status: 400 });
}
