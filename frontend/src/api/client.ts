import type {
  AdminEnrollment,
  ApiEnvelope,
  Course,
  CourseListParams,
  CoursePayload,
  Enrollment,
  EnrollmentStatus,
  User,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

interface ErrorDetail {
  field?: string;
  message?: string;
}

interface ErrorPayload {
  message?: string;
  details?: ErrorDetail[] | string[] | null;
}

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly details: unknown;

  constructor(message: string, statusCode = 500, details: unknown = null) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
}

async function request<T>(path: string, { method = "GET", body, token }: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the SkillNest API server. Ensure the backend is running.",
      0
    );
  }

  const payload = (await response.json().catch(() => null)) as (ApiEnvelope<T> & ErrorPayload) | null;
  if (!response.ok) {
    const detailText = Array.isArray(payload?.details)
      ? payload.details
          .map((d) => (typeof d === "string" ? d : d.field ? `${d.field}: ${d.message}` : String(d)))
          .join("; ")
      : "";
    const msg = detailText
      ? `${payload?.message || "Request failed"} (${detailText})`
      : payload?.message || `Request failed with status ${response.status}`;
    throw new ApiClientError(msg, response.status, payload?.details ?? null);
  }

  return payload as ApiEnvelope<T>;
}

export const api = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/register", { method: "POST", body: data }),
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/login", { method: "POST", body: data }),
  me: (token: string) => request<{ user: User }>("/auth/me", { token }),

  listCourses: (params: CourseListParams = {}, token?: string | null) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== "") {
        qs.set(key, String(val));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ courses: Course[] }>(`/courses${suffix}`, { token });
  },
  getCourse: (id: string) => request<{ course: Course }>(`/courses/${id}`),
  createCourse: (data: CoursePayload, token: string | null) =>
    request<{ course: Course }>("/courses", { method: "POST", body: data, token }),
  updateCourse: (id: string, data: Partial<CoursePayload>, token: string | null) =>
    request<{ course: Course }>(`/courses/${id}`, { method: "PUT", body: data, token }),
  deleteCourse: (id: string, token: string | null) =>
    request<{ deletedId: string }>(`/courses/${id}`, { method: "DELETE", token }),

  myEnrollments: (token: string | null) =>
    request<{ enrollments: Enrollment[] }>("/enrollments/my", { token }),
  enroll: (courseId: string, token: string | null) =>
    request<{ enrollment: Enrollment }>("/enrollments", {
      method: "POST",
      body: { courseId },
      token,
    }),
  updateProgress: (enrollmentId: string, progressPercent: number, token: string | null) =>
    request<{ enrollment: { id: string; status: EnrollmentStatus; progressPercent: number } }>(
      `/enrollments/${enrollmentId}/progress`,
      {
        method: "PATCH",
        body: { progressPercent },
        token,
      }
    ),
  unenroll: (enrollmentId: string, token: string | null) =>
    request<{ deletedId: string }>(`/enrollments/${enrollmentId}`, { method: "DELETE", token }),

  adminListEnrollments: (token: string | null) =>
    request<{ enrollments: AdminEnrollment[] }>("/enrollments/admin/all", { token }),
  adminRemoveEnrollment: (enrollmentId: string, token: string | null) =>
    request<{ deletedId: string }>(`/enrollments/admin/${enrollmentId}`, {
      method: "DELETE",
      token,
    }),
};
