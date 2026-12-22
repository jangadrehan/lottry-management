import axios, {
  AxiosInstance,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Perfect for Laravel Sanctum CORS/Cookies
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// 1. REQUEST INTERCEPTOR: Attach Token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Grab the token from wherever you store it (localStorage, sessionStorage, etc.)
    const token = localStorage.getItem("token"); // Adjust this key based on your app

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 2. RESPONSE INTERCEPTOR: Handle 401 Redirects properly
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response && error.response.status === 401) {
      console.error("Unauthorized Access Boss! Redirecting to Login...");
      
      // Clear out the dead/expired token
      localStorage.removeItem("token");
      sessionStorage.clear(); // Optional: clear session data

      // Actually redirect the user to the login route
      // Make sure this matches your actual frontend login route
      if (window.location.pathname !== '/login') {
         window.location.href = '/login'; 
      }
    }

    return Promise.reject(error);
  }
);

export default api;