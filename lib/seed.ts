import { db } from './db';
import { teams, members, updates, reports } from './schema';
import { sql } from 'drizzle-orm';

async function seed() {
  console.log('Seeding database...');

  // Clear existing data
  await db.delete(reports);
  await db.delete(updates);
  await db.delete(members);
  await db.delete(teams);

  // Create teams
  const team1 = await db
    .insert(teams)
    .values({
      name: '백엔드 팀',
      description: '서버 및 API 개발 팀',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    .returning()
    .then((res) => res[0]);

  const team2 = await db
    .insert(teams)
    .values({
      name: '프론트엔드 팀',
      description: 'UI/UX 개발 팀',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    .returning()
    .then((res) => res[0]);

  // Create members for backend team
  const member1 = await db
    .insert(members)
    .values({
      teamId: team1.id,
      name: '김철수',
      email: 'kim@example.com',
      role: 'leader',
      createdAt: new Date().toISOString(),
    })
    .returning()
    .then((res) => res[0]);

  const member2 = await db
    .insert(members)
    .values({
      teamId: team1.id,
      name: '이영희',
      email: 'lee@example.com',
      role: 'member',
      createdAt: new Date().toISOString(),
    })
    .returning()
    .then((res) => res[0]);

  // Create members for frontend team
  const member3 = await db
    .insert(members)
    .values({
      teamId: team2.id,
      name: '박민준',
      email: 'park@example.com',
      role: 'leader',
      createdAt: new Date().toISOString(),
    })
    .returning()
    .then((res) => res[0]);

  const member4 = await db
    .insert(members)
    .values({
      teamId: team2.id,
      name: '정수진',
      email: 'jeong@example.com',
      role: 'member',
      createdAt: new Date().toISOString(),
    })
    .returning()
    .then((res) => res[0]);

  // Get this week's date (Monday)
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  const weekStart = new Date(today.setDate(diff)).toISOString().split('T')[0];

  // Create updates for team1
  await db.insert(updates).values({
    memberId: member1.id,
    teamId: team1.id,
    weekOf: weekStart,
    thisWeek: '데이터베이스 마이그레이션 완료, API 엔드포인트 3개 구현',
    nextWeek: '캐시 최적화, 성능 테스트',
    blockers: '외부 API 응답 지연 문제',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await db.insert(updates).values({
    memberId: member2.id,
    teamId: team1.id,
    weekOf: weekStart,
    thisWeek: '인증 모듈 리팩토링, 테스트 커버리지 95% 달성',
    nextWeek: '로그인 플로우 개선, 보안 감사',
    blockers: '없음',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Create updates for team2
  await db.insert(updates).values({
    memberId: member3.id,
    teamId: team2.id,
    weekOf: weekStart,
    thisWeek: '대시보드 UI 완성, 반응형 디자인 적용',
    nextWeek: '다크모드 지원, 접근성 개선',
    blockers: '브라우저 호환성 문제',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await db.insert(updates).values({
    memberId: member4.id,
    teamId: team2.id,
    weekOf: weekStart,
    thisWeek: '차트 라이브러리 통합, 데이터 시각화',
    nextWeek: '차트 애니메이션, 실시간 업데이트',
    blockers: '없음',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Create reports
  await db.insert(reports).values({
    teamId: team1.id,
    weekOf: weekStart,
    summary: `백엔드 팀 주간 보고\n\n주요 성과:\n- 데이터베이스 마이그레이션 완료\n- API 엔드포인트 3개 구현\n- 인증 모듈 리팩토링, 테스트 커버리지 95% 달성\n\n다음주 계획:\n- 캐시 최적화\n- 성능 테스트\n- 로그인 플로우 개선\n- 보안 감사\n\n블로킹 이슈:\n- 외부 API 응답 지연 문제`,
    actionItems: JSON.stringify([
      { task: '캐시 최적화', owner: '김철수', dueDate: '2026-07-09' },
      { task: '성능 테스트', owner: '김철수', dueDate: '2026-07-09' },
      { task: '로그인 플로우 개선', owner: '이영희', dueDate: '2026-07-09' },
      { task: '보안 감사', owner: '이영희', dueDate: '2026-07-09' },
    ]),
    status: 'published',
    createdAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
  });

  await db.insert(reports).values({
    teamId: team2.id,
    weekOf: weekStart,
    summary: `프론트엔드 팀 주간 보고\n\n주요 성과:\n- 대시보드 UI 완성\n- 반응형 디자인 적용\n- 차트 라이브러리 통합\n- 데이터 시각화 구현\n\n다음주 계획:\n- 다크모드 지원\n- 접근성 개선\n- 차트 애니메이션\n- 실시간 업데이트\n\n블로킹 이슈:\n- 브라우저 호환성 문제`,
    actionItems: JSON.stringify([
      { task: '다크모드 지원', owner: '박민준', dueDate: '2026-07-09' },
      { task: '접근성 개선', owner: '박민준', dueDate: '2026-07-09' },
      { task: '차트 애니메이션', owner: '정수진', dueDate: '2026-07-09' },
      { task: '실시간 업데이트', owner: '정수진', dueDate: '2026-07-09' },
    ]),
    status: 'published',
    createdAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
  });

  console.log('Seed data created successfully!');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
