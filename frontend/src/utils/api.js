const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export const apiRequest = async (
  endpoint,
  options = {},
  skipAuthRedirect = false
) => {
  try {
    const token = localStorage.getItem("token");

    const headers = {
      ...options.headers
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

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
        body
      }
    );

    const contentType = response.headers.get("content-type");

    let data = {};

    if (contentType?.includes("application/json")) {
      data = await response.json();
    } else {
      const responseText = await response.text();
      data = {
        message: responseText
      };
    }

    // ==================================
    // HANDLE UNAUTHORIZED REQUEST
    // ==================================

    if (response.status === 401 && !skipAuthRedirect) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.assign("/login");

      throw new Error("Session expired. Please login again.");
    }

    // ==================================
    // HANDLE API ERRORS
    // ==================================

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong"
      );
    }

    return data;

  } catch (error) {

    // ==================================
    // HANDLE SERVER CONNECTION ERRORS
    // ==================================

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to server. Please try again.",
        {
          cause: error
        }
      );
    }

    throw error;
  }
};