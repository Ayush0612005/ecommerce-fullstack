import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import orderService from "../api/orderService";
import type { AdminOrderFilters, OrderStatus } from "../types/order";

// =====================================================
// GET ADMIN ORDERS LIST
// =====================================================

export function useAdminOrdersList(
  filters: AdminOrderFilters = {}
) {
  return useQuery({
    queryKey: ["admin", "orders", filters],

    queryFn: () => orderService.getAllOrders(filters),

    placeholderData: (previousData) => previousData,
  });
}

// =====================================================
// GET ADMIN ORDER DETAIL
// =====================================================

export function useAdminOrderDetail(
  orderId: number | string | undefined
) {
  const numericId = Number(orderId);

  return useQuery({
    queryKey: ["admin", "order", numericId],

    queryFn: () => orderService.getAdminOrderById(numericId),

    enabled: Number.isFinite(numericId) && numericId > 0,
  });
}

// =====================================================
// ADMIN ORDER MUTATIONS
// =====================================================

export function useAdminOrders() {
  const queryClient = useQueryClient();

  // =====================================================
  // UPDATE ORDER STATUS (ADMIN)
  // =====================================================

  const updateStatusMutation = useMutation({
    mutationFn: ({
      orderId,
      status,
    }: {
      orderId: number;
      status: OrderStatus;
    }) => orderService.updateOrderStatus(orderId, status),

    onSuccess: (_, variables) => {
      // Invalidate list of orders (both customer and admin)
      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });
      queryClient.invalidateQueries({
        queryKey: ["admin", "orders"],
      });

      // Invalidate specific order detail queries
      queryClient.invalidateQueries({
        queryKey: ["order", variables.orderId],
      });
      queryClient.invalidateQueries({
        queryKey: ["order", String(variables.orderId)],
      });
      queryClient.invalidateQueries({
        queryKey: ["admin", "order", variables.orderId],
      });
      queryClient.invalidateQueries({
        queryKey: ["admin", "order", String(variables.orderId)],
      });
    },
  });

  return {
    updateOrderStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
  };
}

