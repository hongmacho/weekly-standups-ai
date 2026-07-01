'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Team {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
}

interface Member {
  id: number;
  name: string;
  teamId: number;
  role: string;
  email?: string;
}

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNewTeamForm, setShowNewTeamForm] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [showNewMemberForm, setShowNewMemberForm] = useState(false);
  const [newMemberData, setNewMemberData] = useState({
    name: '',
    email: '',
    role: 'member',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [teamsRes, membersRes] = await Promise.all([
          fetch('/api/teams'),
          fetch('/api/members'),
        ]);

        if (!teamsRes.ok || !membersRes.ok)
          throw new Error('데이터 로드 실패');

        const teamsData = await teamsRes.json();
        const membersData = await membersRes.json();

        setTeams(teamsData.data || []);
        setMembers(membersData.data || []);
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

  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;

    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTeamName,
          description: newTeamDesc,
        }),
      });

      if (!res.ok) throw new Error('팀 생성 실패');
      const data = await res.json();
      setTeams([...teams, data.data]);
      setNewTeamName('');
      setNewTeamDesc('');
      setShowNewTeamForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '팀을 생성할 수 없습니다');
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeamId || !newMemberData.name.trim()) return;

    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: selectedTeamId,
          name: newMemberData.name,
          email: newMemberData.email,
          role: newMemberData.role,
        }),
      });

      if (!res.ok) throw new Error('멤버 추가 실패');
      const data = await res.json();
      setMembers([...members, data.data]);
      setNewMemberData({ name: '', email: '', role: 'member' });
      setShowNewMemberForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '멤버를 추가할 수 없습니다');
    }
  };

  const handleDeleteMember = async (memberId: number) => {
    if (!confirm('멤버를 삭제하시겠습니까?')) return;

    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('멤버 삭제 실패');
      setMembers(members.filter((m) => m.id !== memberId));
    } catch (err) {
      setError(err instanceof Error ? err.message : '멤버를 삭제할 수 없습니다');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-600">로드 중...</div>
      </div>
    );
  }

  const selectedTeam = teams.find((t) => t.id === selectedTeamId);
  const teamMembers = selectedTeamId
    ? members.filter((m) => m.teamId === selectedTeamId)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">팀 관리</h1>
        <button
          onClick={() => setShowNewTeamForm(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          + 팀 추가
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Teams List */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">팀 목록</h2>
          </div>
          {teams.length === 0 ? (
            <div className="p-6 text-center text-gray-500">팀이 없습니다</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {teams.map((team) => (
                <button
                  key={team.id}
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`w-full text-left px-6 py-4 hover:bg-gray-50 transition ${
                    selectedTeamId === team.id
                      ? 'bg-blue-50 border-l-4 border-blue-600'
                      : ''
                  }`}
                >
                  <div className="font-medium text-gray-900">{team.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {teamMembers.length} 멤버
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Team Details */}
        <div className="lg:col-span-2">
          {selectedTeam ? (
            <div className="space-y-6">
              {/* Team Info */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {selectedTeam.name}
                </h2>
                <p className="text-gray-600 mb-4">
                  {selectedTeam.description || '설명 없음'}
                </p>
                <div className="text-sm text-gray-600">
                  생성일: {new Date(selectedTeam.createdAt).toLocaleDateString('ko-KR')}
                </div>
              </div>

              {/* Members */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-900">멤버</h2>
                  <button
                    onClick={() => setShowNewMemberForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm font-medium"
                  >
                    + 멤버 추가
                  </button>
                </div>

                {teamMembers.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    멤버가 없습니다
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {teamMembers.map((member) => (
                      <div
                        key={member.id}
                        className="p-6 flex justify-between items-center"
                      >
                        <div>
                          <div className="font-medium text-gray-900">
                            {member.name}
                          </div>
                          <div className="text-sm text-gray-600">
                            {member.email || '이메일 없음'}
                          </div>
                          <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {member.role}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteMember(member.id)}
                          className="text-red-600 hover:text-red-800 font-medium text-sm"
                        >
                          삭제
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Member Form */}
              {showNewMemberForm && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    멤버 추가
                  </h3>
                  <form onSubmit={handleAddMember} className="space-y-4">
                    <input
                      type="text"
                      value={newMemberData.name}
                      onChange={(e) =>
                        setNewMemberData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="멤버명"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="email"
                      value={newMemberData.email}
                      onChange={(e) =>
                        setNewMemberData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="이메일"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <select
                      value={newMemberData.role}
                      onChange={(e) =>
                        setNewMemberData((prev) => ({
                          ...prev,
                          role: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="member">일반 멤버</option>
                      <option value="leader">리더</option>
                    </select>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                      >
                        추가
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNewMemberForm(false)}
                        className="bg-gray-200 text-gray-900 px-6 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
                      >
                        취소
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
              팀을 선택하세요
            </div>
          )}
        </div>
      </div>

      {/* New Team Modal */}
      {showNewTeamForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-900 mb-4">팀 추가</h2>
            <form onSubmit={handleAddTeam} className="space-y-4">
              <input
                type="text"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="팀 이름"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
              <textarea
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
                placeholder="팀 설명 (선택사항)"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  추가
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewTeamForm(false);
                    setNewTeamName('');
                    setNewTeamDesc('');
                  }}
                  className="flex-1 bg-gray-200 text-gray-900 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
                >
                  취소
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
