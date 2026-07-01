import { membersRepository } from '@/lib/repository';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const member = await membersRepository.findById(Number(id));
    if (!member) {
      return NextResponse.json(
        { success: false, error: '멤버를 찾을 수 없습니다' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: member });
  } catch (error) {
    console.error('Error fetching member:', error);
    return NextResponse.json(
      { success: false, error: '멤버를 불러올 수 없습니다' },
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
    const member = await membersRepository.update(Number(id), body);
    return NextResponse.json({ success: true, data: member });
  } catch (error) {
    console.error('Error updating member:', error);
    return NextResponse.json(
      { success: false, error: '멤버를 수정할 수 없습니다' },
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
    await membersRepository.delete(Number(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting member:', error);
    return NextResponse.json(
      { success: false, error: '멤버를 삭제할 수 없습니다' },
      { status: 500 }
    );
  }
}
