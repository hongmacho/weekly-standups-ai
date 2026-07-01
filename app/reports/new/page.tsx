'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Team {
  id: number;
  name: string;
}

export default function NewReportPage() {
  const router = useRouter();
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTeams = async () => {
      try {
        const res = await fetch('/api/teams');
        if (!res.ok) throw new Error('팀 목록을 불러올 수 없습니다');
        const data = await res.json();
        setTeams(data.data || []);
        if (data.data?.length > 0) {
          setSelectedTeamId(data.data[0].id);
        }
        setError(null);
      } catch (err) {
        setError('팀 정보를 불러올 수 없습니다');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTeams();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTeamId) {
      setError('팀을 선택해주세요');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const weekStart = new Date();
      const day = weekStart.getDay();
      const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1);
      const weekOf = new Date(weekStart.setDate(diff))
        .toISOString()
        .split('T')[0];

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: selectedTeamId,
          weekOf,
          autoGenerate,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '보고서를 생성할 수 없습니다');
      }

      const data = await res.json();
      router.push(`/reports/${data.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-600">로드 중...</div>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            먼저 팀을 생성해주세요
          </h1>
          <p className="text-gray-600 mb-6">보고서를 생성하려면 팀이 필요합니다</p>
          <Link
            href="/teams"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            팀 관리로 이동
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <Link href="/reports" className="text-blue-600 hover:text-blue-800">
          ← 보고서 목록
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mt-4">보고서 생성</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6 md:p-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-6">
          {/* Team Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              팀 선택
            </label>
            <select
              value={selectedTeamId || ''}
              onChange={(e) => setSelectedTeamId(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          {/* Auto-Generate Option */}
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={autoGenerate}
                onChange={(e) => setAutoGenerate(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-3 text-sm font-medium text-gray-700">
                선택한 팀의 이번주 업데이트를 기반으로 자동 생성
              </span>
            </label>
            <p className="text-sm text-gray-600 mt-2">
              체크하면 팀 멤버의 주간 업데이트를 모아 자동으로 요약을 생성합니다.
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm text-blue-800">
              <strong>팁:</strong> 생성된 보고서는 편집할 수 있습니다. 요약과 액션 아이템을
              자유롭게 수정한 후 발행하세요.
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? '생성 중...' : '보고서 생성'}
          </button>
        </form>
      </div>
    </div>
  );
}
