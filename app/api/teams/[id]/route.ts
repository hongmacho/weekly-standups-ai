import { teamsRepository, membersRepository } from '@/lib/repository';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const team = await teamsRepository.findById(Number(id));
    if (!team) {
      return NextResponse.json(
        { success: false, error: '팀을 찾을 수 없습니다' },
        { status: 404 }
      );
    }
    const teamMembers = await membersRepository.findByTeamId(Number(id));
    return NextResponse.json({ success: true, data: { ...team, members: teamMembers } });
  } catch (error) {
    console.error('Error fetching team:', error);
    return NextResponse.json(
      { success: false, error: '팀을 불러올 수 없습니다' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const team = await teamsRepository.update(Number(id), body);
    return NextResponse.json({ success: true, data: team });
  } catch (error) {
    console.error('Error updating team:', error);
    return NextResponse.json(
      { success: false, error: '팀을 수정할 수 없습니다' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await teamsRepository.delete(Number(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting team:', error);
    return NextResponse.json(
      { success: false, error: '팀을 삭제할 수 없습니다' },
      { status: 500 }
    );
  }
}
