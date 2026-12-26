import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const ROLE_LABELS = {
  player: 'Player',
  venue_manager: 'Venue manager',
  seller: 'Seller',
  admin: 'Administrator',
};
