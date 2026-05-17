import type { User } from './api';
import { migrateLocalFavorites } from './favorites';

export function setCurrentUser(user: User, token: string) {
  localStorage.setItem('accessToken', token);
  localStorage.setItem('currentUserId', user.id);
  localStorage.setItem('currentUserNickname', user.nickname);
  void migrateLocalFavorites(user.id);
}

export function getCurrentUserId() {
  return localStorage.getItem('currentUserId');
}

export function getCurrentUserNickname() {
  return localStorage.getItem('currentUserNickname');
}

export function clearCurrentUser() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('currentUserId');
  localStorage.removeItem('currentUserNickname');
}

export function isLoggedIn() {
  return !!localStorage.getItem('accessToken');
}
