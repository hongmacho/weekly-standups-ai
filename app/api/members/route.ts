import { membersRepository } from '@/lib/repository';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const teamId = searchParams.get('teamId');

    if (teamId) {
      const members = await membersRepository.findByTeamId(Number(teamId));
      return NextResponse.json({ success: true, data: members });
    }

    const members = await membersRepository.findAll();
    return NextResponse.json({ success: true, data: members });
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json(
      { success: false, error: '멤버 목록을 불러올 수 없습니다' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { teamId, name, email, role } = body;

    if (!teamId || !name) {
      return NextResponse.json(
        { success: false, error: '팀 ID와 이름은 필수입니다' },
        { status: 400 }
      );
    }

    const member = await membersRepository.create({
      teamId: Number(teamId),
      name,
      email,
      role: role || 'member',
    });
    return NextResponse.json({ success: true, data: member }, { status: 201 });
  } catch (error) {
    console.error('Error creating member:', error);
    return NextResponse.json(
      { success: false, error: '멤버를 추가할 수 없습니다' },
      { status: 500 }
    );
  }
}
