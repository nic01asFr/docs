import {
  UseMutationOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { APIError, errorCauses, fetchAPI } from '@/api';

export interface APIToken {
  key: string;
  created: string;
}

export const KEY_API_TOKENS = 'api-tokens';

export const getAPITokens = async (): Promise<APIToken[]> => {
  const response = await fetchAPI(`api-tokens/`);

  if (!response.ok) {
    throw new APIError('Failed to get API tokens', await errorCauses(response));
  }

  return response.json() as Promise<APIToken[]>;
};

export const useAPITokens = () => {
  return useQuery<APIToken[], APIError>({
    queryKey: [KEY_API_TOKENS],
    queryFn: getAPITokens,
  });
};

export const createAPIToken = async (): Promise<APIToken> => {
  const response = await fetchAPI(`api-tokens/`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new APIError(
      'Failed to create API token',
      await errorCauses(response),
    );
  }

  return response.json() as Promise<APIToken>;
};

export const useCreateAPIToken = (
  options?: UseMutationOptions<APIToken, APIError>,
) => {
  const queryClient = useQueryClient();
  return useMutation<APIToken, APIError>({
    mutationFn: createAPIToken,
    ...options,
    onSuccess: (data, ...args) => {
      void queryClient.invalidateQueries({ queryKey: [KEY_API_TOKENS] });
      if (options?.onSuccess) {
        options.onSuccess(data, ...args);
      }
    },
  });
};

export const revokeAPIToken = async (): Promise<void> => {
  const response = await fetchAPI(`api-tokens/revoke/`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new APIError(
      'Failed to revoke API token',
      await errorCauses(response),
    );
  }
};

export const useRevokeAPIToken = (
  options?: UseMutationOptions<void, APIError>,
) => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError>({
    mutationFn: revokeAPIToken,
    ...options,
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: [KEY_API_TOKENS] });
      if (options?.onSuccess) {
        options.onSuccess(...args);
      }
    },
  });
};
