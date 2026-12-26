import type {
  BackendHealth,
  DeleteImageResponse,
  DetectResponse,
  ImagesListResponse,
  MessageResponse,
  RefreshResponse,
  SignInResponse,
  SignUpResponse,
  UpdateProfileResponse,
  UploadImageResponse,
} from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setOnUnauthorized(cb: (() => void) | null) {
  onUnauthorizedCallback = cb;
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const record = data as Record<string, unknown>;
  if (typeof record.error === "string" && record.error.trim()) return record.error;
  if (typeof record.message === "string" && record.message.trim()) return record.message;
  if (Array.isArray(record.errors) && record.errors.length > 0) {
    const first = record.errors[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "message" in first && typeof first.message === "string") {
      return first.message;
    }
  }
  return fallback;
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

/**
 * Single-flight refresh call so concurrent 401s do not trigger
 * backend refresh-token reuse detection.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        setAccessToken(null);
        return null;
      }
      const data = (await parseJsonSafe(res)) as RefreshResponse | null;
      if (data?.accessToken) {
        setAccessToken(data.accessToken);
        return data.accessToken;
      }
      setAccessToken(null);
      return null;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
  /** Status codes that should return payload instead of throwing (e.g. 409 on /detect). */
  acceptedStatuses?: number[];
  timeoutMs?: number;
}

async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
  isRetry = false
): Promise<{ status: number; data: T }> {
  const {
    auth = false,
    acceptedStatuses = [],
    body,
    headers: customHeaders,
    timeoutMs = 30000,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  let requestBody: BodyInit | undefined;

  if (body instanceof FormData) {
    requestBody = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);
  }

  if (auth && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers,
      body: requestBody,
      credentials: "include",
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.", 408);
    }
    throw new ApiError("Could not reach the SecurePixel API. Check that the backend is running.", 0);
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 401 && auth && !isRetry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiRequest<T>(path, options, true);
    }
    onUnauthorizedCallback?.();
  }

  const data = await parseJsonSafe(res);

  if (!res.ok && !acceptedStatuses.includes(res.status)) {
    throw new ApiError(
      extractErrorMessage(data, `Request failed (${res.status})`),
      res.status,
      data
    );
  }

  return { status: res.status, data: data as T };
}

export const api = {
  async health(): Promise<BackendHealth> {
    const { data } = await apiRequest<BackendHealth>("/health", {
      timeoutMs: 8000,
      acceptedStatuses: [503],
    });
    return data;
  },

  async signup(payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    x_handle?: string;
    insta_handle?: string;
  }): Promise<SignUpResponse> {
    const { data } = await apiRequest<SignUpResponse>("/auth/signup", {
      method: "POST",
      body: payload,
    });
    return data;
  },

  async verifyOtp(payload: { email: string; otp_code: string }): Promise<MessageResponse> {
    const { data } = await apiRequest<MessageResponse>("/auth/verify-otp", {
      method: "POST",
      body: payload,
    });
    return data;
  },

  async resendOtp(payload: { email: string }): Promise<MessageResponse> {
    const { data } = await apiRequest<MessageResponse>("/auth/resend-otp", {
      method: "POST",
      body: payload,
    });
    return data;
  },

  async signin(payload: { email: string; password: string }): Promise<SignInResponse> {
    const { data } = await apiRequest<SignInResponse>("/auth/signin", {
      method: "POST",
      body: payload,
    });
    return data;
  },

  async signout(allDevices = false): Promise<MessageResponse> {
    const { data } = await apiRequest<MessageResponse>("/auth/signout", {
      method: "POST",
      body: { allDevices },
    });
    return data;
  },

  async updateProfile(payload: {
    profile_photo?: string;
    x_handle?: string;
    insta_handle?: string;
  }): Promise<UpdateProfileResponse> {
    const { data } = await apiRequest<UpdateProfileResponse>("/auth/profile", {
      method: "PATCH",
      auth: true,
      body: payload,
    });
    return data;
  },

  async listImages(params?: { limit?: number; cursor?: string }): Promise<ImagesListResponse> {
    const search = new URLSearchParams();
    if (params?.limit) search.set("limit", String(params.limit));
    if (params?.cursor) search.set("cursor", params.cursor);
    const qs = search.toString();
    const { data } = await apiRequest<ImagesListResponse>(`/images${qs ? `?${qs}` : ""}`, {
      auth: true,
    });
    return data;
  },

  async uploadImage(file: File): Promise<UploadImageResponse> {
    const form = new FormData();
    form.append("image", file);
    const { data } = await apiRequest<UploadImageResponse>("/upload", {
      method: "POST",
      auth: true,
      body: form,
      timeoutMs: 60000,
    });
    return data;
  },

  async detectImage(file: File): Promise<DetectResponse> {
    const form = new FormData();
    form.append("image", file);
    const { status, data } = await apiRequest<Omit<DetectResponse, "status">>("/detect", {
      method: "POST",
      auth: true,
      body: form,
      acceptedStatuses: [409],
      timeoutMs: 60000,
    });
    return { ...data, status };
  },

  async deleteImage(id: string): Promise<DeleteImageResponse> {
    const { data } = await apiRequest<DeleteImageResponse>(`/images/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
    });
    return data;
  },
};
