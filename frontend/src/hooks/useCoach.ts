import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CoachClient, AdherenceData } from '@/types/api';
import { getClients, assignClient, getClientAdherence } from '@/api/coach';

export function useClients() {
  return useQuery<CoachClient[]>({
    queryKey: ['coach', 'clients'],
    queryFn: getClients,
  });
}

export function useAssignClient() {
  const queryClient = useQueryClient();

  return useMutation<CoachClient, Error, string>({
    mutationFn: (email) => assignClient(email),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coach', 'clients'] });
    },
  });
}

export function useClientAdherence(clientId: string) {
  return useQuery<AdherenceData>({
    queryKey: ['coach', 'adherence', clientId],
    queryFn: () => getClientAdherence(clientId),
    enabled: !!clientId,
  });
}
