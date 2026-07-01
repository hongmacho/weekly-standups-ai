'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Report {
  id: number;
  teamId: number;
  weekOf: string;
  summary?: string;
  actionItems?: string;
  status: string;
  createdAt: string;
  publishedAt?: string;
}

interface Team {
  id: number;
  name: string;
}

interface Update {
  id: number;
  memberId: number;
  thisWeek?: string;
  nextWeek?: string;
  blockers?: string;
}

interface Member {
  id: number;
  name: string;
}

interface ActionItem {
  task: string;
  owner?: string;
  dueDate?: string;
}

export default function ReportDetailPage() {
  const params = useParams();
  const reportId = params.id as string;

  const [report, setReport] = useState<Report | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editSummary, setEditSummary] = useState('');

  useEffect(() => {
    const loadReport = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/reports/${reportId}`);
        if (!res.ok) throw new Error('보고서를 찾을 수 없습니다');
        const data = await res.json();
        const reportData = data.data as Report;
        setReport(reportData);
        setEditSummary(reportData.summary || '');

        // Parse action items
        if (reportData.actionItems) {
          try {
            const parsed = JSON.parse(reportData.actionItems);
            setActionItems(Array.isArray(parsed) ? parsed : []);
          } catch {
            setActionItems([]);
          }
        }

        // Load team
        const teamRes = await fetch(`/api/teams/${reportData.teamId}`);
        if (teamRes.ok) {
          const teamData = await teamRes.json();
          setTeam(teamData.data);
        }

        // Load updates for this week
        const updatesRes = await fetch(
          `/api/updates?teamId=${reportData.teamId}&weekOf=${reportData.weekOf}`
        );
        if (updatesRes.ok) {
          const updatesData = await updatesRes.json();
          setUpdates(updatesData.data || []);
        }

        // Load members
        const membersRes = await fetch(`/api/members?teamId=${reportData.teamId}`);
        if (membersRes.ok) {
          const membersData = await membersRes.json();
          setMembers(membersData.data || []);
        }

        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : '데이터를 불러올 수 없습니다');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, [reportId]);

  const handleSave = async () => {
    if (!report) return;

    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: editSummary,
          actionItems: JSON.stringify(actionItems),
        }),
      });

      if (!res.ok) throw new Error('저장 실패');
      const data = await res.json();
      setReport(data.data);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장에 실패했습니다');
    }
  };

  const handlePublish = async () => {
    if (!report) return;

    try {
      const res = await fetch(`/api/reports/${report.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'published',
          publishedAt: new Date().toISOString(),
        }),
      });

      if (!res.ok) throw new Error('발행 실패');
      const data = await res.json();
      setReport(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '발행에 실패했습니다');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-600">로드 중...</div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-600">{error || '보고서를 찾을 수 없습니다'}</div>
        <Link href="/reports" className="text-blue-600 hover:text-blue-800">
          보고서 목록으로 돌아가기
        </Link>
      </div>
    );
  }

  const getMemberName = (memberId: number) => {
    return members.find((m) => m.id === memberId)?.name || '멤버명 없음';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link href="/reports" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
            ← 보고서 목록
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            {team?.name || '팀명 없음'} - {new Date(report.weekOf).toLocaleDateString('ko-KR')}
          </h1>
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
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Summary Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">보고서 요약</h2>
          {report.status !== 'published' && (
            <button
              onClick={() => setEditing(!editing)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              {editing ? '취소' : '편집'}
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4">
            <textarea
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
              rows={8}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
              >
                저장
              </button>
              <button
                onClick={() => setEditing(false)}
                className="bg-gray-200 text-gray-900 px-6 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
              >
                취소
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-line text-gray-700">
            {report.summary || '요약 내용이 없습니다'}
          </div>
        )}
      </div>

      {/* Action Items */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">액션 아이템</h2>
        {actionItems.length === 0 ? (
          <div className="text-gray-500">액션 아이템이 없습니다</div>
        ) : (
          <div className="space-y-3">
            {actionItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
              >
                <input type="checkbox" className="mt-1" />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{item.task}</div>
                  <div className="text-sm text-gray-600">
                    담당: {item.owner || '미지정'} | 마감: {item.dueDate || '미지정'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Member Updates */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">멤버 업데이트</h2>
        {updates.length === 0 ? (
          <div className="text-gray-500">업데이트가 없습니다</div>
        ) : (
          <div className="space-y-6">
            {updates.map((update) => (
              <div key={update.id} className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-bold text-gray-900 mb-3">
                  {getMemberName(update.memberId)}
                </h3>
                {update.thisWeek && (
                  <div className="mb-3">
                    <div className="text-sm font-medium text-gray-700 mb-1">이번주 완료</div>
                    <div className="text-gray-600">{update.thisWeek}</div>
                  </div>
                )}
                {update.nextWeek && (
                  <div className="mb-3">
                    <div className="text-sm font-medium text-gray-700 mb-1">다음주 계획</div>
                    <div className="text-gray-600">{update.nextWeek}</div>
                  </div>
                )}
                {update.blockers && (
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">블로킹 이슈</div>
                    <div className="text-red-600">{update.blockers}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {report.status !== 'published' && (
        <div className="flex gap-3">
          <button
            onClick={handlePublish}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium"
          >
            보고서 발행
          </button>
        </div>
      )}
    </div>
  );
}
