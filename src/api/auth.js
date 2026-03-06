import axiosInstance from "./axiosConfig";

export const authApi = {
  login: async (credentials) => {
    try {
      const response = await axiosInstance.post("/auth/login", credentials);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Erreur lors de la connexion";
      console.error("Login error:", errorMessage);
      throw new Error(errorMessage);
    }
  },

  refreshToken: async (refreshToken) => {
    try {
      const response = await axiosInstance.post("/auth/refresh-token", {
        refreshToken,
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Erreur lors du rafraîchissement du token";
      console.error("Refresh token error:", errorMessage);
      throw new Error(errorMessage);
    }
  },

  logout: async () => {
    try {
      // Optionnel : appeler l'API de logout backend
      // await axiosInstance.post("/auth/logout");
      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      return { success: false, error: error.message };
    }
  },

  register: async (userData) => {
    try {
      const response = await axiosInstance.post("/auth/register", userData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Erreur lors de l'inscription";
      console.error("Register error:", errorMessage);
      throw new Error(errorMessage);
    }
  },

  forgotPassword: async (email) => {
    try {
      const response = await axiosInstance.post("/auth/forgot-password", { email });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Erreur lors de la demande de réinitialisation";
      console.error("Forgot password error:", errorMessage);
      throw new Error(errorMessage);
    }
  },

  resetPassword: async (token, newPassword) => {
    try {
      const response = await axiosInstance.post("/auth/reset-password", {
        token,
        newPassword,
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Erreur lors de la réinitialisation du mot de passe";
      console.error("Reset password error:", errorMessage);
      throw new Error(errorMessage);
    }
  },
};