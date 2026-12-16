const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function request(endpoint, options = {}) {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...(options.body && !isFormData
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    throw new Error(`Cannot connect to backend: ${error.message}`);
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || data.message || "API request failed.");
  }

  return data;
}

// Backend health
export function getBackendHealth() {
  return request("/api/health");
}

// AI Engine health
export function getAIHealth() {
  return request("/api/ai/health");
}

// Network monitoring
export function getNetworkInterfaces() {
  return request("/api/network/interfaces");
}

export function getNetworkStats() {
  return request("/api/network/stats");
}

export function startNetworkCapture(interfaceName) {
  return request("/api/network/start", {
    method: "POST",
    body: JSON.stringify({
      interface: interfaceName,
    }),
  });
}

export function stopNetworkCapture() {
  return request("/api/network/stop", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

// PCAP analysis
export function analyzePcapFile(file) {
  const formData = new FormData();

  formData.append("file", file);

  return request("/api/pcap/analyze", {
    method: "POST",
    body: formData,
  });
}
