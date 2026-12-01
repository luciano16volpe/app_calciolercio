import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../app/auth';
import { supabase } from './supabase';

export type Feature = 'compare' | 'couples' | 'records' | 'statistics' | 'history' | 'albo' | 'wrap';
export type FeatureMode = 'standard' | 'premium' | 'beta';
export const FEATURE_LABELS: Record<Feature, string> = {
  compare: 'Confronto', couples: 'Coppie', records: 'Record', statistics: 'Statistiche dettagliate', history: 'Stagioni precedenti', albo: "Albo d'oro", wrap: 'Wrap',
};
/** Accesso a una funzione: `allowed` finché non è confermato resta falso; `premium` attiva il contorno dorato. */
export function useFeatureAccess(feature: Feature) {
  const { user } = useAuth();
  const entry = useFeatures(user?.id ?? null).data?.find((f) => f.feature === feature);
  return { allowed: entry?.allowed === true, premium: entry?.mode === 'premium' };
}
export function useFeatures(userId: string | null) {
  return useQuery({ queryKey: ['feature-modes', userId], enabled: !!userId, staleTime: 2 * 60_000, refetchInterval: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_feature_modes');
      if (error) throw error;
      return data ?? [];
    },
  });
}
export async function setFeatureMode(feature: Feature, mode: FeatureMode) {
  const { error } = await supabase.rpc('admin_set_feature_mode', { p_feature: feature, p_mode: mode });
  if (error) throw error;
}
