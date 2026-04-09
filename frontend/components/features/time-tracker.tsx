"use client";

import { startTimeEntry, stopTimeEntry } from "@/lib/api";
import { useState, useEffect } from "react";

interface TimeTrackerProps {
  taskId: string;
  totalTime: number;
  onTimeUpdate: (time: number) => void;
}

export default function TimeTracker({ taskId, totalTime, onTimeUpdate }: TimeTrackerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [inactivityCounter, setInactivityCounter] = useState(0);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
      setInactivityCounter((prev) => prev + 1);

      if (inactivityCounter + 1 >= 60) {
        handlePause();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, inactivityCounter]);

  const handleStart = async () => {
    try {
      setIsRunning(true);
      setElapsed(0);
      setInactivityCounter(0);
      await startTimeEntry(Number(taskId));
    } catch (error: any) {
      console.error("Failed to start time entry", error);
      const message = error?.message || "Failed to start time entry. Please try again.";
      if (typeof window !== "undefined") {
        alert(message);
      }
      setIsRunning(false);
    }
  };

  const handleStop = async () => {
    try {
      setIsRunning(false);
      onTimeUpdate(totalTime + elapsed);
      setElapsed(0);
      await stopTimeEntry(Number(taskId));
    } catch (error: any) {
      console.error("Failed to stop time entry", error);
      const message = error?.message || "Failed to stop time entry. Please try again.";
      if (typeof window !== "undefined") {
        alert(message);
      }
    }
  };

  const handlePause = () => setIsRunning(false);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="bg-slate-800 rounded p-3 transition-all duration-300 hover:bg-slate-750">
        <p className="text-sm text-slate-400">
          Total time: <span className="font-bold text-white">{formatTime(totalTime + elapsed)}</span>
        </p>
        {isRunning && (
          <p className="text-xs text-green-400 mt-1 animate-pulse">
            Session: {formatTime(elapsed)} (Auto-pause in {60 - inactivityCounter}s)
          </p>
        )}
      </div>

      <div className="flex gap-2">
        {!isRunning ? (
          <button onClick={handleStart} className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-white font-medium text-sm transition-all duration-300 transform hover:scale-105 animate-scale-in">
            ▶ Start
          </button>
        ) : (
          <>
            <button onClick={handlePause} className="flex-1 px-3 py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-white font-medium text-sm transition-all duration-300 transform hover:scale-105">
              ⏸ Pause
            </button>
            <button onClick={handleStop} className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-medium text-sm transition-all duration-300 transform hover:scale-105">
              ⏹ Stop
            </button>
          </>
        )}
      </div>
    </div>
  );
}