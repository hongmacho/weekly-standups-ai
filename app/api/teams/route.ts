import { teamsRepository } from '@/lib/repository';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const teams = await teamsRepository.findAll();
    return NextResponse.json({ success: true, data: teams });
  } catch (error) {
    console.error('Error fetching teams:', error);
    return NextResponse.json(
      { success: false, error: '팀 목록을 불러올 수 없습니다' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: '팀 이름은 필수입니다' },
        { status: 400 }
      );
    }

    const team = await teamsRepository.create({ name, description });
    return NextResponse.json({ success: true, data: team }, { status: 201 });
  } catch (error) {
    console.error('Error creating team:', error);
    return NextResponse.json(
      { success: false, error: '팀을 생성할 수 없습니다' },
      { status: 500 }
    );
  }
}
