'use client';

import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const [memory, setMemory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setIsLoading(true);
      const response = await fetch('/api/settings');
      const data = await response.json();
      if (data.settings) {
        setMemory(data.settings.memory || '');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      setSaveSuccess(false);
      
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ memory }),
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">الإعدادات</h1>
          <p className="text-slate-400">إعدادات عامة للتطبيق</p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900/50 backdrop-blur-md p-6 shadow-lg">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
              ملاحظات الذاكرة (لتحسين التركيز)
            </label>
            <textarea
              value={memory}
              onChange={(e) => setMemory(e.target.value)}
              placeholder="اكتب هنا ما تريد أن يتذكره الذكاء الاصطناعي، مثال: أعاني من صياغة الأفعال..."
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 resize-none transition-all min-h-[150px]"
              disabled={isLoading || isSaving}
            />
            <p className="mt-2 text-xs text-slate-400">
              هذه الملاحظات ستُستخدم في جميع المحادثات لمساعدة الذكاء الاصطناعي على فهم احتياجاتك بشكل أفضل.
            </p>
          </div>

          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center gap-2">
              {saveSuccess && (
                <span className="text-sm text-green-400 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  تم الحفظ بنجاح
                </span>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {isSaving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
