import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { login as loginApi, getCurrentUser } from '@/services/auth';
import type { User } from '@/types/user';
import type { Menu } from '@/types/menu';
import type { LoginParams } from '@/services/auth';

interface AuthState {
  token: string | null;
  user: (User & { isAdmin?: boolean }) | null;
  userMenus: Menu[];
  isTheAdmin: boolean;
  isAdmin: boolean;
  login: (params: LoginParams) => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  logout: () => void;
  setToken: (token: string) => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      userMenus: [],
      isTheAdmin: false,
      isAdmin: false,

      setToken: (token: string) => {
        set({ token });
      },

      login: async (params: LoginParams) => {
        const { result } = await loginApi(params);
        if (result.access_token) {
          set({ token: result.access_token });
          await get().fetchCurrentUser();
        }
      },

      fetchCurrentUser: async () => {
        try {
          const { result } = await getCurrentUser();
          if (result) {
            set({
              user: result.user,
              userMenus: result.menus || [],
              isAdmin: result.user?.isAdmin || false,
              isTheAdmin: result.user?.id === 0,
            });
          }
        } catch (error) {
          console.error("Failed to fetch current user:", error);
          get().logout();
        }
      },

      logout: () => {
        set({ token: null, user: null, userMenus: [], isAdmin: false, isTheAdmin: false });
      },
    }),
    {
      name: 'auth-storage',
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          state.fetchCurrentUser();
        }
      },
    },
  ),
);

export default useAuthStore;