import { useQuery } from "@tanstack/react-query";

import productService from "../api/productService";

import type { ProductFilters } from "../types/product";

export function useProducts(
  filters: ProductFilters = {}
) {
  return useQuery({
    queryKey: ["products", filters],

    queryFn: () =>
      productService.getProducts(filters),

    placeholderData: (previousData) =>
      previousData,
  });
}