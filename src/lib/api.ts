import { auth } from './firebase.ts';
import type { CurrentUserAccess, LibraryBootstrapData } from '../types.ts';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const currentUser = auth.currentUser;
  if (currentUser) {
    const token = await currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(payload.error || `Request failed (${response.status})`) as Error & {
      status?: number;
    };
    err.status = response.status;
    throw err;
  }
  return payload as T;
}

export const api = {
  getMe: () => request<CurrentUserAccess>('/api/me'),
  bootstrap: () => request<LibraryBootstrapData>('/api/bootstrap'),
  uploadPhoto: (target: 'student' | 'faculty', dataUrl: string) =>
    request<{ url: string }>('/api/uploads/photo', {
      method: 'POST',
      body: JSON.stringify({ target, dataUrl }),
    }),
  trackResourceView: (id: number) =>
    request(`/api/resources/${id}/view`, { method: 'POST' }),
  updateProfile: (data: Record<string, unknown>) =>
    request('/api/profile', { method: 'PUT', body: JSON.stringify(data) }),
  updateFaculty: (id: number, data: Record<string, unknown>) =>
    request(`/api/faculty/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleLesson: (moduleId: number, lessonId: string) =>
    request(`/api/modules/${moduleId}/lessons/${encodeURIComponent(lessonId)}`, {
      method: 'PATCH',
    }),
  toggleTopic: (topicId: number) =>
    request(`/api/topics/${topicId}/toggle`, { method: 'PATCH' }),
  createTopic: (data: Record<string, unknown>) =>
    request('/api/topics', { method: 'POST', body: JSON.stringify(data) }),
  toggleExperiment: (experimentId: number) =>
    request(`/api/experiments/${experimentId}/toggle`, { method: 'PATCH' }),
  toggleViva: (vivaId: number) =>
    request(`/api/viva/${vivaId}/toggle`, { method: 'PATCH' }),
  createResource: (data: Record<string, unknown>) =>
    request('/api/resources', { method: 'POST', body: JSON.stringify(data) }),
  deleteResource: (id: number) =>
    request(`/api/resources/${id}`, { method: 'DELETE' }),
  createHackathon: (data: Record<string, unknown>) =>
    request('/api/hackathons', { method: 'POST', body: JSON.stringify(data) }),
  updateHackathon: (id: number, data: Record<string, unknown>) =>
    request(`/api/hackathons/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  createProject: (data: Record<string, unknown>) =>
    request('/api/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: number, data: Record<string, unknown>) =>
    request(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProject: (id: number) =>
    request(`/api/projects/${id}`, { method: 'DELETE' }),
  toggleSkillTopic: (skillId: number, topicIndex: number) =>
    request(`/api/skills/${skillId}/topics/${topicIndex}`, { method: 'PATCH' }),
  toggleCareerBookmark: (careerId: number) =>
    request(`/api/careers/${careerId}/bookmark`, { method: 'PATCH' }),
  createCareerItem: (data: Record<string, unknown>) =>
    request('/api/careers', { method: 'POST', body: JSON.stringify(data) }),
};
