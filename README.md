# 팀 주간 보고 AI 생성기 (Weekly Standups AI)

팀의 주간 업데이트를 모아 자동으로 보고서를 생성하는 도구입니다. 각 팀원의 완료 사항, 다음주 계획, 블로킹 이슈를 수집하고 이를 바탕으로 일관성 있는 주간 보고서를 자동 생성합니다.

## 주요 기능

- **대시보드**: 팀 활동 요약, 최근 보고서, 통계 (참여율, 팀 수 등)
- **멤버 업데이트 입력**: 팀별 멤버 선택 후 주간 활동 입력
- **주간 보고서 생성**: 팀 멤버의 업데이트를 기반으로 자동 요약 생성
- **보고서 목록 및 검색**: 주간 보고서 테이블, 검색/필터 기능
- **보고서 상세 편집**: 자동 생성된 요약을 수동으로 편집 가능
- **팀 관리**: 팀 생성, 멤버 추가/제거
- **설정**: 프로필, Slack 통합, 알림 설정

## 기술 스택

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite + Drizzle ORM
- **UI**: shadcn/ui (Tailwind Forms)

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 앱을 확인할 수 있습니다.

### 데이터베이스 설정

```bash
# 데이터베이스 마이그레이션
npm run db:push

# 데모 데이터 시드
npm run seed
```

### 빌드

```bash
npm run build
npm start
```

### 린트 확인

```bash
npm run lint
```

## 프로젝트 구조

```
├── app/
│   ├── api/                 # API 라우트
│   │   ├── teams/          # 팀 관리 API
│   │   ├── members/        # 멤버 관리 API
│   │   ├── updates/        # 업데이트 API
│   │   └── reports/        # 보고서 API
│   ├── page.tsx            # 대시보드
│   ├── updates/            # 업데이트 입력 폼
│   ├── reports/            # 보고서 목록 및 상세
│   ├── teams/              # 팀 관리
│   ├── settings/           # 설정
│   └── layout.tsx          # 루트 레이아웃
├── components/             # 공유 컴포넌트
├── lib/
│   ├── db.ts              # 데이터베이스 연결
│   ├── schema.ts          # Drizzle 스키마
│   ├── repository.ts      # Repository 패턴
│   └── seed.ts            # 시드 데이터
└── public/                # 정적 파일
```

## API 엔드포인트

### Teams
- `GET /api/teams` - 모든 팀 조회
- `POST /api/teams` - 새 팀 생성
- `GET /api/teams/[id]` - 팀 상세 조회
- `PUT /api/teams/[id]` - 팀 수정
- `DELETE /api/teams/[id]` - 팀 삭제

### Members
- `GET /api/members` - 모든 멤버 조회
- `POST /api/members` - 새 멤버 추가
- `GET /api/members/[id]` - 멤버 상세 조회
- `PUT /api/members/[id]` - 멤버 수정
- `DELETE /api/members/[id]` - 멤버 삭제

### Updates
- `GET /api/updates` - 모든 업데이트 조회
- `POST /api/updates` - 새 업데이트 생성

### Reports
- `GET /api/reports` - 모든 보고서 조회
- `POST /api/reports` - 새 보고서 생성
- `GET /api/reports/[id]` - 보고서 상세 조회
- `PUT /api/reports/[id]` - 보고서 수정
- `DELETE /api/reports/[id]` - 보고서 삭제

## 라이선스

MIT
