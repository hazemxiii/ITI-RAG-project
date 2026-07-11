'use client';

import { Check } from 'lucide-react';
import { StructuredAIResponse } from './types';

interface ModelComparisonProps {
  comparison: {
    model1: { structured?: StructuredAIResponse; text?: string; modelName: string };
    model2: { structured?: StructuredAIResponse; text?: string; modelName: string };
  };
  onSelect: (selectedModel: string, selectedData: any) => void;
}

export default function ModelComparison({ comparison, onSelect }: ModelComparisonProps) {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-white mb-2">مقارنة النماذج</h3>
        <p className="text-sm text-slate-400">اختر النتيجة المفضلة لك</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Model 1 */}
        <div className="rounded-xl border border-purple-500/30 bg-purple-500/5 p-4 hover:border-purple-500/50 transition-all">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-purple-400">{comparison.model1.modelName}</h4>
            <button
              onClick={() => onSelect(comparison.model1.modelName, comparison.model1)}
              className="rounded-full p-2 bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all"
              title="اختر هذه النتيجة"
            >
              <Check size={16} />
            </button>
          </div>
          <div className="text-sm text-slate-300 max-h-64 overflow-y-auto">
            {comparison.model1.structured ? (
              <pre className="whitespace-pre-wrap text-xs">
                {JSON.stringify(comparison.model1.structured, null, 2)}
              </pre>
            ) : (
              <p>{comparison.model1.text}</p>
            )}
          </div>
        </div>

        {/* Model 2 */}
        <div className="rounded-xl border border-pink-500/30 bg-pink-500/5 p-4 hover:border-pink-500/50 transition-all">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-pink-400">{comparison.model2.modelName}</h4>
            <button
              onClick={() => onSelect(comparison.model2.modelName, comparison.model2)}
              className="rounded-full p-2 bg-pink-500/20 text-pink-400 hover:bg-pink-500/30 transition-all"
              title="اختر هذه النتيجة"
            >
              <Check size={16} />
            </button>
          </div>
          <div className="text-sm text-slate-300 max-h-64 overflow-y-auto">
            {comparison.model2.structured ? (
              <pre className="whitespace-pre-wrap text-xs">
                {JSON.stringify(comparison.model2.structured, null, 2)}
              </pre>
            ) : (
              <p>{comparison.model2.text}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
