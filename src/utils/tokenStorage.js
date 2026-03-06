// Gestion du stockage des tokens et des infos utilisateur
const TOKEN_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data'
};

class TokenStorage {
  static memoryToken = null;

  static setAccessToken(token) {
    TokenStorage.memoryToken = token || null;
  }

  static getAccessToken() {
    return TokenStorage.memoryToken;
  }

  static setRefreshToken(token) {
    if (token) {
      const encryptedToken = btoa(token); // simple encodage, remplacer par crypto en prod
      localStorage.setItem(TOKEN_KEYS.REFRESH_TOKEN, encryptedToken);
    } else {
      localStorage.removeItem(TOKEN_KEYS.REFRESH_TOKEN);
    }
  }

  static getRefreshToken() {
    const encryptedToken = localStorage.getItem(TOKEN_KEYS.REFRESH_TOKEN);
    if (encryptedToken) {
      try {
        return atob(encryptedToken);
      } catch {
        return null;
      }
    }
    return null;
  }

  static setUserData(user) {
    if (user) {
      localStorage.setItem(TOKEN_KEYS.USER_DATA, JSON.stringify(user));
    } else {
      localStorage.removeItem(TOKEN_KEYS.USER_DATA);
    }
  }

  static getUserData() {
    const userData = localStorage.getItem(TOKEN_KEYS.USER_DATA);
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch {
        return null;
      }
    }
    return null;
  }

  static clearAll() {
    TokenStorage.memoryToken = null;
    localStorage.removeItem(TOKEN_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(TOKEN_KEYS.USER_DATA);
  }
}

export default TokenStorage;