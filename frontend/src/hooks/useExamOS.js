import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

const BASE = '/api/examos';

// ============================================================================
// EMPTY STATES (honest defaults — no fake data)
// ============================================================================

const EMPTY_WORKSPACE = null;

const EMPTY_OVERVIEW = {
  readinessScore: 0,
  totalStudyMinutes: 0,
  quizSuccessRate: 0,
  nextStudyTopic: null,
  weakAreas: [],
  aiFeedback: "Upload your first study material to get started!"
};

const EMPTY_PLANNER = { schedule: [], timeline: [] };
const EMPTY_SUBJECTS = { list: [] };
const EMPTY_PRACTICE = { recentScores: [], quizzes: [] };
const EMPTY_REVISION = {
  spacedRepetition: { progress: 0, easy: 0, medium: 0, hard: 0, message: 'No flashcards yet. Upload a material to generate cards.' },
  aiSummary: { title: 'No Summary Yet', description: 'Upload study materials to generate an AI revision summary.', readTime: '—', mastery: '—' },
  queue: [],
  decks: [],
  flashcards: [],
  dailyReadings: []
};
const EMPTY_ANALYTICS = {
  cardsReviewed: 0,
  confidenceCalibration: { accurateKnown: 0, luckyGuesses: 0, carelessErrors: 0 }
};

// ============================================================================
// HOOK
// ============================================================================

export const useExamOS = (workspaceId) => {
  const { token } = useAuth();

  const [workspace, setWorkspace] = useState(EMPTY_WORKSPACE);
  const [overview, setOverview] = useState(EMPTY_OVERVIEW);
  const [planner, setPlanner] = useState(EMPTY_PLANNER);
  const [subjects, setSubjects] = useState(EMPTY_SUBJECTS);
  const [practice, setPractice] = useState(EMPTY_PRACTICE);
  const [revision, setRevision] = useState(EMPTY_REVISION);
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS);
  const [materialStatuses, setMaterialStatuses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stable auth headers — won't cause re-renders
  const authHeaders = useMemo(() => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }), [token]);

  // Track study plan generation cooldown
  const lastGeneratedRef = useRef(null);

  // ============================================================================
  // SHARED FETCH — single source of truth, no duplication
  // ============================================================================

  const fetchAll = useCallback(async () => {
    if (!token || !workspaceId) return;

    const [wsRes, ovRes, plRes, suRes, prRes, reRes, anRes, stRes] = await Promise.allSettled([
      fetch(`${BASE}/workspaces/${workspaceId}`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/overview`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/planner`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/subjects`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/practice`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/revision`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/analytics`, { headers: authHeaders }),
      fetch(`${BASE}/workspaces/${workspaceId}/materials/status`, { headers: authHeaders }),
    ]);

    if (wsRes.status === 'fulfilled' && wsRes.value.ok) { const j = await wsRes.value.json(); setWorkspace(j.data || j); }
    if (ovRes.status === 'fulfilled' && ovRes.value.ok) { const j = await ovRes.value.json(); setOverview(j.data || j); }
    if (plRes.status === 'fulfilled' && plRes.value.ok) { const j = await plRes.value.json(); setPlanner(j.data || j); }
    if (suRes.status === 'fulfilled' && suRes.value.ok) { const j = await suRes.value.json(); setSubjects(j.data || j); }
    if (prRes.status === 'fulfilled' && prRes.value.ok) { const j = await prRes.value.json(); setPractice(j.data || j); }
    if (reRes.status === 'fulfilled' && reRes.value.ok) { const j = await reRes.value.json(); setRevision(j.data || j); }
    if (anRes.status === 'fulfilled' && anRes.value.ok) { const j = await anRes.value.json(); setAnalytics(j.data || j); }
    if (stRes.status === 'fulfilled' && stRes.value.ok) { const j = await stRes.value.json(); setMaterialStatuses(j.data || []); }
  }, [token, workspaceId, authHeaders]);

  // Initial load
  const fetchExamOSData = useCallback(async () => {
    if (!token || !workspaceId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      await fetchAll();
    } catch (err) {
      console.error('Failed to fetch ExamOS data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, workspaceId, fetchAll]);

  useEffect(() => {
    fetchExamOSData();
  }, [fetchExamOSData]);

  // ============================================================================
  // FIX 6: Material Status Polling — poll every 8s while any material is processing
  // ============================================================================
  useEffect(() => {
    if (!workspaceId || !token) return;

    const hasProcessing = materialStatuses.some(m =>
      m.processingStatus === 'processing' || m.processingStatus === 'pending'
    );

    if (!hasProcessing) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${BASE}/workspaces/${workspaceId}/materials/status`, { headers: authHeaders });
        if (!res.ok) return;
        const j = await res.json();
        const updated = j.data || [];
        setMaterialStatuses(updated);

        // If a material just became ready, do a full refresh
        const allDone = updated.every(m => m.processingStatus === 'ready' || m.processingStatus === 'failed');
        if (allDone) {
          await fetchAll();
          clearInterval(interval);
        }
      } catch (err) {
        // Silent — just wait for next poll
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [materialStatuses, workspaceId, token, authHeaders, fetchAll]);

  // ============================================================================
  // MUTATIONS
  // ============================================================================

  const updatePlannerTaskStatus = async (taskId, newStatus) => {
    // Optimistic update
    setPlanner(prev => ({
      ...prev,
      timeline: (prev.timeline || []).map(task =>
        (task.realId === taskId || task.id === taskId) ? { ...task, status: newStatus } : task
      )
    }));

    try {
      await fetch(`${BASE}/workspaces/${workspaceId}/planner/tasks/${taskId}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err) {
      console.error('Failed to update task:', err);
      // Revert: refetch on failure
      fetchAll();
    }
  };

  // FIX 5: Real boostSubject API call
  const boostSubject = async (subjectId) => {
    try {
      const res = await fetch(`${BASE}/workspaces/${subjectId}/boost`, {
        method: 'POST',
        headers: authHeaders
      });
      const j = await res.json();
      if (j.success) {
        await fetchAll();
        return { success: true };
      }
      return { success: false, error: j.error };
    } catch (err) {
      console.error('Boost failed:', err);
      return { success: false, error: err.message };
    }
  };

  // Study plan generation with 30-minute cooldown guard
  const generateStudyPlan = async () => {
    const now = Date.now();
    if (lastGeneratedRef.current && now - lastGeneratedRef.current < 30 * 60 * 1000) {
      const minsLeft = Math.ceil((30 * 60 * 1000 - (now - lastGeneratedRef.current)) / 60000);
      return { success: false, error: `Study plan was just generated. Please wait ${minsLeft} more minute(s).` };
    }
    try {
      const res = await fetch(`${BASE}/workspaces/${workspaceId}/planner/generate`, {
        method: 'POST',
        headers: authHeaders
      });
      const j = await res.json();
      if (j.success) {
        if (!j.queued) {
          lastGeneratedRef.current = now;
          await fetchAll();
        }
        return { success: true, queued: j.queued };
      }
      return { success: false, error: j.error };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  return {
    data: {
      workspace,
      overview,
      planner,
      subjects,
      practice,
      revision,
      analytics,
      materialStatuses
    },
    loading,
    error,
    mutations: {
      updatePlannerTaskStatus,
      boostSubject,
      generateStudyPlan,
      refresh: fetchAll
    }
  };
};

export default useExamOS;
