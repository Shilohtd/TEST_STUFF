const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    return data.access_token;
  } catch {
    return null;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { skipAuth = false, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(customHeaders as Record<string, string>),
  };

  if (!skipAuth) {
    const token = localStorage.getItem("access_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let res = await fetch(`${API_BASE}${path}`, { headers, ...rest });

  if (res.status === 401 && !skipAuth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(`${API_BASE}${path}`, { headers, ...rest });
    } else {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.location.href = "/login";
      throw new Error("Session expired");
    }
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errorBody.detail || `Request failed: ${res.status}`);
  }

  return res.json();
}

export function getWebSocketUrl(): string {
  const wsBase = API_BASE.replace(/^http/, "ws");
  const token = localStorage.getItem("access_token");
  return `${wsBase}/ws?token=${token}`;
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; display_name: string }) =>
      apiFetch<{ access_token: string; refresh_token: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
        skipAuth: true,
      }),
    login: (data: { email: string; password: string }) =>
      apiFetch<{ access_token: string; refresh_token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
        skipAuth: true,
      }),
  },
  profile: {
    get: () => apiFetch<Profile>("/api/profile/me"),
    update: (data: Partial<Profile>) =>
      apiFetch<Profile>("/api/profile/me", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  },
  fitness: {
    providers: () => apiFetch<{ providers: string[] }>("/api/fitness/providers"),
    connect: (provider: string) => {
      const token = localStorage.getItem("access_token");
      window.location.href = `${API_BASE}/api/fitness/connect/${provider}?token=${token}`;
    },
    connections: () => apiFetch<FitnessConnection[]>("/api/fitness/connections"),
    activities: () => apiFetch<Activity[]>("/api/fitness/activities"),
    summary: () => apiFetch<FitnessSummary>("/api/fitness/summary"),
  },
  discover: {
    profiles: () => apiFetch<{ profiles: DiscoverProfile[] }>("/api/discover"),
    swipe: (data: { target_user_id: string; direction: "like" | "pass" }) =>
      apiFetch<{ matched: boolean; match_id?: string; compatibility_score?: number }>(
        "/api/discover/swipe",
        { method: "POST", body: JSON.stringify(data) }
      ),
  },
  matches: {
    list: () => apiFetch<{ matches: Match[] }>("/api/matches"),
  },
  messages: {
    list: (matchId: string) => apiFetch<Message[]>(`/api/messages/${matchId}`),
    send: (matchId: string, content: string) =>
      apiFetch<Message>(`/api/messages/${matchId}`, {
        method: "POST",
        body: JSON.stringify({ content }),
      }),
  },
};

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  bio: string;
  age: number;
  city: string;
  photos: string[];
  fitness_badges: string[];
  preferred_activities: string[];
  fitness_level: string;
}

export interface FitnessConnection {
  provider: string;
  connected: boolean;
  username?: string;
  connected_at?: string;
}

export interface Activity {
  id: string;
  type: string;
  name: string;
  distance_km: number;
  duration_minutes: number;
  date: string;
  calories?: number;
  pace?: string;
  provider: string;
}

export interface FitnessSummary {
  weekly_distance_km: number;
  weekly_activities: number;
  weekly_duration_minutes: number;
  avg_pace: string;
  total_activities: number;
  fitness_score: number;
  streaks: { current: number; longest: number };
}

export interface DiscoverProfile {
  id: string;
  display_name: string;
  age: number;
  city: string;
  bio: string;
  photos: string[];
  compatibility_score: number;
  fitness_badges: string[];
  fitness_level: string;
  preferred_activities: string[];
  recent_activity?: string;
}

export interface Match {
  id: string;
  user: {
    id: string;
    display_name: string;
    photos: string[];
    city: string;
  };
  compatibility_score: number;
  matched_at: string;
  last_message?: {
    content: string;
    sent_at: string;
    sender_id: string;
  };
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  sent_at: string;
}
