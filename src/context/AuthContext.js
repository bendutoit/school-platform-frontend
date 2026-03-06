import React, { createContext, useReducer, useEffect } from 'react';
import { authApi } from '../api/auth';
import TokenStorage from '../utils/tokenStorage';
import { isTokenExpired } from '../utils/tokenDecoder';

const initialState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'REFRESH_TOKEN_SUCCESS':
      return { ...state, accessToken: action.payload };
    case 'REFRESH_TOKEN_FAILURE':
      return {
        ...state,
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const initializeAuth = async () => {
      const refreshToken = TokenStorage.getRefreshToken();
      const savedUser = TokenStorage.getUserData();

      if (refreshToken && savedUser) {
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
          const accessToken = TokenStorage.getAccessToken();
          if (!accessToken || isTokenExpired(accessToken)) {
            const response = await authApi.refreshToken(refreshToken);
            TokenStorage.setAccessToken(response.accessToken);
            dispatch({
              type: 'LOGIN_SUCCESS',
              payload: { user: savedUser, accessToken: response.accessToken, refreshToken },
            });
          } else {
            dispatch({
              type: 'LOGIN_SUCCESS',
              payload: { user: savedUser, accessToken, refreshToken },
            });
          }
        } catch (error) {
          TokenStorage.clearAll();
          dispatch({ type: 'REFRESH_TOKEN_FAILURE' });
        } finally {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    initializeAuth();
  }, []);

  const login = async ({ username, password }) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await authApi.login({ username, password });
      const user = {
        id: response.id,
        username: response.username,
        email: response.email,
        roles: response.roles,
      };
      TokenStorage.setAccessToken(response.accessToken);
      TokenStorage.setRefreshToken(response.refreshToken);
      TokenStorage.setUserData(user);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user, accessToken: response.accessToken, refreshToken: response.refreshToken } });
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'LOGIN_FAILURE', payload: message });
      throw err;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    TokenStorage.clearAll();
    dispatch({ type: 'LOGOUT' });
  };

  const hasRole = (role) => state.user?.roles?.includes(role);
  const hasAnyRole = (roles) => roles.some((role) => hasRole(role));

  return (
    <AuthContext.Provider value={{ state, login, logout, hasRole, hasAnyRole }}>
      {children}
    </AuthContext.Provider>
  );
};