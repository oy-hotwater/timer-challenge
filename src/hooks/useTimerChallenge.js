import { useState, useEffect, useCallback } from 'react';

// 24時間をミリ秒で定義 (24時間 * 60分 * 60秒 * 1000ミリ秒)
const TIME_LIMIT = 24 * 60 * 60 * 1000; 
// 💡 テスト用: const TIME_LIMIT = 10 * 1000;

export function useTimerChallenge() {
  const [challengeStartTime, setChallengeStartTime] = useState(null);
  const [lastActionTime, setLastActionTime] = useState(null);
  const [logs, setLogs] = useState([]);
  const [now, setNow] = useState(Date.now());

  // --- データを保存する共通関数 ---
  const saveData = (newChallengeStart, newLastAction, newLogs) => {
    localStorage.setItem('timer_challenge_v2', JSON.stringify({
      challengeStartTime: newChallengeStart,
      lastActionTime: newLastAction,
      logs: newLogs
    }));
    setChallengeStartTime(newChallengeStart);
    setLastActionTime(newLastAction);
    setLogs(newLogs);
  };

  // --- 記録が途切れた（ゲームオーバー）時の処理 ---
  const handleGameOver = useCallback((currentTime, dataLastAction, dataChallengeStart, currentLogs) => {
    const deathTime = dataLastAction + TIME_LIMIT;
    const duration = deathTime - dataChallengeStart;

    const gameOverLog = {
      id: crypto.randomUUID(),
      type: 'record',
      action: '⏱️ 24時間経過によるリセット',
      timestamp: deathTime,
      startTime: dataChallengeStart,
      endTime: deathTime,
      duration: duration
    };

    return {
      newChallengeStart: currentTime,
      newLastAction: currentTime,
      newLogs: [gameOverLog, ...currentLogs]
    };
  }, []);

  // --- アクション（アクセス・クリック）の処理 ---
  const performAction = useCallback((actionName) => {
    const currentTime = Date.now();
    let currentLogs = [...logs];
    let dataLastAction = lastActionTime;
    let dataChallengeStart = challengeStartTime;

    if (!dataLastAction || !dataChallengeStart) {
      const savedData = localStorage.getItem('timer_challenge_v2');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        dataLastAction = parsed.lastActionTime;
        dataChallengeStart = parsed.challengeStartTime;
        currentLogs = parsed.logs || [];
      } else {
        dataLastAction = currentTime;
        dataChallengeStart = currentTime;
      }
    }

    if (currentTime - dataLastAction >= TIME_LIMIT) {
      const { newChallengeStart, newLastAction, newLogs } = handleGameOver(currentTime, dataLastAction, dataChallengeStart, currentLogs);
      dataChallengeStart = newChallengeStart;
      dataLastAction = newLastAction;
      currentLogs = newLogs;
      actionName = `${actionName} (新規スタート)`;
    }

    const actionLog = {
      id: crypto.randomUUID(),
      type: 'action',
      action: actionName,
      timestamp: currentTime
    };
    currentLogs = [actionLog, ...currentLogs];

    saveData(dataChallengeStart, currentTime, currentLogs);
    setNow(currentTime); 
  }, [logs, lastActionTime, challengeStartTime, handleGameOver]);

  // --- アプリ起動時（サイトアクセス時）の処理 ---
  useEffect(() => {
    performAction('サイトアクセス');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- 🌟 究極の最適化: 画面が見えている時だけ処理を回す ---
  useEffect(() => {
    let intervalId;

    const startTimer = () => {
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => {
        const currentTime = Date.now();
        setNow(currentTime);

        if (lastActionTime && (currentTime - lastActionTime >= TIME_LIMIT)) {
          const { newChallengeStart, newLastAction, newLogs } = handleGameOver(currentTime, lastActionTime, challengeStartTime, logs);
          saveData(newChallengeStart, newLastAction, newLogs);
        }
      }, 1000);
    };

    const stopTimer = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopTimer();
      } else {
        setNow(Date.now());
        const currentTime = Date.now();
        if (lastActionTime && (currentTime - lastActionTime >= TIME_LIMIT)) {
          const { newChallengeStart, newLastAction, newLogs } = handleGameOver(currentTime, lastActionTime, challengeStartTime, logs);
          saveData(newChallengeStart, newLastAction, newLogs);
        }
        startTimer();
      }
    };

    if (!document.hidden) {
      startTimer();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopTimer();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [lastActionTime, challengeStartTime, logs, handleGameOver]);

  // UI側に渡すデータと関数
  return {
    challengeStartTime,
    lastActionTime,
    logs,
    now,
    TIME_LIMIT,
    performAction
  };
}