import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import { ImportTableRow } from '@/types/import';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const rawBody = await req.text();
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (parseError) {
      console.error('Invalid JSON received ', parseError);
      return NextResponse.json(
        { error: 'Malformed JSON in request body' },
        { status: 400 }
      );
    }
    console.log('Valid JSON received:');
    const { data, filename } = body as { data: ImportTableRow[]; filename: string };

    console.log('Parsed filename:', filename);

    const depositDir = process.env.DEPOSIT_DIR || '/app/temp';
    const filePath = path.resolve(depositDir, filename);

    await writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');

    return NextResponse.json({ message: 'Data saved', path: filePath });
  } catch (error) {
    console.error('Error saving import data:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
