import type { User } from './api';

export function getCurrentUserId() {
  return localStorage.getItem('currentUserId');
}

export function setCurrentUser(user: User) {
  localStorage.setItem('currentUserId', user.id);
  localStorage.setItem('currentUserNickname', user.nickname);
}

export function getCurrentUserNickname() {
  return localStorage.getItem('currentUserNickname');
}

