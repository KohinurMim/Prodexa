import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';

const AuthContext = createContext(null);
const PROFILE_FIELDS = 'id, email, full_name, role, workspace_name, bio';

function isExpiredJwt(error) {
  return error?.code === 'PGRST301' || /jwt expired/i.test(error?.message || '');
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profileError, setProfileError] = useState('');
  const profileRequest = useRef(0);

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;

    const applySession = (nextSession) => {
      const requestId = ++profileRequest.current;
      setSession(nextSession);
      setProfileError('');

      if (!nextSession) {
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      Promise.resolve()
        .then(async () => {
          const result = await supabase
            .from('profiles')
            .select(PROFILE_FIELDS)
            .eq('id', nextSession.user.id)
            .maybeSingle();

          if (result.error && isExpiredJwt(result.error)) {
            const { data: refreshedData, error: refreshError } =
              await supabase.auth.refreshSession(nextSession);
            if (!active || requestId !== profileRequest.current) return;
            if (refreshError) {
              throw new Error(
                `Your session expired and could not be refreshed: ${refreshError.message}`
              );
            }
            if (!refreshedData.session) {
              throw new Error('Your session expired. Please sign in again.');
            }

            return;
          }

          if (!active || requestId !== profileRequest.current) return;
          setProfile(result.data ?? null);
          setProfileError(
            result.error?.message ||
              (result.data
                ? ''
                : 'Your profile is missing. Apply the Supabase database migration.')
          );
          setLoading(false);
        })
        .catch((error) => {
          if (!active || requestId !== profileRequest.current) return;
          setProfileError(error.message || 'Unable to load your workspace profile.');
          setLoading(false);
        });
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      applySession(nextSession);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setProfileError(error.message);
          setLoading(false);
          return;
        }
        applySession(data.session);
      })
      .catch((error) => {
        if (!active) return;
        setProfileError(error.message || 'Unable to restore your session.');
        setLoading(false);
      });

    return () => {
      active = false;
      profileRequest.current += 1;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }, []);

  const signUp = useCallback(async ({ email, password, fullName }) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) throw error;
    return data;
  }, []);

  const resendSignupConfirmation = useCallback(async (email) => {
    const client = requireSupabase();
    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
  }, []);

  const signInWithOAuth = useCallback(async (provider) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
    return data;
  }, []);

  const requestPasswordReset = useCallback(async (email) => {
    const client = requireSupabase();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.updateUser({ password });
    if (error) throw error;
    return data;
  }, []);

  const updateProfile = useCallback(
    async ({ full_name, workspace_name, bio }) => {
      const client = requireSupabase();
      if (!session?.user.id) throw new Error('You must be signed in to update your profile.');

      const updates = {};
      if (full_name !== undefined) updates.full_name = full_name;
      if (workspace_name !== undefined) updates.workspace_name = workspace_name;
      if (bio !== undefined) updates.bio = bio;

      const { data, error } = await client
        .from('profiles')
        .update(updates)
        .eq('id', session.user.id)
        .select(PROFILE_FIELDS)
        .single();
      if (error) throw error;
      setProfile(data);
      return data;
    },
    [session]
  );

  const signOut = useCallback(async () => {
    const client = requireSupabase();
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      session,
      user: session?.user ?? null,
      profile,
      loading,
      profileError,
      signIn,
      signUp,
      resendSignupConfirmation,
      signInWithOAuth,
      requestPasswordReset,
      updatePassword,
      updateProfile,
      signOut,
    }),
    [
      session,
      profile,
      loading,
      profileError,
      signIn,
      signUp,
      resendSignupConfirmation,
      signInWithOAuth,
      requestPasswordReset,
      updatePassword,
      updateProfile,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
