const API_BASE_URL = '/api';

const apiService = {
  // Courses
  async getCourses(publishedOnly = true) {
    const res = await fetch(`${API_BASE_URL}/courses${publishedOnly ? '?published=true' : ''}`);
    const json = await res.json();
    return json.data?.courses || json;
  },
  async getCourseById(id) {
    const res = await fetch(`${API_BASE_URL}/courses/${id}`);
    const json = await res.json();
    return json.data?.course || json;
  },
  async enrollInCourse(courseId, token) {
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    return res.json();
  },
  async createCourse(courseData) {
    const res = await fetch(`${API_BASE_URL}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(courseData)
    });
    return res.json();
  },
  async deleteCourse(id) {
    const res = await fetch(`${API_BASE_URL}/courses/${id}`, { method: 'DELETE' });
    return res.json();
  },

  // Projects
  async getProjects() {
    const res = await fetch(`${API_BASE_URL}/projects`);
    return res.json();
  },
  async createProject(projectData) {
    const res = await fetch(`${API_BASE_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectData)
    });
    return res.json();
  },
  async deleteProject(id) {
    const res = await fetch(`${API_BASE_URL}/projects/${id}`, { method: 'DELETE' });
    return res.json();
  },

  // Leads
  async getLeads() {
    const res = await fetch(`${API_BASE_URL}/leads`);
    return res.json();
  },
  async updateLeadStatus(id, status) {
    const res = await fetch(`${API_BASE_URL}/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Payments (Paystack)
  async initializePayment(courseId, token) {
    const res = await fetch(`${API_BASE_URL}/payments/initialize`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ courseId })
    });
    return res.json();
  },
  async verifyPayment(reference, token) {
    const res = await fetch(`${API_BASE_URL}/payments/verify`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ reference })
    });
    return res.json();
  },

  // Uploads (Cloudinary)
  async uploadFile(file, type = 'image', token) {
    const formData = new FormData();
    formData.append(type, file);
    const res = await fetch(`${API_BASE_URL}/upload/${type}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    return res.json();
  },

  // Courses Edit & Delete
  async updateCourse(id, courseData) {
    const res = await fetch(`${API_BASE_URL}/courses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(courseData)
    });
    return res.json();
  },

  // Projects Edit
  async updateProject(id, projectData) {
    const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectData)
    });
    return res.json();
  },

  // Leads Delete
  async deleteLead(id) {
    const res = await fetch(`${API_BASE_URL}/leads/${id}`, { method: 'DELETE' });
    return res.json();
  },

  // Admin Panel endpoints
  async getOverviewStats(token) {
    const res = await fetch(`${API_BASE_URL}/admin/overview-stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },
  async getStudents(token) {
    const res = await fetch(`${API_BASE_URL}/admin/students`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },
  async toggleStudentActive(id, token) {
    const res = await fetch(`${API_BASE_URL}/admin/students/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },
  async deleteStudent(id, token) {
    const res = await fetch(`${API_BASE_URL}/admin/students/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  // Settings Panel endpoints
  async getSettings(token) {
    const res = await fetch(`${API_BASE_URL}/settings`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },
  async updateSettings(settingsData, token) {
    const res = await fetch(`${API_BASE_URL}/settings`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(settingsData)
    });
    return res.json();
  },
  async createCourse(courseData, token) {
    const res = await fetch(`${API_BASE_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(courseData),
    });
    return res.json();
  },
  async createModule(courseId, moduleData, token) {
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}/modules`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(moduleData),
    });
    return res.json();
  },
  async createLesson(moduleId, lessonData, token) {
    const res = await fetch(`${API_BASE_URL}/courses/modules/${moduleId}/lessons`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(lessonData),
    });
    return res.json();
  },
  async deleteCourse(courseId, token) {
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.status === 204) return { status: 'success' };
    return res.json();
  },
};

export default apiService;
