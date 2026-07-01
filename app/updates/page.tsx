'use client';

import { useEffect, useState } from 'react';

interface Team {
  id: number;
  name: string;
}

interface Member {
  id: number;
  name: string;
  teamId: number;
}

export default function UpdatesPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    memberId: '',
    thisWeek: '',
    nextWeek: '',
    blockers: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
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

  useEffect(() => {
    if (selectedTeamId) {
      const loadMembers = async () => {
        try {
          const res = await fetch(`/api/members?teamId=${selectedTeamId}`);
          if (!res.ok) throw new Error('멤버를 불러올 수 없습니다');
          const data = await res.json();
          setMembers(data.data || []);
          setFormData((prev) => ({ ...prev, memberId: '' }));
        } catch (err) {
          console.error('Error:', err);
        }
      };

      loadMembers();
    }
  }, [selectedTeamId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTeamId || !formData.memberId) {
      setError('팀과 멤버를 선택해주세요');
      return;
    }

    if (!formData.thisWeek && !formData.nextWeek) {
      setError('이번주 또는 다음주 내용을 입력해주세요');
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

      const res = await fetch('/api/updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: Number(formData.memberId),
          teamId: selectedTeamId,
          weekOf,
          thisWeek: formData.thisWeek,
          nextWeek: formData.nextWeek,
          blockers: formData.blockers || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '업데이트를 저장할 수 없습니다');
      }

      setSuccess(true);
      setFormData({ memberId: '', thisWeek: '', nextWeek: '', blockers: '' });
      setTimeout(() => setSuccess(false), 3000);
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

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">주간 업데이트 입력</h1>

      <div className="bg-white rounded-lg shadow p-6 md:p-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700">
            업데이트가 저장되었습니다!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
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

          {/* Member Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              멤버 선택
            </label>
            <select
              value={formData.memberId}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, memberId: e.target.value }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">멤버를 선택하세요</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          {/* This Week */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              이번주 완료 사항
            </label>
            <textarea
              value={formData.thisWeek}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, thisWeek: e.target.value }))
              }
              rows={4}
              placeholder="예: API 엔드포인트 3개 구현, 테스트 작성..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Next Week */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              다음주 계획
            </label>
            <textarea
              value={formData.nextWeek}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, nextWeek: e.target.value }))
              }
              rows={4}
              placeholder="예: 캐시 최적화, 성능 테스트..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Blockers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              블로킹 이슈
            </label>
            <textarea
              value={formData.blockers}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, blockers: e.target.value }))
              }
              rows={3}
              placeholder="해결이 필요한 문제가 있다면 입력하세요 (선택사항)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? '저장 중...' : '업데이트 저장'}
          </button>
        </form>
      </div>
    </div>
  );
}
