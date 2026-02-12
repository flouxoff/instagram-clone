import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Créer l'instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur pour ajouter le token aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide, déconnexion
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// ============ AUTH ============

export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
  updateProfile: (profileData) => api.put("/auth/profile", profileData),
  updatePassword: (passwordData) => api.put("/auth/password", passwordData),
};

// ============ USERS ============

export const userAPI = {
  getProfile: (username) => api.get(`/users/${username}`),
  followUser: (userId) => api.post(`/users/${userId}/follow`),
  unfollowUser: (userId) => api.delete(`/users/${userId}/follow`),
  getFollowers: (userId) => api.get(`/users/${userId}/followers`),
  getFollowing: (userId) => api.get(`/users/${userId}/following`),
  getSuggestions: () => api.get("/users"),
  searchUsers: (query) => api.get(`/users/search/${query}`),
  savePost: (postId) => api.post(`/users/save/${postId}`),
  getSavedPosts: () => api.get("/users/saved/all"),
  updateProfile: (profileData) => api.put("/users/profile", profileData),
};

// ============ POSTS ============

export const postAPI = {
  createPost: (formData) =>
    api.post("/posts", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getFeed: (page = 1, limit = 10) =>
    api.get(`/posts/feed?page=${page}&limit=${limit}`),
  getPost: (postId) => api.get(`/posts/${postId}`),
  likePost: (postId) => api.post(`/posts/${postId}/like`),
  commentPost: (postId, text, parentComment = null) =>
    api.post(`/posts/${postId}/comment`, { text, parentComment }),
  deleteComment: (postId, commentId) =>
    api.delete(`/posts/${postId}/comments/${commentId}`),
  sharePost: (postId, caption) =>
    api.post(`/posts/${postId}/share`, { caption }),
  deletePost: (postId) => api.delete(`/posts/${postId}`),
  savePost: (postId) => api.post(`/posts/${postId}/save`),
  getSavedPosts: () => api.get("/posts/saved"),
};

// ============ STORIES ============

export const storyAPI = {
  createStory: (formData) =>
    api.post("/stories", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getStoriesFeed: () => api.get("/stories/feed"),
  getUserStories: (userId) => api.get(`/stories/user/${userId}`),
  viewStory: (storyId) => api.post(`/stories/${storyId}/view`),
  replyToStory: (storyId, text) =>
    api.post(`/stories/${storyId}/reply`, { text }),
  deleteStory: (storyId) => api.delete(`/stories/${storyId}`),
  getStoryViewers: (storyId) => api.get(`/stories/${storyId}/viewers`),
};

// ============ MESSAGES ============

export const messageAPI = {
  getConversations: () => api.get("/messages/conversations"),
  getMessages: (conversationId, page = 1) =>
    api.get(`/messages/${conversationId}?page=${page}`),
  sendMessage: (conversationId, messageData) =>
    api.post(`/messages/${conversationId}`, messageData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  createConversation: (recipientId) =>
    api.post("/messages/new", { recipientId }),
  deleteMessage: (messageId, forEveryone = false) =>
    api.delete(`/messages/${messageId}`, { data: { forEverything } }),
  markAsRead: (conversationId) => api.put(`/messages/${conversationId}/read`),
  archiveConversation: (conversationId) =>
    api.put(`/messages/${conversationId}/archive`),
  reactToMessage: (messageId, emoji) =>
    api.post(`/messages/${messageId}/react`, { emoji }),
};

export default api;
