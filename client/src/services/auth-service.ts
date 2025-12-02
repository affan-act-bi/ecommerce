import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

// Log API configuration in development
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  console.log("🔧 Auth Service Configuration:");
  console.log("   API_BASE_URL:", API_BASE_URL);
  console.log("   Frontend Origin:", window.location.origin);
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "customer" | "seller" | "admin";
  is_active: boolean;
  is_email_verified: boolean;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

class AuthService {
  private apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  constructor() {
    // Add request interceptor to include auth token
    this.apiClient.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Log requests in development
        if (process.env.NODE_ENV === "development") {
          console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        }

        return config;
      },
      (error) => {
        console.error("Request interceptor error:", error);
        return Promise.reject(error);
      },
    );

    // Add response interceptor to handle auth errors
    this.apiClient.interceptors.response.use(
      (response) => {
        // Log successful responses in development
        if (process.env.NODE_ENV === "development") {
          console.log(
            `✅ API Response: ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`,
          );
        }
        return response;
      },
      (error) => {
        // Log errors in development
        if (process.env.NODE_ENV === "development") {
          console.error(
            `❌ API Error: ${error.response?.status || "Network"} ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
          );
          console.error("Error details:", error.response?.data || error.message);
        }

        // Handle different types of errors
        if (error.code === "ERR_NETWORK") {
          console.error("Network Error: Cannot connect to backend server");
          console.error("Make sure the backend server is running on", API_BASE_URL.replace("/api", ""));
        } else if (error.response?.status === 401) {
          console.log("Authentication expired, redirecting to login...");
          this.logout();
          if (typeof window !== "undefined") {
            window.location.href = "/auth/login";
          }
        }

        return Promise.reject(error);
      },
    );
  }

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      console.log("🔑 Attempting login for:", credentials.email);
      const response = await this.apiClient.post<AuthResponse>("/auth/login", credentials);

      if (response.data.success) {
        console.log("✅ Login successful for user:", response.data.data.user.email);
        this.setToken(response.data.data.token);
        this.setUser(response.data.data.user);
      }

      return response.data;
    } catch (error: any) {
      console.error("🔑 Login failed:", error.response?.data?.message || error.message);

      // Return a consistent error format
      return {
        success: false,
        message: error.response?.data?.message || "Login failed: Unable to connect to server",
        data: {
          user: {} as User,
          token: "",
        },
      };
    }
  }

  // Register user
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      console.log("📝 Attempting registration for:", userData.email);
      const response = await this.apiClient.post<AuthResponse>("/auth/register", userData);

      if (response.data.success) {
        console.log("✅ Registration successful for user:", response.data.data.user.email);
        this.setToken(response.data.data.token);
        this.setUser(response.data.data.user);
      }

      return response.data;
    } catch (error: any) {
      console.error("📝 Registration failed:", error.response?.data?.message || error.message);

      return {
        success: false,
        message: error.response?.data?.message || "Registration failed: Unable to connect to server",
        data: {
          user: {} as User,
          token: "",
        },
      };
    }
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await this.apiClient.get<{ success: boolean; data: User }>("/auth/me");

      if (response.data.success) {
        this.setUser(response.data.data);
        return response.data.data;
      }

      return null;
    } catch (error) {
      console.error("Failed to get current user:", error);
      return null;
    }
  }

  // Logout user
  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth-token");
      localStorage.removeItem("user");
      // Also remove from cookies for middleware
      document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    }
  }

  // Get stored token
  getToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth-token");
    }
    return null;
  }

  // Set token
  private setToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("auth-token", token);
      // Also set as cookie for middleware
      document.cookie = `auth-token=${token}; path=/; max-age=${7 * 24 * 60 * 60}`; // 7 days
    }
  }

  // Get stored user
  getUser(): User | null {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          return JSON.parse(userStr);
        } catch (error) {
          console.error("Failed to parse stored user:", error);
          return null;
        }
      }
    }
    return null;
  }

  // Set user
  private setUser(user: User): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(user));
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Check if user has specific role
  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.role === role;
  }

  // Check if user is admin
  isAdmin(): boolean {
    return this.hasRole("admin");
  }

  // Check if user is seller
  isSeller(): boolean {
    return this.hasRole("seller");
  }

  // Check if user is customer
  isCustomer(): boolean {
    return this.hasRole("customer");
  }

  // Update user profile
  async updateProfile(profileData: Partial<User>): Promise<{ success: boolean; data?: User; message?: string }> {
    try {
      const response = await this.apiClient.put<{ success: boolean; data: User; message: string }>(
        "/users/profile",
        profileData,
      );

      if (response.data.success) {
        this.setUser(response.data.data);
      }

      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || "Failed to update profile",
      };
    }
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.apiClient.put<{ success: boolean; message: string }>("/users/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });

      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || "Failed to change password",
      };
    }
  }
  // Test backend connection
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const healthUrl = API_BASE_URL.replace("/api", "/health");
      console.log("🔍 Testing backend connection to:", healthUrl);

      const response = await axios.get(healthUrl, { timeout: 5000 });

      if (response.data.success) {
        console.log("✅ Backend server is healthy");
        return {
          success: true,
          message: "Backend server is running and healthy",
        };
      } else {
        return {
          success: false,
          message: "Backend server responded but health check failed",
        };
      }
    } catch (error: any) {
      console.error("❌ Backend connection test failed:", error.message);

      if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        return {
          success: false,
          message: "Cannot connect to backend server. Make sure it's running on http://localhost:3000",
        };
      }

      return {
        success: false,
        message: `Connection error: ${error.message}`,
      };
    }
  }
}

export const authService = new AuthService();

// Auto-test connection in development
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  setTimeout(() => {
    authService.testConnection().then((result) => {
      if (!result.success) {
        console.warn("⚠️ Backend Connection Issue:", result.message);
        console.log("💡 Troubleshooting:");
        console.log("   1. Start backend server: cd server && npm run dev");
        console.log("   2. Check backend health: http://localhost:3000/health");
        console.log("   3. Verify CORS configuration allows http://localhost:3001");
      }
    });
  }, 1000);
}
