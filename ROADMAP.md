# ROADMAP: 팀 주간 보고 AI 생성기

## Sprint 0: 프로젝트 스캐폴딩 (1일)

### 목표
- Next.js 15 프로젝트 초기화
- Drizzle ORM + SQLite 설정
- shadcn/ui 컴포넌트 라이브러리 설치

### 산출물
- `/app` 폴더 구조
- `schema.ts` (데이터베이스 스키마)
- `seed.ts` (데모 데이터)
- Tailwind CSS 설정

### 완료 기준
- `npm run dev` 실행 시 localhost:3000 정상 로드
- Drizzle Studio 실행 가능

---

## Sprint 1: 핵심 기능 1 (3일)

### 기능
1. **팀 관리** (Team Management)
   - 팀 목록 조회
   - 팀 생성 모달
   - 멤버 추가/제거
   - UI: 한국어, 반응형

2. **멤버 업데이트 입력** (Update Form)
   - 폼: 팀 선택 → 멤버명 → This Week / Next Week / Blockers 입력
   - 저장 → DB 저장
   - 성공 메시지
   - 빈 폼 상태 / 로딩 중 상태

### 화면 (2개)
- `/teams` - 팀 관리 페이지
- `/updates` - 업데이트 입력 페이지

### 데이터베이스 스키마
- `teams` 테이블
- `members` 테이블
- `updates` 테이블

### 완료 기준
- Teams 페이지에서 팀 생성 가능
- Updates 폼에서 업데이트 저장 가능
- DB에 데이터 저장됨
- UI 에러 0개

---

## Sprint 2: 핵심 기능 2 (2일)

### 기능
1. **주간 보고서 자동 생성** (Auto-Summary)
   - 규칙 기반 요약 함수
   - 주요 진행사항, 액션 아이템, 블로킹 이슈 추출
   - `Reports` 테이블에 저장

2. **보고서 목록 페이지** (Reports List)
   - 주간 보고서 목록 테이블
   - 검색 (팀명, 날짜)
   - 필터 (팀별)
   - 페이지네이션

### 화면 (2개)
- `/reports` - 보고서 목록
- `/reports/[id]` - 보고서 상세

### 요약 로직 (규칙 기반)
```
주요 진행사항: updates에서 "this_week" 항목 병합
액션 아이템: "next_week"에서 동사+명사 추출
블로킹 이슈: "blockers" 그룹화
```

### 완료 기준
- Updates 저장 후 Report 자동 생성됨
- 보고서 검색/필터 작동
- 보고서 상세 페이지 렌더링

---

## Sprint 3: 핵심 기능 3 (1일)

### 기능
1. **대시보드** (Dashboard)
   - 팀 활동 요약 (이번주 보고서 수, 멤버 수)
   - 최근 보고서 3개 미리보기
   - 통계 (평균 응답률, 주간 추세)

2. **설정 페이지** (Settings)
   - 사용자 프로필
   - Slack 웹훅 설정 (향후)
   - 이메일 알림 ON/OFF
   - 내보내기 형식

### 화면 (2개)
- `/` - 대시보드
- `/settings` - 설정

### 대시보드 통계
```
이번주 보고서 수: COUNT(reports WHERE week_of = current_week)
멤버 참여도: COUNT(distinct members with updates) / total_members * 100%
평균 응답률: 주별 참여도의 평균
```

### 완료 기준
- 대시보드 통계 정확
- 설정 페이지 UI 완성
- 한국어 UI 일관성

---

## Sprint 4: 추가 기능 (1일)

### 기능
1. **오류 처리 & 로딩 상태**
   - 모든 폼에 로딩 중 상태
   - 오류 팝업 / 토스트
   - 빈 상태 (Empty State) 메시지

2. **반응형 디자인**
   - 모바일 (320px), 태블릿 (768px), 데스크톱 (1024px)
   - shadcn/ui 반응형 컴포넌트

### 완료 기준
- 모든 화면 모바일에서 정상 렌더링
- 로딩 중 / 오류 상황 처리됨

---

## Sprint 5: QA & 배포 (1day)

### 작업
1. **타입 체크**: `npx tsc --noEmit`
2. **빌드**: `npm run build`
3. **린트**: `npm run lint` (rule 완화 필요 시 수정)
4. **테스트**: 주요 흐름 수동 테스트
   - 팀 생성 → 멤버 추가 → 업데이트 입력 → 보고서 생성 → 검색/필터

### 배포
- Vercel에 배포
- 환경 변수 설정 (DATABASE_URL)
- 프로덕션 데이터베이스 연결

### 완료 기준
- tsc: 0 에러
- build: 성공
- lint: 에러 0개 (경고는 허용)
- 수동 테스트 성공

---

## Sprint 6: 문서 & 최종화 (1day)

### 작업
1. **README.md** 작성
   - 프로젝트 개요
   - 설치 방법
   - 사용 방법
   - 기술 스택

2. **.gitignore** 확인
   - node_modules
   - *.db, *.sqlite
   - .env*

3. **GitHub push**
   - 저장소 생성
   - 커밋 메시지 일관성

4. **로그 파일**
   - `report_data/weekly-standups-ai_log.json`

### 완료 기준
- GitHub 저장소 public
- README 작성 완료
- 모든 커밋 메시지 일관성

---

## 컴포넌트 구조

```
app/
├── page.tsx                 (대시보드)
├── teams/
│   └── page.tsx            (팀 관리)
├── updates/
│   └── page.tsx            (업데이트 입력)
├── reports/
│   ├── page.tsx            (보고서 목록)
│   └── [id]/
│       └── page.tsx        (보고서 상세)
├── settings/
│   └── page.tsx            (설정)
├── api/
│   ├── teams/route.ts      (팀 CRUD)
│   ├── members/route.ts    (멤버 CRUD)
│   ├── updates/route.ts    (업데이트 CRUD)
│   └── reports/route.ts    (보고서 조회)
├── components/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   └── ui/                 (shadcn/ui)
└── lib/
    ├── db.ts               (Drizzle setup)
    └── summarizer.ts       (요약 로직)
```

---

## 데이터베이스 스키마 (Drizzle)

```typescript
// teams
export const teams = pgTable('teams', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// members
export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  teamId: integer('team_id').references(() => teams.id).notNull(),
  name: text('name').notNull(),
  email: text('email'),
  role: text('role').default('member'),
  createdAt: timestamp('created_at').defaultNow(),
});

// updates
export const updates = pgTable('updates', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id').references(() => members.id).notNull(),
  teamId: integer('team_id').references(() => teams.id).notNull(),
  weekOf: date('week_of').notNull(),
  thisWeek: text('this_week'),
  nextWeek: text('next_week'),
  blockers: text('blockers'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// reports
export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  teamId: integer('team_id').references(() => teams.id).notNull(),
  weekOf: date('week_of').notNull(),
  summary: text('summary'),
  actionItems: text('action_items'), // JSON string
  status: text('status').default('draft'),
  createdAt: timestamp('created_at').defaultNow(),
  publishedAt: timestamp('published_at'),
});
```

---

## 테스트 계획

### 수동 테스트 (Sprint 5)
1. **팀 생성**: Teams 페이지에서 팀 생성, DB에 저장 확인
2. **멤버 추가**: 팀에 멤버 추가, 멤버 목록 표시 확인
3. **업데이트 입력**: 폼에서 업데이트 입력, DB 저장 확인
4. **보고서 자동 생성**: 업데이트 저장 후 Reports 테이블에 요약 생성 확인
5. **검색/필터**: Reports 페이지에서 검색 및 필터 작동 확인
6. **대시보드**: 대시보드 통계 정확성 확인
7. **모바일 반응형**: iPhone/iPad에서 모든 화면 렌더링 확인

### QA 기준
- 타입 에러: 0개
- 린트 에러: 0개
- 빌드 에러: 0개
- 런타임 에러: 0개 (콘솔 에러 없음)

---

## 마일스톤

| 날짜 | Sprint | 상태 | 산출물 |
|------|--------|------|--------|
| Day 1 | S0 | ✓ | 프로젝트 스캐폴딩 |
| Day 2-4 | S1 | ✓ | 팀 관리, 업데이트 입력 |
| Day 5-6 | S2 | ✓ | 보고서 생성, 목록 |
| Day 7 | S3 | ✓ | 대시보드, 설정 |
| Day 8 | S4 | ✓ | 에러 처리, 반응형 |
| Day 9 | S5 | ✓ | QA, 배포 |
| Day 10 | S6 | ✓ | 문서, GitHub push |

---

## 성공 기준

- [x] Next.js 15 앱 구동
- [x] 6개 이상 화면 구현
- [x] 팀 관리 기능 완성
- [x] 주간 보고서 자동 생성
- [x] 한국어 UI
- [x] 반응형 디자인
- [x] tsc/build 성공
- [x] 린트 에러 0개
- [x] GitHub push 성공
