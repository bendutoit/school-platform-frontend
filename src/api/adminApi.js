import axiosInstance from './axiosConfig';

export const adminApi = {
  // Gestion des utilisateurs
  getUsers: async (page = 0, size = 10) => {
    try {
      console.log(`📡 Récupération des utilisateurs - page: ${page}, size: ${size}`);
      const response = await axiosInstance.get('/auth/users', {
        params: { page, size }
      });
      return response.data; // Retourne une Page<UserDto>
    } catch (error) {
      console.error("❌ Error fetching users:", error);
      throw error;
    }
  },

  searchUsers: async (keyword) => {
    try {
      console.log(`📡 Recherche d'utilisateurs - keyword: ${keyword}`);
      const response = await axiosInstance.get('/auth/users/search', {
        params: { keyword }
      });
      return response.data;
    } catch (error) {
      console.error("❌ Error searching users:", error);
      throw error;
    }
  },

  getUserById: async (id) => {
    try {
      console.log(`📡 Récupération de l'utilisateur ID: ${id}`);
      const response = await axiosInstance.get(`/auth/users/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching user ${id}:`, error);
      throw error;
    }
  },

  createUser: async (userData) => {
    try {
      console.log("📡 Création d'un utilisateur:", userData);
      const response = await axiosInstance.post('/auth/users', userData);
      console.log("✅ Utilisateur créé avec succès:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error creating user:", error);
      throw error;
    }
  },

  updateUser: async (id, userData) => {
  try {
    console.log(`📡 Mise à jour de l'utilisateur ID: ${id} avec:`, userData);
    
    // Ne pas modifier userData, l'envoyer tel quel
    const response = await axiosInstance.put(`/auth/users/${id}`, userData);
    
    return response.data;
  } catch (error) {
    console.error(`❌ Erreur détaillée pour l'utilisateur ${id}:`, {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    throw error;
  }
},

  deleteUser: async (id) => {
    try {
      console.log(`📡 Suppression de l'utilisateur ID: ${id}`);
      const response = await axiosInstance.delete(`/auth/users/${id}`);
      console.log("✅ Utilisateur supprimé avec succès");
      return response.data;
    } catch (error) {
      console.error(`❌ Error deleting user ${id}:`, error);
      throw error;
    }
  },

  assignRole: async (userId, roleId) => {
    try {
      console.log(`📡 Assignation du rôle ${roleId} à l'utilisateur ${userId}`);
      const response = await axiosInstance.post(`/auth/users/${userId}/roles/${roleId}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error assigning role ${roleId} to user ${userId}:`, error);
      throw error;
    }
  },

  removeRole: async (userId, roleId) => {
    try {
      console.log(`📡 Retrait du rôle ${roleId} de l'utilisateur ${userId}`);
      const response = await axiosInstance.delete(`/auth/users/${userId}/roles/${roleId}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error removing role ${roleId} from user ${userId}:`, error);
      throw error;
    }
  },

  enableUser: async (id) => {
    try {
      console.log(`📡 Activation de l'utilisateur ID: ${id}`);
      const response = await axiosInstance.patch(`/auth/users/${id}/enable`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error enabling user ${id}:`, error);
      throw error;
    }
  },

  disableUser: async (id) => {
    try {
      console.log(`📡 Désactivation de l'utilisateur ID: ${id}`);
      const response = await axiosInstance.patch(`/auth/users/${id}/disable`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error disabling user ${id}:`, error);
      throw error;
    }
  },

  // Gestion des rôles
  getRoles: async () => {
    try {
      console.log("📡 Récupération des rôles");
      const response = await axiosInstance.get('/auth/roles');
      console.log("✅ Rôles récupérés:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching roles:", error);
      throw error;
    }
  },

  getRoleById: async (id) => {
    try {
      console.log(`📡 Récupération du rôle ID: ${id}`);
      const response = await axiosInstance.get(`/auth/roles/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching role ${id}:`, error);
      throw error;
    }
  },

  createRole: async (roleData) => {
    try {
      console.log("📡 Création d'un rôle:", roleData);
      const response = await axiosInstance.post('/auth/roles', roleData);
      return response.data;
    } catch (error) {
      console.error("❌ Error creating role:", error);
      throw error;
    }
  },

  updateRole: async (id, roleData) => {
    try {
      console.log(`📡 Mise à jour du rôle ID: ${id} avec:`, roleData);
      const response = await axiosInstance.put(`/auth/roles/${id}`, roleData);
      return response.data;
    } catch (error) {
      console.error(`❌ Error updating role ${id}:`, error);
      throw error;
    }
  },

  deleteRole: async (id) => {
    try {
      console.log(`📡 Suppression du rôle ID: ${id}`);
      const response = await axiosInstance.delete(`/auth/roles/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Error deleting role ${id}:`, error);
      throw error;
    }
  },
  
deleteUser: async (id) => {
  try {
    console.log(`📡 Suppression utilisateur ID: ${id}`);
    const response = await axiosInstance.delete(`/auth/users/${id}`);
    console.log("✅ Réponse suppression:", response.data);
    console.log("✅ Status:", response.status);
    return response.data;
  } catch (error) {
    console.error("❌ Erreur détaillée:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    throw error;
  }
},
};