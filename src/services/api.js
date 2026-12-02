export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  let response;
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Could not reach the API. Check that the application server is running.");
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("The API returned an invalid response.", response.status);
  }

  if (!response.ok) {
    const error = payload && typeof payload === "object" ? payload.error : null;
    const message = typeof error === "string" && error.trim()
      ? error
      : typeof error?.message === "string" && error.message.trim()
        ? error.message
        : typeof payload?.message === "string" && payload.message.trim()
          ? payload.message
          : `The request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return payload;
}
