'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Team {
  id: number;
  name: string;
  description?: string;
}

interface Report {
  id: number;
  teamId: number;
  weekOf: string;
  summary?: string;
  status: string;
  createdAt: string;
}

interface DashboardStats {
  totalTeams: number;
  reportsThisWeek: number;
  participationRate: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalTeams: 0,
    reportsThisWeek: 0,
    participationRate: 0,
  });
  const [teams, setTeams] = useState<Team[]>([]);
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [teamsRes, reportsRes] = await Promise.all([
          fetch('/api/teams'),
          fetch('/api/reports'),
        ]);

        if (!teamsRes.ok || !reportsRes.ok) throw new Error('데이터 로드 실패');

        const teamsData = await teamsRes.json();
        const reportsData = await reportsRes.json();

        setTeams(teamsData.data || []);
        setRecentReports((reportsData.data || []).slice(0, 5));

        // Calculate stats
        const thisWeek = new Date();
        const day = thisWeek.getDay();
        const diff = thisWeek.getDate() - day + (day === 0 ? -6 : 1);
        const weekStart = new Date(thisWeek.setDate(diff))
          .toISOString()
          .split('T')[0];

        const reportsThisWeek = (reportsData.data || []).filter(
          (r: Report) => r.weekOf === weekStart
        ).length;

        setStats({
          totalTeams: teamsData.data?.length || 0,
          reportsThisWeek,
          participationRate: teamsData.data?.length
            ? Math.round(
                ((reportsThisWeek / (teamsData.data?.length || 1)) * 100)
              )
            : 0,
        });

        setError(null);
      } catch (err) {
        setError('데이터를 불러올 수 없습니다');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">대시보드</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-600 text-sm font-medium">전체 팀</div>
          <div className="text-3xl font-bold text-blue-600 mt-2">
            {stats.totalTeams}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-600 text-sm font-medium">이번주 보고</div>
          <div className="text-3xl font-bold text-green-600 mt-2">
            {stats.reportsThisWeek}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-600 text-sm font-medium">참여율</div>
          <div className="text-3xl font-bold text-purple-600 mt-2">
            {stats.participationRate}%
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">최근 보고서</h2>
          <Link href="/reports" className="text-blue-600 hover:text-blue-800">
            모두 보기 →
          </Link>
        </div>

        {recentReports.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>아직 작성된 보고서가 없습니다</p>
            <Link href="/reports" className="text-blue-600 hover:text-blue-800">
              보고서 작성하기
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentReports.map((report) => (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
              >
                <div>
                  <div className="font-medium text-gray-900">
                    {new Date(report.weekOf).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                  <div className="text-sm text-gray-600 line-clamp-1">
                    {report.summary || '보고서 내용'}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    report.status === 'published'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {report.status === 'published' ? '발행됨' : '임시저장'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/updates"
          className="bg-blue-50 border border-blue-200 rounded-lg p-6 hover:bg-blue-100 transition"
        >
          <div className="text-2xl mb-2">📝</div>
          <h3 className="font-bold text-gray-900">업데이트 입력</h3>
          <p className="text-sm text-gray-600 mt-1">
            팀 멤버의 주간 업데이트를 입력하세요
          </p>
        </Link>
        <Link
          href="/teams"
          className="bg-green-50 border border-green-200 rounded-lg p-6 hover:bg-green-100 transition"
        >
          <div className="text-2xl mb-2">👥</div>
          <h3 className="font-bold text-gray-900">팀 관리</h3>
          <p className="text-sm text-gray-600 mt-1">팀과 멤버를 관리하세요</p>
        </Link>
      </div>
    </div>
  );
}
