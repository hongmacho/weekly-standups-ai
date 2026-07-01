import { updatesRepository } from '@/lib/repository';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const teamId = searchParams.get('teamId');
    const weekOf = searchParams.get('weekOf');

    if (teamId && weekOf) {
      const updates = await updatesRepository.findByTeamIdAndWeek(Number(teamId), weekOf);
      return NextResponse.json({ success: true, data: updates });
    }

    if (teamId) {
      const updates = await updatesRepository.findByTeamId(Number(teamId));
      return NextResponse.json({ success: true, data: updates });
    }

    if (weekOf) {
      const updates = await updatesRepository.findByWeekOf(weekOf);
      return NextResponse.json({ success: true, data: updates });
    }

    const updates = await updatesRepository.findAll();
    return NextResponse.json({ success: true, data: updates });
  } catch (error) {
    console.error('Error fetching updates:', error);
    return NextResponse.json(
      { success: false, error: '업데이트를 불러올 수 없습니다' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { memberId, teamId, weekOf, thisWeek, nextWeek, blockers } = body;

    if (!memberId || !teamId || !weekOf) {
      return NextResponse.json(
        { success: false, error: '필수 필드가 누락되었습니다' },
        { status: 400 }
      );
    }

    const update = await updatesRepository.create({
      memberId: Number(memberId),
      teamId: Number(teamId),
      weekOf,
      thisWeek,
      nextWeek,
      blockers,
    });
    return NextResponse.json({ success: true, data: update }, { status: 201 });
  } catch (error) {
    console.error('Error creating update:', error);
    return NextResponse.json(
      { success: false, error: '업데이트를 저장할 수 없습니다' },
      { status: 500 }
    );
  }
}
