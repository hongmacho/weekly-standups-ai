'use client';

import { useState, useEffect } from 'react';

interface Settings {
  slackWebhookUrl: string;
  emailNotifications: boolean;
  profileName: string;
  profileEmail: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    slackWebhookUrl: '',
    emailNotifications: true,
    profileName: '',
    profileEmail: '',
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load settings from localStorage
    try {
      const saved = localStorage.getItem('app-settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSettings(parsed);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('app-settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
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
      <h1 className="text-3xl font-bold text-gray-900 mb-8">설정</h1>

      {saved && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700">
          설정이 저장되었습니다
        </div>
      )}

      <div className="bg-white rounded-lg shadow divide-y divide-gray-200">
        {/* Profile Section */}
        <div className="p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">프로필</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                이름
              </label>
              <input
                type="text"
                value={settings.profileName}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profileName: e.target.value,
                  }))
                }
                placeholder="이름을 입력하세요"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                이메일
              </label>
              <input
                type="email"
                value={settings.profileEmail}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    profileEmail: e.target.value,
                  }))
                }
                placeholder="이메일을 입력하세요"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Slack Integration */}
        <div className="p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Slack 통합</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slack 웹훅 URL
              </label>
              <input
                type="text"
                value={settings.slackWebhookUrl}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    slackWebhookUrl: e.target.value,
                  }))
                }
                placeholder="https://hooks.slack.com/services/..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              />
              <p className="text-sm text-gray-600 mt-2">
                주간 보고서를 Slack으로 자동 발송할 때 사용됩니다.
              </p>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">알림</h2>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="emailNotifications"
                checked={settings.emailNotifications}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    emailNotifications: e.target.checked,
                  }))
                }
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <label
                htmlFor="emailNotifications"
                className="ml-3 text-sm font-medium text-gray-700"
              >
                보고서 완성 시 이메일 알림 받기
              </label>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="p-6">
          <button
            onClick={handleSave}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            설정 저장
          </button>
        </div>
      </div>
    </div>
  );
}
