import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { updateApplicationStatus } from '../../api/applications.js';
import { friendlyErrorMessage } from '../../lib/errors.js';
import { applicationKeys, dashboardKeys } from '../../lib/queryKeys.js';
import { STATUS_LABELS } from '../../lib/status.js';

export function useStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => updateApplicationStatus(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: applicationKeys.lists() });
      await queryClient.cancelQueries({ queryKey: applicationKeys.detail(id) });

      const previousLists = queryClient.getQueriesData({ queryKey: applicationKeys.lists() });
      const previousDetail = queryClient.getQueryData(applicationKeys.detail(id));

      queryClient.setQueriesData({ queryKey: applicationKeys.lists() }, (data) => {
        if (!data?.applications) {
          return data;
        }

        return {
          ...data,
          applications: data.applications.map((application) =>
            application._id === id ? { ...application, status } : application,
          ),
        };
      });

      if (previousDetail) {
        queryClient.setQueryData(applicationKeys.detail(id), {
          ...previousDetail,
          status,
          statusHistory: [
            ...(previousDetail.statusHistory ?? []),
            { status, changedAt: new Date().toISOString() },
          ],
        });
      }

      return { previousLists, previousDetail };
    },
    onSuccess: (_data, { status }) => {
      toast.success(`Status changed to ${STATUS_LABELS[status] ?? status}`);
    },
    onError: (error, { id }, context) => {
      context?.previousLists?.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });

      if (context?.previousDetail) {
        queryClient.setQueryData(applicationKeys.detail(id), context.previousDetail);
      }

      toast.error(friendlyErrorMessage(error, "Couldn't update the status. Try again."));
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}
