import React from 'react';
// さきほど切り出したロジック（カスタムフック）を読み込む
import { useTimerChallenge } from './hooks/useTimerChallenge';

export default function App() {
  // ロジックから必要なデータと関数を受け取る
  const {
    challengeStartTime,
    lastActionTime,
    logs,
    now,
    TIME_LIMIT,
    performAction
  } = useTimerChallenge();

  const handleButtonClick = () => {
    performAction('ボタンクリック');
  };

  // --- 便利関数（見た目に関するものなのでUI側に残す） ---
  const formatDuration = (ms) => {
    if (ms < 0) return '0秒';
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    const parts = [];
    if (days > 0) parts.push(`${days}日`);
    if (hours > 0) parts.push(`${hours}時間`);
    if (minutes > 0) parts.push(`${minutes}分`);
    parts.push(`${seconds}秒`);
    return parts.join(' ') || '0秒';
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('ja-JP');
  };

  if (!challengeStartTime) return <div className="p-8 text-center text-gray-500">読み込み中...</div>;

  // 画面に表示するための計算
  const currentDuration = Math.max(0, now - challengeStartTime);
  const timeLeft = Math.max(0, TIME_LIMIT - (now - lastActionTime));
  const progressPercent = (timeLeft / TIME_LIMIT) * 100;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 p-4 md:p-8 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* --- 上部：タイマー表示エリア --- */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-slate-800 p-6 text-center text-white">
            <h1 className="text-xl font-bold opacity-90">継続チャレンジ</h1>
            <p className="text-sm opacity-70 mt-1">24時間以内にアクセスかクリックして記録を伸ばそう</p>
          </div>

          <div className="p-8 text-center space-y-8">
            {/* 継続時間 */}
            <div>
              <p className="text-sm font-bold text-slate-500 mb-2 tracking-wider">現在の継続時間</p>
              <div className="text-4xl md:text-6xl font-black text-blue-600 font-mono tracking-tight">
                {formatDuration(currentDuration)}
              </div>
              <p className="text-xs text-slate-400 mt-3">
                開始: {formatDate(challengeStartTime)}
              </p>
            </div>

            {/* 24時間リミット */}
            <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
              <div className="flex justify-between items-end mb-2">
                <p className="text-sm font-bold text-slate-600">残り時間 (リミット)</p>
                <p className={`text-2xl font-bold font-mono ${timeLeft < 3600000 ? 'text-red-500' : 'text-slate-700'}`}>
                  {formatDuration(timeLeft)}
                </p>
              </div>
              {/* プログレスバー */}
              <div className="w-full bg-slate-200 rounded-full h-3 mb-2 overflow-hidden">
                <div 
                  className={`h-3 rounded-full transition-all duration-1000 ease-linear ${progressPercent < 10 ? 'bg-red-500' : progressPercent < 30 ? 'bg-amber-400' : 'bg-green-500'}`}
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* 回復ボタン */}
            <div>
              <button 
                onClick={handleButtonClick}
                className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-12 rounded-xl shadow-lg transition-all transform hover:-translate-y-1 active:translate-y-0 active:scale-95 text-lg"
              >
                タップして残り時間を24時間に回復
              </button>
            </div>
          </div>
        </div>

        {/* --- 下部：ログ一覧エリア --- */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-bold text-slate-700 mb-4 border-b border-slate-100 pb-3">アクティビティログ</h2>
          
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {logs.map((log) => (
              <div 
                key={log.id} 
                className={`p-4 rounded-xl border ${
                  log.type === 'record' 
                    ? 'bg-red-50 border-red-100' 
                    : 'bg-white border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-sm font-bold ${log.type === 'record' ? 'text-red-600' : 'text-slate-600'}`}>
                    {log.action}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {formatDate(log.timestamp)}
                  </span>
                </div>
                
                {log.type === 'record' && (
                  <div className="mt-3 pt-3 border-t border-red-100/50 text-sm">
                    <div className="flex flex-col md:flex-row md:justify-between gap-2">
                      <div className="text-slate-600">
                        <p>開始: <span className="font-mono">{formatDate(log.startTime)}</span></p>
                        <p>終了: <span className="font-mono">{formatDate(log.endTime)}</span></p>
                      </div>
                      <div className="md:text-right">
                        <p className="text-xs text-slate-500">最終記録</p>
                        <p className="text-lg font-bold text-red-600 font-mono">{formatDuration(log.duration)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {logs.length === 0 && (
              <p className="text-slate-400 text-center py-8">ログはまだありません</p>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
}