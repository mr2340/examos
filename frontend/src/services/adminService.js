// my-app/src/services/adminService.js

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('ghd_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

const handleResponse = async (response) => {
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('ghd_token');
      window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }));
      // If using react-router directly, you might need a different approach, 
      // but this custom event matches the AuthContext logic.
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API request failed with status ${response.status}`);
  }
  return response.json();
};

export const adminService = {
  // Overview Stats
  getOverviewStats: async () => {
    const response = await fetch(`${API_URL}/admin/overview-stats`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Projects
  getProjects: async () => {
    const response = await fetch(`${API_URL}/projects`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createProject: async (data) => {
    const response = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  updateProject: async (id, data) => {
    const response = await fetch(`${API_URL}/projects/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  deleteProject: async (id) => {
    const response = await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Students
  getStudents: async () => {
    const response = await fetch(`${API_URL}/admin/students`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createStudent: async (data) => {
    const response = await fetch(`${API_URL}/admin/students`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  updateStudent: async (id, data) => {
    const response = await fetch(`${API_URL}/admin/students/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  toggleStudentActive: async (id) => {
    const response = await fetch(`${API_URL}/admin/students/${id}/toggle`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  deleteStudent: async (id) => {
    const response = await fetch(`${API_URL}/admin/students/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Leads
  getLeads: async () => {
    const response = await fetch(`${API_URL}/leads`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createLead: async (data) => {
    const response = await fetch(`${API_URL}/leads`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  updateLeadStatus: async (id, status) => {
    const response = await fetch(`${API_URL}/leads/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(response);
  },

  deleteLead: async (id) => {
    const response = await fetch(`${API_URL}/leads/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Settings / AI Tutor
  getSettings: async () => {
    const response = await fetch(`${API_URL}/settings`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  updateSettings: async (data) => {
    const response = await fetch(`${API_URL}/settings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  getAiCourses: async () => {
    const response = await fetch(`${API_URL}/admin/ai/courses`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getCourseRequests: async () => {
    const response = await fetch(`${API_URL}/admin/course-requests`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Courses
  getCourses: async () => {
    const response = await fetch(`${API_URL}/courses`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  createCourse: async (data) => {
    const response = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  updateCourse: async (id, data) => {
    const response = await fetch(`${API_URL}/courses/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  // Curriculum Builder
  createSection: async (courseId, data) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/sections`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  createLecture: async (courseId, sectionId, data) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/sections/${sectionId}/lectures`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  updateLecture: async (courseId, lectureId, data) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/lectures/${lectureId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  reorderCurriculum: async (courseId, type, items) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/reorder`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ type, items })
    });
    return handleResponse(response);
  },

  createQuizQuestion: async (courseId, lectureId, data) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/lectures/${lectureId}/questions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  addAttachment: async (courseId, lectureId, data) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/lectures/${lectureId}/attachments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  deleteAttachment: async (courseId, lectureId, attachmentId) => {
    const response = await fetch(`${API_URL}/courses/${courseId}/curriculum/lectures/${lectureId}/attachments/${attachmentId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    // the delete endpoint might return 204 No Content
    if (response.status === 204) return { status: 'success' };
    return handleResponse(response);
  }
};
