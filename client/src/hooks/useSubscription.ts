import { useQuery } from '@tanstack/react-query';

export function useSubscription() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['/api/user'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    data: user,
    isLoading,
    isPremium: user?.isPremium || false,
    subscription: user?.subscription || null
  };
}
