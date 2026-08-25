import {
    useMutation,
    useQuery,
    useQueryClient,
  } from "@tanstack/react-query";
  
  import orderService from "../api/orderService";
  
  import type {
  CheckoutRequest,
} from "../types/order";
  
  export function useOrders() {
  
    const queryClient = useQueryClient();
  
    // =====================================================
    // GET MY ORDERS
    // =====================================================
  
    const ordersQuery = useQuery({
      queryKey: ["orders"],
      queryFn: orderService.getMyOrders,
    });
  
    // =====================================================
    // CHECKOUT
    // =====================================================
  
    const checkoutMutation = useMutation({
  
      mutationFn: (
        data: CheckoutRequest
      ) =>
        orderService.checkout(data),
  
      onSuccess: () => {
  
        // Refresh orders
        queryClient.invalidateQueries({
          queryKey: ["orders"],
        });
  
        // Cart is emptied by backend after
        // successful checkout
        queryClient.invalidateQueries({
          queryKey: ["cart"],
        });
  
      },
  
    });
  
    // =====================================================
    // CANCEL ORDER
    // =====================================================
  
    const cancelOrderMutation = useMutation({
  
      mutationFn: (
        orderId: number
      ) =>
        orderService.cancelOrder(orderId),
  
      onSuccess: () => {
  
        queryClient.invalidateQueries({
          queryKey: ["orders"],
        });
  
      },
  
    });
  
    // =====================================================
    // RETURN
    // =====================================================
  
    return {
  
      // Orders
      orders: ordersQuery.data ?? [],
  
      isLoading:
        ordersQuery.isLoading,
  
      isError:
        ordersQuery.isError,
  
      // Checkout
      checkout:
        checkoutMutation.mutateAsync,
  
      isCheckingOut:
        checkoutMutation.isPending,
  
      // Cancel
      cancelOrder:
        cancelOrderMutation.mutateAsync,
  
      isCancelling:
        cancelOrderMutation.isPending,
  
    };
  }