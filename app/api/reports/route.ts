import { reportsRepository, updatesRepository, membersRepository } from '@/lib/repository';
import { NextRequest, NextResponse } from 'next/server';

interface ActionItem {
  task: string;
  owner?: string;
  dueDate?: string;
}

interface UpdateData {
  memberId: number;
  thisWeek?: string | null;
  nextWeek?: string | null;
  blockers?: string | null;
}

interface MemberData {
  id: number;
  name: string;
}

function generateSummary(updates: UpdateData[], teamMembers: MemberData[]): {
  summary: string;
  actionItems: ActionItem[];
} {
  const actions: ActionItem[] = [];
  const achievements: string[] = [];
  const nextWeekPlans: string[] = [];
  const blockers: string[] = [];

  updates.forEach((update) => {
    const member = teamMembers.find((m) => m.id === update.memberId);
    const memberName = member?.name || '미지정';

    if (update.thisWeek) {
      achievements.push(`${memberName}: ${update.thisWeek}`);
    }

    if (update.nextWeek) {
      nextWeekPlans.push(update.nextWeek);
      // Parse action items from next week text
      const actionMatches = update.nextWeek.match(/[\w\s]+/g);
      if (actionMatches) {
        actionMatches.forEach((action: string) => {
          if (action.trim()) {
            actions.push({
              task: action.trim(),
              owner: memberName,
              dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split('T')[0],
            });
          }
        });
      }
    }

    if (update.blockers && update.blockers !== '없음') {
      blockers.push(`${memberName}: ${update.blockers}`);
    }
  });

  const summary = [
    '주요 성과:',
    achievements.map((a) => `- ${a}`).join('\n'),
    '',
    '다음주 계획:',
    nextWeekPlans.map((p) => `- ${p}`).join('\n'),
    ...(blockers.length > 0
      ? [
          '',
          '블로킹 이슈:',
          blockers.map((b) => `- ${b}`).join('\n'),
        ]
      : []),
  ].join('\n');

  return { summary, actionItems: actions.slice(0, 5) };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const teamId = searchParams.get('teamId');
    const weekOf = searchParams.get('weekOf');

    if (teamId && weekOf) {
      const reports = await reportsRepository.findByTeamId(Number(teamId));
      return NextResponse.json({
        success: true,
        data: reports.filter((r) => r.weekOf === weekOf),
      });
    }

    if (teamId) {
      const reports = await reportsRepository.findByTeamId(Number(teamId));
      return NextResponse.json({ success: true, data: reports });
    }

    const reports = await reportsRepository.findAll();
    return NextResponse.json({ success: true, data: reports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { success: false, error: '보고서를 불러올 수 없습니다' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { teamId, weekOf, autoGenerate } = body;

    if (!teamId || !weekOf) {
      return NextResponse.json(
        { success: false, error: '팀 ID와 주차는 필수입니다' },
        { status: 400 }
      );
    }

    let summary = '';
    let actionItems: ActionItem[] = [];

    if (autoGenerate) {
      // Get updates for this team and week
      const teamUpdates = await updatesRepository.findByTeamIdAndWeek(
        Number(teamId),
        weekOf
      );
      const teamMembers = await membersRepository.findByTeamId(Number(teamId));
      const generated = generateSummary(teamUpdates, teamMembers);
      summary = generated.summary;
      actionItems = generated.actionItems;
    }

    const report = await reportsRepository.create({
      teamId: Number(teamId),
      weekOf,
      summary,
      actionItems: actionItems.length > 0 ? JSON.stringify(actionItems) : undefined,
      status: 'draft',
    });

    return NextResponse.json({ success: true, data: report }, { status: 201 });
  } catch (error) {
    console.error('Error creating report:', error);
    return NextResponse.json(
      { success: false, error: '보고서를 생성할 수 없습니다' },
      { status: 500 }
    );
  }
}
