const API_BASE = "/api";

function getAuthHeaders() {
  const token = localStorage.getItem("mobilestore_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseResponse(response, fallbackMessage) {
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error(payload?.message || fallbackMessage);
  }

  return payload;
}

export async function getProducts(filters = {}) {
  const result = await getProductsWithMeta(filters);
  return result.items;
}

export async function getProductsWithMeta(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      params.set(key, value);
    }
  });

  const response = await fetch(`${API_BASE}/products?${params.toString()}`);
  return parseResponse(response, "Failed to fetch products");
}

export async function getProductById(id) {
  const response = await fetch(`${API_BASE}/products/${id}`);
  return parseResponse(response, "Failed to fetch product details");
}

export async function submitProductReview(productId, payload) {
  const response = await fetch(`${API_BASE}/products/${productId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Failed to submit review");
}

export async function createCheckout(payload) {
  const response = await fetch(`${API_BASE}/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Checkout failed");
}

export async function registerUser(payload) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Registration failed");
}

export async function loginUser(payload) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Login failed");
}

export async function adminLogin(payload) {
  const response = await fetch(`${API_BASE}/auth/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Admin login failed");
}

export async function resetPassword(payload) {
  const response = await fetch(`${API_BASE}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Reset password failed");
}

export async function getProfile() {
  const response = await fetch(`${API_BASE}/users/profile`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch profile");
}

export async function updateProfile(payload) {
  const response = await fetch(`${API_BASE}/users/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Failed to update profile");
}

export async function getUserOrders() {
  const response = await fetch(`${API_BASE}/users/orders`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch order history");
}

export async function getAdminDashboard() {
  const response = await fetch(`${API_BASE}/admin/dashboard`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch dashboard data");
}

export async function getAdminProducts() {
  const response = await fetch(`${API_BASE}/admin/products`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch products");
}

export async function createAdminProduct(payload) {
  const response = await fetch(`${API_BASE}/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Failed to create product");
}

export async function updateAdminProduct(id, payload) {
  const response = await fetch(`${API_BASE}/admin/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Failed to update product");
}

export async function deleteAdminProduct(id) {
  const response = await fetch(`${API_BASE}/admin/products/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });

  if (!response.ok) {
    const payload = await response.json();
    throw new Error(payload.message || "Failed to delete product");
  }
}

export async function getAdminOrders() {
  const response = await fetch(`${API_BASE}/admin/orders`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch admin orders");
}

export async function updateAdminOrderStatus(orderId, status) {
  const response = await fetch(`${API_BASE}/admin/orders/${orderId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ status })
  });

  return parseResponse(response, "Failed to update order status");
}

export async function createChatSession(payload) {
  const response = await fetch(`${API_BASE}/chat/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Failed to create chat session");
}

export async function getChatMessages(sessionId) {
  const params = new URLSearchParams({ sessionId });
  const response = await fetch(`${API_BASE}/chat/messages?${params.toString()}`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch chat messages");
}

export async function sendChatMessage(payload) {
  const response = await fetch(`${API_BASE}/chat/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload)
  });

  return parseResponse(response, "Failed to send message");
}

export async function getAdminChatConversations() {
  const response = await fetch(`${API_BASE}/chat/admin/conversations`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch conversations");
}

export async function getAdminChatMessages(conversationId) {
  const response = await fetch(`${API_BASE}/chat/admin/conversations/${conversationId}/messages`, {
    headers: getAuthHeaders()
  });

  return parseResponse(response, "Failed to fetch conversation messages");
}

export async function sendAdminChatReply(conversationId, text) {
  const response = await fetch(`${API_BASE}/chat/admin/conversations/${conversationId}/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ text })
  });

  return parseResponse(response, "Failed to send admin reply");
}