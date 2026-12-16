import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const BASE = '/api';

// Default gamification state used as fallback during loading / API errors
const DEFAULT_GAMIFICATION = {
  xp: 0,
  level: 1,
  levelTitle: 'Junior Dev Apprentice',
  levelXpNeeded: 100,
  levelXpBase: 0,
  levelProgressPercent: 0,
  xpToNextLevel: 100
};

const useDashboard = () => {
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [gamification, setGamification] = useState(DEFAULT_GAMIFICATION);
  const [aiCourses, setAiCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const authHeaders = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const fetchDashboardData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      // Fire all fetches in parallel — individual failures are isolated
      const [statsRes, coursesRes, scheduleRes, assignmentsRes, gamRes, aiRes] =
        await Promise.allSettled([
          fetch(`${BASE}/dashboard/overview`,    { headers: authHeaders }),
          fetch(`${BASE}/dashboard/courses`,     { headers: authHeaders }),
          fetch(`${BASE}/dashboard/schedule`,    { headers: authHeaders }),
          fetch(`${BASE}/dashboard/assignments`, { headers: authHeaders }),
          fetch(`${BASE}/dashboard/gamification`,{ headers: authHeaders }),
          fetch(`${BASE}/ai/courses`,            { headers: authHeaders })
        ]);

      // Core stats
      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        setStats(await statsRes.value.json());
      }

      // Enrolled courses
      if (coursesRes.status === 'fulfilled' && coursesRes.value.ok) {
        setCourses(await coursesRes.value.json());
      }

      // Schedule
      if (scheduleRes.status === 'fulfilled' && scheduleRes.value.ok) {
        setSchedule(await scheduleRes.value.json());
      }

      // Assignments
      if (assignmentsRes.status === 'fulfilled' && assignmentsRes.value.ok) {
        setAssignments(await assignmentsRes.value.json());
      }

      // Gamification — silently fall back to defaults on error
      if (gamRes.status === 'fulfilled' && gamRes.value.ok) {
        setGamification(await gamRes.value.json());
      }

      // AI-generated courses
      if (aiRes.status === 'fulfilled' && aiRes.value.ok) {
        const aiData = await aiRes.value.json();
        // API returns array or { courses: [] } — normalise
        setAiCourses(Array.isArray(aiData) ? aiData : (aiData.data?.courses || aiData.courses || []));
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // ---------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------

  const toggleLesson = async (lessonId, isCompleted) => {
    try {
      const res = await fetch(`${BASE}/dashboard/progress/toggle`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ lessonId, isCompleted })
      });
      if (!res.ok) throw new Error('Failed to update progress');
      fetchDashboardData();
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const submitAssignment = async (assignmentId, submissionUrl) => {
    try {
      const res = await fetch(`${BASE}/dashboard/assignments/submit`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ assignmentId, submissionUrl })
      });
      if (!res.ok) throw new Error('Submission failed');
      fetchDashboardData();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await fetch(`${BASE}/dashboard/profile`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(profileData)
      });
      if (!res.ok) throw new Error('Update failed');
      const data = await res.json();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  /**
   * Claim the daily XP streak bonus from the backend.
   * Returns the updated gamification object, or null on failure.
   */
  const claimDailyXp = async () => {
    try {
      const res = await fetch(`${BASE}/users/claim-streak`, {
        method: 'PUT',
        headers: authHeaders
      });
      if (!res.ok) throw new Error('Claim failed');
      const json = await res.json();
      const data = json.data;
      
      const newLevel = data.level;
      const levelXpNeeded = newLevel * 100;
      const levelXpBase = (newLevel - 1) * 100;
      const levelProgressPercent = Math.min(
        100,
        Math.round(((data.totalXp - levelXpBase) / (levelXpNeeded - levelXpBase)) * 100)
      );

      // Patch local gamification state immediately
      setGamification(prev => ({
        ...prev,
        xp: data.totalXp,
        level: data.level,
        levelProgressPercent,
        xpToNextLevel: Math.max(0, levelXpNeeded - data.totalXp)
      }));
      return data;
    } catch (err) {
      console.error('claimDailyXp error:', err);
      return null;
    }
  };

  /**
   * Locally award XP (optimistic update only — used when backend awards
   * XP as a side-effect of other actions like lesson completion, quiz answers).
   * Call fetchDashboardData() to sync authoritative values from the server.
   */
  const localAwardXp = (amount) => {
    setGamification(prev => {
      const newXp = prev.xp + amount;
      const newLevel = Math.floor(newXp / 100) + 1;
      const levelXpNeeded = newLevel * 100;
      const levelXpBase = (newLevel - 1) * 100;
      const levelProgressPercent = Math.min(
        100,
        Math.round(((newXp - levelXpBase) / (levelXpNeeded - levelXpBase)) * 100)
      );
      const titles = { 5: 'VIP Lead Architect', 3: 'Fullstack Compiler' };
      const levelTitle = newLevel >= 5
        ? 'VIP Lead Architect'
        : newLevel >= 3
          ? 'Fullstack Compiler'
          : 'Junior Dev Apprentice';
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        levelTitle,
        levelXpNeeded,
        levelXpBase,
        levelProgressPercent,
        xpToNextLevel: Math.max(0, levelXpNeeded - newXp)
      };
    });
  };

  return {
    // Data
    stats,
    courses,
    schedule,
    assignments,
    gamification,
    aiCourses,
    // Meta
    loading,
    error,
    // Actions
    refresh: fetchDashboardData,
    toggleLesson,
    submitAssignment,
    updateProfile,
    claimDailyXp,
    localAwardXp
  };
};

export default useDashboard;
