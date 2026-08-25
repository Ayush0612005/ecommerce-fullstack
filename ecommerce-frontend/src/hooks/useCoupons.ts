import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import couponService from "../api/couponService";
import type {
  CouponRequest,
  CouponValidationRequest,
} from "../types/coupon";

// =====================================================
// GET SINGLE COUPON HOOK
// =====================================================

export function useCoupon(
  couponId: number | string | undefined
) {
  const numericId = Number(couponId);

  return useQuery({
    queryKey: ["coupon", numericId],
    queryFn: () => couponService.getCoupon(numericId),
    enabled: Number.isFinite(numericId) && numericId > 0,
  });
}

// =====================================================
// COUPON VALIDATION HOOK (CUSTOMER)
// =====================================================

export function useCouponValidation() {
  return useMutation({
    mutationFn: (data: CouponValidationRequest) =>
      couponService.validateCoupon(data),
  });
}

// =====================================================
// ADMIN COUPONS CRUD HOOK
// =====================================================

export function useCoupons() {
  const queryClient = useQueryClient();

  // ===================================================
  // GET ALL COUPONS QUERY
  // ===================================================

  const couponsQuery = useQuery({
    queryKey: ["coupons"],
    queryFn: couponService.getAllCoupons,
  });

  // ===================================================
  // CREATE COUPON MUTATION
  // ===================================================

  const createCouponMutation = useMutation({
    mutationFn: (data: CouponRequest) =>
      couponService.createCoupon(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["coupons"],
      });
    },
  });

  // ===================================================
  // UPDATE COUPON MUTATION
  // ===================================================

  const updateCouponMutation = useMutation({
    mutationFn: ({
      couponId,
      data,
    }: {
      couponId: number;
      data: CouponRequest;
    }) =>
      couponService.updateCoupon(couponId, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["coupons"],
      });
      queryClient.invalidateQueries({
        queryKey: ["coupon", variables.couponId],
      });
    },
  });

  // ===================================================
  // DELETE COUPON MUTATION
  // ===================================================

  const deleteCouponMutation = useMutation({
    mutationFn: (couponId: number) =>
      couponService.deleteCoupon(couponId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["coupons"],
      });
    },
  });

  return {
    // -------------------------------------------------
    // Data & Query States
    // -------------------------------------------------
    coupons: couponsQuery.data ?? [],
    isLoading: couponsQuery.isLoading,
    isFetching: couponsQuery.isFetching,
    isError: couponsQuery.isError,
    refetch: couponsQuery.refetch,

    // -------------------------------------------------
    // Create
    // -------------------------------------------------
    createCoupon: createCouponMutation.mutateAsync,
    isCreating: createCouponMutation.isPending,

    // -------------------------------------------------
    // Update
    // -------------------------------------------------
    updateCoupon: updateCouponMutation.mutateAsync,
    isUpdating: updateCouponMutation.isPending,

    // -------------------------------------------------
    // Delete
    // -------------------------------------------------
    deleteCoupon: deleteCouponMutation.mutateAsync,
    isDeleting: deleteCouponMutation.isPending,
  };
}
