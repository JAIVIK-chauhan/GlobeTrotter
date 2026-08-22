import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext();
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/auth/me').then(({data})=>setUser(data.user)).catch(()=>{}).finally(()=>setLoading(false)); }, []);
  const authenticate = ({user}) => setUser(user);
  const logout = async () => { await api.post('/auth/logout').catch(()=>{}); setUser(null); };
  return <AuthContext.Provider value={{user,loading,authenticate,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
