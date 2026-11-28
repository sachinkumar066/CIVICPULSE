const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

export const apiRequest = async (
  endpoint,
  options = {},
  skipAuthRedirect = false
) => {
  try {
    const token = localStorage.getItem("token");

    const headers = {
      ...options.headers,
    };

    // Automatically attach JWT token
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // Handle request body
    let body = options.body;

    if (
      body &&
      typeof body !== "string" &&
      !(body instanceof FormData)
    ) {
      body = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        ...options,
        headers,
        body,
      }
    );

    // Safely handle JSON and non-JSON responses
    const contentType = response.headers.get("content-type");

    let data = {};

    if (contentType?.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text };
    }

    // Handle expired or invalid authentication
    if (response.status === 401 && !skipAuthRedirect) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.assign("/login");

      throw new Error("Session expired. Please login again.");
    }

    // Handle other API errors
    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong"
      );
    }

    return data;

  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to server. Please try again."
      );
    }

    throw error;
  }
};