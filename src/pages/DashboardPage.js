import React, { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import "./DashboardPage.css";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  Settings,
  LogOut,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  BarChart3,
  Menu,
  X,
  Home,
  UserCircle,
  HelpCircle,
  FileText,
  MessageSquare,
  Shield as ShieldIcon, // Import pour l'icône admin
} from "lucide-react";

export const DashboardPage = () => {
  const { state, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [notifications, setNotifications] = useState(3);
  
  // Vérifier si l'utilisateur est admin (adaptez selon votre logique)
  const isAdmin = state.user?.roles?.some(role => 
    role === "ROLE_ADMIN" || 
    role === "ADMIN" || 
    role === "ROLE_SUPER_ADMIN" || 
    role === "SUPER_ADMIN"
  );

  // Données simulées pour les statistiques
  const stats = {
    totalStudents: 1234,
    activeCourses: 45,
    pendingTasks: 23,
    completionRate: 78
  };

  // Gérer la déconnexion
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    }
  };

  // Navigation vers la page admin
  const goToAdmin = () => {
    navigate("/admin");
  };

  // Navigation vers les différentes sections
  const navigateTo = (tab) => {
    setActiveTab(tab);
    if (tab === "dashboard") {
      navigate("/dashboard");
    } else if (tab === "admin") {
      navigate("/admin");
    } else {
      // Pour les autres onglets, vous pouvez définir d'autres routes
      console.log(`Navigation vers ${tab}`);
    }
    if (mobileMenuOpen) setMobileMenuOpen(false);
  };

  // Obtenir l'initiale pour l'avatar
  const getUserInitials = () => {
    if (state.user?.firstName && state.user?.lastName) {
      return `${state.user.firstName[0]}${state.user.lastName[0]}`.toUpperCase();
    }
    return state.user?.username?.[0]?.toUpperCase() || "U";
  };

  return (
    <div className={`dashboard ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {/* Overlay pour mobile */}
      {mobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">📚</span>
            {!sidebarCollapsed && <span className="logo-text">EduSchool</span>}
          </div>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => navigateTo("dashboard")}
          >
            <LayoutDashboard size={20} />
            {!sidebarCollapsed && <span className="nav-label">Tableau de bord</span>}
          </button>

          <button
            className={`nav-item ${activeTab === "courses" ? "active" : ""}`}
            onClick={() => navigateTo("courses")}
          >
            <BookOpen size={20} />
            {!sidebarCollapsed && <span className="nav-label">Cours</span>}
          </button>

          <button
            className={`nav-item ${activeTab === "students" ? "active" : ""}`}
            onClick={() => navigateTo("students")}
          >
            <Users size={20} />
            {!sidebarCollapsed && <span className="nav-label">Étudiants</span>}
          </button>

          <button
            className={`nav-item ${activeTab === "calendar" ? "active" : ""}`}
            onClick={() => navigateTo("calendar")}
          >
            <Calendar size={20} />
            {!sidebarCollapsed && <span className="nav-label">Calendrier</span>}
          </button>

          <button
            className={`nav-item ${activeTab === "messages" ? "active" : ""}`}
            onClick={() => navigateTo("messages")}
          >
            <MessageSquare size={20} />
            {!sidebarCollapsed && <span className="nav-label">Messages</span>}
            {!sidebarCollapsed && <span className="nav-badge">3</span>}
          </button>

          {/* BOUTON ADMIN - N'apparaît que pour les admins */}
          {isAdmin && (
            <button
              className={`nav-item admin-item ${activeTab === "admin" ? "active" : ""}`}
              onClick={goToAdmin}
            >
              <ShieldIcon size={20} />
              {!sidebarCollapsed && <span className="nav-label">Administration</span>}
              {!sidebarCollapsed && <span className="nav-badge admin">Admin</span>}
            </button>
          )}

          <button
            className={`nav-item ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => navigateTo("settings")}
          >
            <Settings size={20} />
            {!sidebarCollapsed && <span className="nav-label">Paramètres</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {getUserInitials()}
            </div>
            {!sidebarCollapsed && (
              <div className="user-details">
                <div className="user-name">
                  {state.user?.firstName || state.user?.username}
                </div>
                <div className="user-role">
                  {state.user?.roles?.map(r => r.replace("ROLE_", "")).join(", ")}
                </div>
              </div>
            )}
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Déconnexion">
            <LogOut size={20} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="main-header">
          <button 
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>

          <div className="header-search">
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Rechercher..." />
          </div>

          <div className="header-actions">
            <button className="notification-btn">
              <Bell size={20} />
              {notifications > 0 && (
                <span className="notification-badge">{notifications}</span>
              )}
            </button>

            {/* Profil utilisateur avec badge admin si applicable */}
            <div className="profile-menu">
              <div className="profile-trigger">
                <div className="profile-avatar">
                  {getUserInitials()}
                </div>
                <span className="profile-name">
                  {state.user?.firstName || state.user?.username}
                </span>
                {isAdmin && (
                  <span className="admin-badge" title="Administrateur">
                    <ShieldIcon size={16} />
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="content-wrapper">
          {/* Votre contenu du tableau de bord ici */}
          <div className="content-header">
            <h1 className="page-title">
              {activeTab === "dashboard" && "Tableau de bord"}
              {activeTab === "admin" && "Administration"}
            </h1>
            
            {/* BOUTON ADMIN DANS L'EN-TÊTE - Option alternative */}
            {isAdmin && activeTab !== "admin" && (
              <button className="admin-quick-btn" onClick={goToAdmin}>
                <ShieldIcon size={18} />
                Accéder à l'administration
              </button>
            )}
          </div>

          {/* Statistiques */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-header">
                <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                  <Users size={24} color="#3b82f6" />
                </div>
                <span className="stat-change">+12%</span>
              </div>
              <div className="stat-title">Étudiants</div>
              <div className="stat-value">{stats.totalStudents}</div>
            </div>

            <div className="stat-card">
              <div className="stat-header">
                <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                  <BookOpen size={24} color="#10b981" />
                </div>
                <span className="stat-change">+5%</span>
              </div>
              <div className="stat-title">Cours actifs</div>
              <div className="stat-value">{stats.activeCourses}</div>
            </div>

            <div className="stat-card">
              <div className="stat-header">
                <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                  <Calendar size={24} color="#f59e0b" />
                </div>
                <span className="stat-change">-3%</span>
              </div>
              <div className="stat-title">Tâches en attente</div>
              <div className="stat-value">{stats.pendingTasks}</div>
            </div>

            <div className="stat-card">
              <div className="stat-header">
                <div className="stat-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}>
                  <BarChart3 size={24} color="#8b5cf6" />
                </div>
                <span className="stat-change">+8%</span>
              </div>
              <div className="stat-title">Taux de complétion</div>
              <div className="stat-value">{stats.completionRate}%</div>
            </div>
          </div>

          {/* Grille du dashboard */}
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <div className="card-header">
                <h3>Activités récentes</h3>
                <button className="view-all-btn">Voir tout</button>
              </div>
              <div className="activities-list">
                <div className="activity-item">
                  <div className="activity-avatar">JD</div>
                  <div className="activity-details">
                    <div className="activity-text">
                      <strong>Jean Dupont</strong> a terminé le cours "Mathématiques"
                    </div>
                    <div className="activity-time">Il y a 5 minutes</div>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-avatar">MM</div>
                  <div className="activity-details">
                    <div className="activity-text">
                      <strong>Marie Martin</strong> a rejoint la classe
                    </div>
                    <div className="activity-time">Il y a 2 heures</div>
                  </div>
                </div>
                <div className="activity-item">
                  <div className="activity-avatar">PL</div>
                  <div className="activity-details">
                    <div className="activity-text">
                      <strong>Pierre Lambert</strong> a soumis un devoir
                    </div>
                    <div className="activity-time">Il y a 3 heures</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="dashboard-card">
              <div className="card-header">
                <h3>Prochains événements</h3>
                <select className="card-select">
                  <option>Cette semaine</option>
                  <option>Ce mois</option>
                </select>
              </div>
              <div className="activities-list">
                <div className="activity-item">
                  <Calendar size={16} color="#3b82f6" />
                  <div className="activity-details">
                    <div className="activity-text">Cours de mathématiques</div>
                    <div className="activity-time">Demain, 10:00</div>
                  </div>
                </div>
                <div className="activity-item">
                  <Calendar size={16} color="#10b981" />
                  <div className="activity-details">
                    <div className="activity-text">Réunion des professeurs</div>
                    <div className="activity-time">Vendredi, 14:00</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};