import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import productService from "../api/productService";

import type {
  ProductRequest,
} from "../types/product";

export function useAdminProducts() {
  const queryClient = useQueryClient();

  // =====================================================
  // CREATE PRODUCT
  // =====================================================

  const createProductMutation = useMutation({
    mutationFn: (data: ProductRequest) =>
      productService.createProduct(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });

  // =====================================================
  // UPDATE PRODUCT
  // =====================================================

  const updateProductMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: ProductRequest;
    }) =>
      productService.updateProduct(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
      queryClient.invalidateQueries({
        queryKey: ["product", variables.id],
      });
    },
  });

  // =====================================================
  // DELETE PRODUCT
  // =====================================================

  const deleteProductMutation = useMutation({
    mutationFn: (id: number) =>
      productService.deleteProduct(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });

  return {
    // ---------------------------------------------------
    // Create
    // ---------------------------------------------------
    createProduct: createProductMutation.mutateAsync,
    isCreating: createProductMutation.isPending,

    // ---------------------------------------------------
    // Update
    // ---------------------------------------------------
    updateProduct: updateProductMutation.mutateAsync,
    isUpdating: updateProductMutation.isPending,

    // ---------------------------------------------------
    // Delete
    // ---------------------------------------------------
    deleteProduct: deleteProductMutation.mutateAsync,
    isDeleting: deleteProductMutation.isPending,
  };
}
