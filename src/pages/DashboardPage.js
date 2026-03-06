import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  FiHome,
  FiUsers,
  FiSettings,
  FiBarChart2,
  FiMail,
  FiCalendar,
  FiLogOut,
  FiBell,
  FiSearch,
  FiMenu,
  FiX,
  FiUser,
  FiActivity,
  FiDollarSign,
  FiShoppingBag
} from 'react-icons/fi';
import './DashboardPage.css';

export const DashboardPage = () => {
  const { state, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Données statistiques (simulées)
  const stats = [
    { title: 'Revenus totaux', value: '$45,231', change: '+12.5%', icon: FiDollarSign, color: '#10b981' },
    { title: 'Utilisateurs', value: '2,345', change: '+23.1%', icon: FiUsers, color: '#3b82f6' },
    { title: 'Commandes', value: '1,234', change: '+18.7%', icon: FiShoppingBag, color: '#f59e0b' },
    { title: 'Activité', value: '89%', change: '+4.3%', icon: FiActivity, color: '#8b5cf6' },
  ];

  // Données des activités récentes
  const recentActivities = [
    { id: 1, user: 'Jean Dupont', action: 'a effectué un achat', time: 'Il y a 5 minutes', amount: '$129.99' },
    { id: 2, user: 'Marie Martin', action: 's\'est inscrite', time: 'Il y a 15 minutes', amount: null },
    { id: 3, user: 'Pierre Durand', action: 'a mis à jour son profil', time: 'Il y a 1 heure', amount: null },
    { id: 4, user: 'Sophie Bernard', action: 'a commandé', time: 'Il y a 2 heures', amount: '$79.50' },
    { id: 5, user: 'Lucas Petit', action: 'a laissé un avis', time: 'Il y a 3 heures', amount: null },
  ];

  // Menu de navigation
  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: FiHome },
    { id: 'users', label: 'Utilisateurs', icon: FiUsers },
    { id: 'analytics', label: 'Analytiques', icon: FiBarChart2 },
    { id: 'messages', label: 'Messages', icon: FiMail, badge: 3 },
    { id: 'calendar', label: 'Calendrier', icon: FiCalendar },
    { id: 'settings', label: 'Paramètres', icon: FiSettings },
  ];

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      await logout();
    }
  };

  // Rendu du contenu principal selon l'onglet actif
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            {/* Cartes de statistiques */}
            <div className="stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className="stat-card">
                  <div className="stat-header">
                    <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                      <stat.icon size={24} />
                    </div>
                    <span className="stat-change" style={{ color: stat.change.startsWith('+') ? '#10b981' : '#ef4444' }}>
                      {stat.change}
                    </span>
                  </div>
                  <div className="stat-content">
                    <h3 className="stat-title">{stat.title}</h3>
                    <p className="stat-value">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Graphiques et activités */}
            <div className="dashboard-grid">
              {/* Graphique d'activité (simulé) */}
              <div className="dashboard-card chart-card">
                <div className="card-header">
                  <h3>Aperçu des activités</h3>
                  <select className="card-select">
                    <option>Cette semaine</option>
                    <option>Ce mois</option>
                    <option>Cette année</option>
                  </select>
                </div>
                <div className="chart-container">
                  <div className="chart-bars">
                    {[65, 45, 75, 55, 85, 70, 60].map((height, index) => (
                      <div key={index} className="chart-bar-wrapper">
                        <div 
                          className="chart-bar" 
                          style={{ 
                            height: `${height}%`,
                            backgroundColor: `hsl(${index * 30}, 70%, 60%)`
                          }}
                        />
                        <span className="chart-label">
                          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][index]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activités récentes */}
              <div className="dashboard-card activities-card">
                <div className="card-header">
                  <h3>Activités récentes</h3>
                  <button className="view-all-btn">Voir tout</button>
                </div>
                <div className="activities-list">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-avatar">
                        {activity.user.charAt(0)}
                      </div>
                      <div className="activity-details">
                        <p className="activity-text">
                          <strong>{activity.user}</strong> {activity.action}
                        </p>
                        <p className="activity-time">{activity.time}</p>
                      </div>
                      {activity.amount && (
                        <span className="activity-amount">{activity.amount}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        );
      case 'users':
        return <div className="coming-soon">Page Utilisateurs en cours de développement</div>;
      case 'analytics':
        return <div className="coming-soon">Page Analytiques en cours de développement</div>;
      case 'messages':
        return <div className="coming-soon">Page Messages en cours de développement</div>;
      case 'calendar':
        return <div className="coming-soon">Page Calendrier en cours de développement</div>;
      case 'settings':
        return <div className="coming-soon">Page Paramètres en cours de développement</div>;
      default:
        return null;
    }
  };

  return (
    <div className={`dashboard ${!isSidebarOpen ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${!isSidebarOpen ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            {isSidebarOpen && <span className="logo-text">Dashboard Pro</span>}
          </div>
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {isSidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon size={20} />
              {isSidebarOpen && (
                <>
                  <span className="nav-label">{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {state.user?.username?.charAt(0).toUpperCase()}
            </div>
            {isSidebarOpen && (
              <div className="user-details">
                <p className="user-name">{state.user?.username}</p>
                <p className="user-role">{state.user?.roles?.[0] || 'Utilisateur'}</p>
              </div>
            )}
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Déconnexion">
            <FiLogOut size={20} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Header */}
        <header className="main-header">
          <div className="header-search">
            <FiSearch size={20} className="search-icon" />
            <input type="text" placeholder="Rechercher..." />
          </div>
          <div className="header-actions">
            <button className="notification-btn">
              <FiBell size={20} />
              <span className="notification-badge">3</span>
            </button>
            <div className="profile-menu">
              <div className="profile-trigger">
                <div className="profile-avatar">
                  {state.user?.username?.charAt(0).toUpperCase()}
                </div>
                <span className="profile-name">{state.user?.username}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="content-wrapper">
          <div className="content-header">
            <h1 className="page-title">
              {menuItems.find(item => item.id === activeTab)?.label || 'Tableau de bord'}
            </h1>
            <button className="action-btn">
              <FiBarChart2 size={16} />
              Exporter les données
            </button>
          </div>

          {renderContent()}
        </div>
      </main>
    </div>
  );
};