import React, { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { adminApi } from "../api/adminApi";
import "./AdminPage.css";
import {
  Users,
  Shield,
  UserPlus,
  Edit2,
  Trash2,
  Save,
  X,
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Mail,
  Phone,
  Calendar,
  Lock,
} from "lucide-react";

export const AdminPage = () => {
  const { state } = useAuth();
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // États pour les modales
  const [showUserModal, setShowUserModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingRole, setEditingRole] = useState(null);

  // États pour les formulaires
  const [userForm, setUserForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    phone: "",
    roles: [],
  });

  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    permissions: [],
  });

  // États pour la recherche et filtres
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // État pour la pagination
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0,
  });

  // Liste des rôles système protégés
  const systemRoles = ["ROLE_ADMIN", "ROLE_USER", "ROLE_SUPER_ADMIN"];

  // Charger les données au montage
  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchRoles();
        await fetchUsers();
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
      }
    };
    loadData();
  }, []);

  // Récupérer les utilisateurs
  const fetchUsers = async (page = 0) => {
    setLoading(true);
    try {
      const data = await adminApi.getUsers(page, pagination.size);
      console.log("📥 Données brutes du backend:", data);

      // Transformer les données pour avoir des objets de rôle complets
      const transformedUsers = data.content.map((user) => {
        // Si les rôles sont des strings, les convertir en objets
        if (
          user.roles &&
          user.roles.length > 0 &&
          typeof user.roles[0] === "string"
        ) {
          user.roles = user.roles.map((roleName) => {
            // Chercher le rôle correspondant dans la liste
            const matchingRole = roles.find((r) => r.name === roleName);
            if (matchingRole) {
              return matchingRole;
            }
            // Si pas trouvé, créer un objet temporaire
            return {
              id: roleName,
              name: roleName,
            };
          });
        }

        return user;
      });

      console.log("🔄 Utilisateurs transformés:", transformedUsers);
      setUsers(transformedUsers);

      setPagination({
        page: data.number || 0,
        size: data.size || 10,
        totalPages: data.totalPages || 0,
        totalElements: data.totalElements || 0,
      });
      setError(null);
    } catch (err) {
      setError("Erreur lors du chargement des utilisateurs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les rôles
  const fetchRoles = async () => {
    try {
      const data = await adminApi.getRoles();
      console.log("Rôles chargés:", data);
      setRoles(data);
    } catch (err) {
      console.error("Erreur lors du chargement des rôles", err);
      setError("Erreur lors du chargement des rôles");
    }
  };

  // Vérifier si un rôle est système
  const isSystemRole = (roleName) => {
    return systemRoles.includes(roleName);
  };

  // Gérer la création/modification d'utilisateur
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Nettoyer les IDs des rôles
      const cleanRoleIds = userForm.roles
        .filter((id) => id !== null && id !== undefined && !isNaN(id))
        .map((id) => Number(id));

      console.log("🔍 IDs des rôles nettoyés:", cleanRoleIds);

      const userData = {
        id: editingUser ? editingUser.id : null,
        username: userForm.username,
        email: userForm.email,
        firstName: userForm.firstName,
        lastName: userForm.lastName,
        phone: userForm.phone || "",
        roleIds: cleanRoleIds,
      };

      // Ajouter le mot de passe seulement pour la création
      if (!editingUser) {
        if (userForm.password !== userForm.confirmPassword) {
          setError("Les mots de passe ne correspondent pas");
          setLoading(false);
          return;
        }
        userData.password = userForm.password;
      }

      console.log(
        "📤 Données envoyées au backend:",
        JSON.stringify(userData, null, 2),
      );

      let response;
      if (editingUser) {
        console.log("🔄 Modification utilisateur ID:", editingUser.id);
        response = await adminApi.updateUser(editingUser.id, userData);
      } else {
        console.log("➕ Création utilisateur");
        response = await adminApi.createUser(userData);
      }

      console.log("✅ Réponse du backend:", response);
      setSuccess(
        editingUser
          ? "Utilisateur modifié avec succès"
          : "Utilisateur créé avec succès",
      );

      // Réinitialiser et fermer la modale
      resetUserForm();
      setShowUserModal(false);

      // Recharger la liste
      await fetchUsers();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("❌ Erreur complète:", err);

      if (err.response) {
        console.error("Status:", err.response.status);
        console.error("Données d'erreur:", err.response.data);

        let errorMessage =
          err.response.data?.message ||
          err.response.data?.error ||
          JSON.stringify(err.response.data);

        setError(`Erreur ${err.response.status}: ${errorMessage}`);
      } else {
        setError(err.message || "Une erreur est survenue");
      }
    } finally {
      setLoading(false);
    }
  };

  // Gérer la création/modification de rôle
  const handleRoleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Vérifier si c'est un rôle système et qu'on essaie de le modifier
      if (editingRole && isSystemRole(editingRole.name)) {
        setError("Les rôles système (ADMIN, USER) ne peuvent pas être modifiés");
        setLoading(false);
        return;
      }

      // Préparer les données du rôle
      const roleData = {
        name: roleForm.name.startsWith("ROLE_")
          ? roleForm.name
          : `ROLE_${roleForm.name}`,
        description: roleForm.description,
        permissions: roleForm.permissions,
      };

      if (editingRole) {
        console.log("Modification rôle ID:", editingRole.id, roleData);
        await adminApi.updateRole(editingRole.id, roleData);
        setSuccess("Rôle modifié avec succès");
      } else {
        console.log("Création rôle:", roleData);
        await adminApi.createRole(roleData);
        setSuccess("Rôle créé avec succès");
      }

      resetRoleForm();
      setShowRoleModal(false);
      await fetchRoles();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("Erreur lors de la soumission du rôle:", err);
      
      // Gérer spécifiquement l'erreur de rôle système
      if (err.response?.data?.message?.includes("Cannot modify system role")) {
        setError("Les rôles système ne peuvent pas être modifiés");
      } else {
        setError(err.response?.data?.message || "Une erreur est survenue");
      }
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un utilisateur
  const handleDeleteUser = async (userId) => {
    const userToDelete = users.find((u) => u.id === userId);
    const userName = userToDelete
      ? `${userToDelete.firstName || ""} ${userToDelete.lastName || ""} (${userToDelete.username})`.trim()
      : "cet utilisateur";

    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${userName} ?`)) {
      console.log(`🗑️ Tentative de suppression de l'utilisateur ID: ${userId}`);

      try {
        const response = await adminApi.deleteUser(userId);
        console.log("✅ Réponse suppression:", response);

        setSuccess(`Utilisateur supprimé avec succès`);
        await fetchUsers(); // Recharger la liste
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        console.error("❌ Erreur lors de la suppression:", err);

        if (err.response) {
          console.error("Status:", err.response.status);
          console.error("Données:", err.response.data);
          setError(
            `Erreur ${err.response.status}: ${err.response.data?.message || "Impossible de supprimer"}`,
          );
        } else {
          setError("Erreur lors de la suppression");
        }
      }
    }
  };

  // Supprimer un rôle
  const handleDeleteRole = async (roleId, roleName) => {
    // Empêcher la suppression des rôles système
    if (isSystemRole(roleName)) {
      setError("Les rôles système ne peuvent pas être supprimés");
      return;
    }

    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce rôle ?")) {
      try {
        await adminApi.deleteRole(roleId);
        setSuccess("Rôle supprimé avec succès");
        await fetchRoles();
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError("Erreur lors de la suppression");
      }
    }
  };

  // Réinitialiser les formulaires
  const resetUserForm = () => {
    setUserForm({
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      phone: "",
      roles: [],
    });
    setEditingUser(null);
  };

  const resetRoleForm = () => {
    setRoleForm({
      name: "",
      description: "",
      permissions: [],
    });
    setEditingRole(null);
  };

  // Ouvrir la modale d'édition d'utilisateur
  const openEditUser = (user) => {
    console.log("📝 Édition de l'utilisateur:", user);
    console.log("📋 Rôles disponibles:", roles);

    // Extraire correctement les IDs des rôles
    let roleIds = [];

    if (user.roles && Array.isArray(user.roles)) {
      roleIds = user.roles
        .map((role) => {
          // Si le rôle est un objet avec un ID
          if (typeof role === "object" && role !== null && role.id) {
            console.log(`✅ Rôle objet trouvé: ${role.name} (ID: ${role.id})`);
            return role.id;
          }

          // Si le rôle est un string (ex: "ROLE_USER")
          if (typeof role === "string") {
            console.log(`🔍 Recherche de l'ID pour le rôle: ${role}`);
            // Chercher dans la liste des rôles
            const foundRole = roles.find(
              (r) =>
                r.name === role ||
                r.name === `ROLE_${role}` ||
                r.name.replace("ROLE_", "") === role.replace("ROLE_", ""),
            );

            if (foundRole) {
              console.log(
                `✅ Rôle trouvé: ${foundRole.name} (ID: ${foundRole.id})`,
              );
              return foundRole.id;
            } else {
              console.warn(`⚠️ Rôle non trouvé dans la liste: ${role}`);
              return null;
            }
          }

          return null;
        })
        .filter((id) => id !== null && id !== undefined);
    }

    console.log("✅ IDs des rôles extraits (finaux):", roleIds);

    setEditingUser(user);
    setUserForm({
      username: user.username,
      email: user.email,
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phone: user.phone || "",
      roles: roleIds,
      password: "",
      confirmPassword: "",
    });
    setShowUserModal(true);
  };

  // Ouvrir la modale d'édition de rôle
  const openEditRole = (role) => {
    // Empêcher la modification des rôles système
    if (isSystemRole(role.name)) {
      setError("Les rôles système ne peuvent pas être modifiés");
      return;
    }

    setEditingRole(role);
    setRoleForm({
      name: role.name.replace("ROLE_", ""),
      description: role.description || "",
      permissions: role.permissions || [],
    });
    setShowRoleModal(true);
  };

  // Filtrer les utilisateurs
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole =
      roleFilter === "all" ||
      user.roles?.some((role) => {
        const roleName = typeof role === "object" ? role.name : role;
        return (
          roleName === roleFilter ||
          roleName.replace("ROLE_", "") === roleFilter ||
          roleName.replace("ROLE_", "") === roleFilter.toUpperCase()
        );
      });

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.enabled) ||
      (statusFilter === "inactive" && !user.enabled);

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Fonction pour afficher les rôles avec des badges colorés
  const renderRoleBadges = (userRoles) => {
    console.log("🎨 Rendu des badges pour rôles:", userRoles);

    if (!userRoles || userRoles.length === 0) {
      return <span className="role-badge role-none">Aucun rôle</span>;
    }

    return userRoles
      .filter((role) => role !== null && role !== undefined)
      .map((role, index) => {
        let roleName = "";
        let roleId = index;

        // Gérer tous les formats possibles
        if (typeof role === "object" && role !== null) {
          // Format objet { id, name }
          roleName = role.name || "";
          roleId = role.id || index;
        } else if (typeof role === "string") {
          // Format string "ROLE_USER"
          roleName = role;
        }

        const displayRole = roleName.replace("ROLE_", "");

        let badgeClass = "role-badge";
        if (displayRole === "ADMIN" || displayRole === "SUPER_ADMIN") {
          badgeClass += " role-admin";
        } else if (displayRole === "USER") {
          badgeClass += " role-user";
        } else if (displayRole === "MANAGER") {
          badgeClass += " role-manager";
        } else if (displayRole === "TEACHER" || displayRole === "PROFESSEUR") {
          badgeClass += " role-teacher";
        } else if (displayRole === "STUDENT" || displayRole === "ÉTUDIANT") {
          badgeClass += " role-student";
        } else {
          badgeClass += " role-default";
        }

        return (
          <span key={roleId} className={badgeClass}>
            {displayRole}
          </span>
        );
      });
  };

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div className="header-left">
          <h1>
            <Shield size={28} />
            Administration
          </h1>
          <p className="welcome-text">
            Bienvenue, {state.user?.username} | Rôles:{" "}
            {state.user?.roles?.map((r) => r.replace("ROLE_", "")).join(", ")}
          </p>
        </div>
        <button
          className="refresh-button"
          onClick={() => {
            fetchUsers();
            fetchRoles();
          }}
        >
          <RefreshCw size={18} />
          Actualiser
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="notification error">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {success && (
        <div className="notification success">
          <CheckCircle size={20} />
          <span>{success}</span>
          <button onClick={() => setSuccess(null)}>×</button>
        </div>
      )}

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          <Users size={18} />
          Utilisateurs
        </button>
        <button
          className={`tab ${activeTab === "roles" ? "active" : ""}`}
          onClick={() => setActiveTab("roles")}
        >
          <Shield size={18} />
          Rôles & Permissions
        </button>
      </div>

      {/* Contenu principal */}
      <div className="admin-content">
        {activeTab === "users" && (
          <div className="users-section">
            {/* Barre d'outils */}
            <div className="toolbar">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Rechercher un utilisateur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="filters">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all">Tous les rôles</option>
                  {roles.map((role) => (
                    <option
                      key={role.id}
                      value={role.name.replace("ROLE_", "")}
                    >
                      {role.name.replace("ROLE_", "")}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="active">Actifs</option>
                  <option value="inactive">Inactifs</option>
                </select>
              </div>

              <button
                className="btn-primary"
                onClick={() => {
                  resetUserForm();
                  setShowUserModal(true);
                }}
              >
                <UserPlus size={18} />
                Nouvel utilisateur
              </button>
            </div>

            {/* Tableau des utilisateurs */}
            {loading && <div className="loader">Chargement...</div>}

            {!loading && (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>Contact</th>
                      <th>Rôles</th>
                      <th>Statut</th>
                      <th>Dernière connexion</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <tr key={user.id}>
                          <td className="user-info">
                            <div className="user-avatar">
                              {user.firstName?.[0] || user.username?.[0] || "U"}
                              {user.lastName?.[0] || ""}
                            </div>
                            <div>
                              <div className="user-name">
                                {user.firstName || ""} {user.lastName || ""}
                              </div>
                              <div className="user-username">
                                @{user.username}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="contact-info">
                              <Mail size={14} />
                              <span>{user.email}</span>
                            </div>
                            {user.phone && (
                              <div className="contact-info">
                                <Phone size={14} />
                                <span>{user.phone}</span>
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="roles-list">
                              {renderRoleBadges(user.roles)}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`status-badge ${user.enabled ? "active" : "inactive"}`}
                            >
                              {user.enabled ? "Actif" : "Inactif"}
                            </span>
                          </td>
                          <td>
                            <div className="last-login">
                              <Calendar size={14} />
                              {user.lastLogin
                                ? new Date(user.lastLogin).toLocaleDateString(
                                    "fr-FR",
                                  )
                                : "Jamais"}
                            </div>
                          </td>
                          <td className="actions">
                            <button
                              className="btn-icon"
                              title="Modifier"
                              onClick={() => openEditUser(user)}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              className="btn-icon delete"
                              title="Supprimer"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="text-center"
                          style={{ padding: "30px", textAlign: "center" }}
                        >
                          Aucun utilisateur trouvé
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Pagination */}
                {pagination.totalPages > 0 && (
                  <div className="pagination">
                    <button
                      onClick={() => fetchUsers(pagination.page - 1)}
                      disabled={pagination.page === 0}
                      className="pagination-btn"
                    >
                      Précédent
                    </button>

                    <span className="pagination-info">
                      Page {pagination.page + 1} sur {pagination.totalPages}
                      <span className="pagination-total">
                        ({pagination.totalElements} utilisateurs)
                      </span>
                    </span>

                    <button
                      onClick={() => fetchUsers(pagination.page + 1)}
                      disabled={pagination.page >= pagination.totalPages - 1}
                      className="pagination-btn"
                    >
                      Suivant
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "roles" && (
          <div className="roles-section">
            {/* Barre d'outils rôles */}
            <div className="toolbar">
              <h2>Gestion des rôles</h2>
              <button
                className="btn-primary"
                onClick={() => {
                  resetRoleForm();
                  setShowRoleModal(true);
                }}
              >
                <Shield size={18} />
                Nouveau rôle
              </button>
            </div>

            {/* Liste des rôles */}
            <div className="roles-grid">
              {roles.map((role) => {
                const isSystem = isSystemRole(role.name);
                
                return (
                  <div key={role.id} className={`role-card ${isSystem ? 'system-role' : ''}`}>
                    <div className="role-card-header">
                      <h3>
                        {role.name.replace("ROLE_", "")}
                        {isSystem && <Lock size={14} className="system-lock" />}
                      </h3>
                      <div className="role-actions">
                        <button
                          className={`btn-icon ${isSystem ? 'disabled' : ''}`}
                          onClick={() => openEditRole(role)}
                          disabled={isSystem}
                          title={isSystem ? "Les rôles système ne peuvent pas être modifiés" : "Modifier"}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className={`btn-icon delete ${isSystem ? 'disabled' : ''}`}
                          onClick={() => handleDeleteRole(role.id, role.name)}
                          disabled={isSystem}
                          title={isSystem ? "Les rôles système ne peuvent pas être supprimés" : "Supprimer"}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <p className="role-description">{role.description}</p>
                    <div className="permissions-list">
                      <h4>Permissions :</h4>
                      {role.permissions && role.permissions.length > 0 ? (
                        role.permissions.map((perm, index) => (
                          <span key={index} className="permission-badge">
                            {perm}
                          </span>
                        ))
                      ) : (
                        <span className="permission-badge permission-none">
                          Aucune permission
                        </span>
                      )}
                    </div>
                    <div className="role-stats">
                      <Users size={14} />
                      <span>{role.userCount || 0} utilisateurs</span>
                    </div>
                    {isSystem && (
                      <div className="system-badge">
                        Rôle système - Protégé
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modale Utilisateur */}
      {showUserModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingUser ? "Modifier" : "Créer"} un utilisateur</h2>
              <button
                className="close-button"
                onClick={() => setShowUserModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUserSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Prénom</label>
                  <input
                    type="text"
                    value={userForm.firstName}
                    onChange={(e) =>
                      setUserForm({ ...userForm, firstName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    type="text"
                    value={userForm.lastName}
                    onChange={(e) =>
                      setUserForm({ ...userForm, lastName: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Nom d'utilisateur</label>
                <input
                  type="text"
                  value={userForm.username}
                  onChange={(e) =>
                    setUserForm({ ...userForm, username: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) =>
                    setUserForm({ ...userForm, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="tel"
                  value={userForm.phone}
                  onChange={(e) =>
                    setUserForm({ ...userForm, phone: e.target.value })
                  }
                />
              </div>

              {!editingUser && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Mot de passe</label>
                      <input
                        type="password"
                        value={userForm.password}
                        onChange={(e) =>
                          setUserForm({ ...userForm, password: e.target.value })
                        }
                        required={!editingUser}
                      />
                    </div>
                    <div className="form-group">
                      <label>Confirmer le mot de passe</label>
                      <input
                        type="password"
                        value={userForm.confirmPassword}
                        onChange={(e) =>
                          setUserForm({
                            ...userForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        required={!editingUser}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="form-group">
                <label>Rôles</label>
                <div className="roles-checkboxes">
                  {roles.map((role) => (
                    <label key={role.id} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={userForm.roles.includes(role.id)}
                        onChange={(e) => {
                          const newRoles = e.target.checked
                            ? [...userForm.roles, role.id]
                            : userForm.roles.filter((r) => r !== role.id);
                          setUserForm({ ...userForm, roles: newRoles });
                        }}
                      />
                      <span>{role.name.replace("ROLE_", "")}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    resetUserForm();
                    setShowUserModal(false);
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    "Enregistrement..."
                  ) : (
                    <>
                      <Save size={18} />
                      {editingUser ? "Mettre à jour" : "Créer"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modale Rôle */}
      {showRoleModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingRole ? "Modifier" : "Créer"} un rôle</h2>
              <button
                className="close-button"
                onClick={() => {
                  resetRoleForm();
                  setShowRoleModal(false);
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRoleSubmit} className="modal-form">
              <div className="form-group">
                <label>Nom du rôle</label>
                <input
                  type="text"
                  value={roleForm.name}
                  onChange={(e) =>
                    setRoleForm({ ...roleForm, name: e.target.value })
                  }
                  placeholder="Ex: ADMIN, USER"
                  required
                  disabled={editingRole} // Désactiver la modification du nom pour un rôle existant
                />
                {editingRole && (
                  <small className="form-hint">
                    Le nom d'un rôle ne peut pas être modifié
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={roleForm.description}
                  onChange={(e) =>
                    setRoleForm({ ...roleForm, description: e.target.value })
                  }
                  placeholder="Description du rôle..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Permissions</label>
                <div className="permissions-input">
                  <input
                    type="text"
                    placeholder="Ajouter une permission (ex: user:read)"
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const permission = e.target.value.trim();
                        if (
                          permission &&
                          !roleForm.permissions.includes(permission)
                        ) {
                          setRoleForm({
                            ...roleForm,
                            permissions: [...roleForm.permissions, permission],
                          });
                          e.target.value = "";
                        }
                      }
                    }}
                  />
                </div>
                <div className="permissions-tags">
                  {roleForm.permissions.map((perm, index) => (
                    <span key={index} className="permission-tag">
                      {perm}
                      <button
                        type="button"
                        onClick={() =>
                          setRoleForm({
                            ...roleForm,
                            permissions: roleForm.permissions.filter(
                              (_, i) => i !== index,
                            ),
                          })
                        }
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    resetRoleForm();
                    setShowRoleModal(false);
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    "Enregistrement..."
                  ) : (
                    <>
                      <Save size={18} />
                      {editingRole ? "Mettre à jour" : "Créer"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};