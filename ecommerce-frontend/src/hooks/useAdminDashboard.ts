import { useQuery } from "@tanstack/react-query";

import categoryService from "../api/categoryService";
import orderService from "../api/orderService";
import productService from "../api/productService";

import type { Category } from "../types/category";
import type { Order } from "../types/order";
import type { ProductResponse } from "../types/product";

// =====================================================
// DASHBOARD TYPES
// =====================================================

export interface DashboardProductStats {
  total: number;
  active: number;
  outOfStock: number;
  discontinued: number;
  recentProducts: ProductResponse[];
}

export interface DashboardCategoryStats {
  total: number;
  categories: Category[];
}

export interface DashboardOrderStats {
  totalMyOrders: number;
  myOrders: Order[];
}

export interface AdminDashboardData {
  products: DashboardProductStats;
  categories: DashboardCategoryStats;
  orders: DashboardOrderStats;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  refetchAll: () => Promise<void>;
}

// =====================================================
// DASHBOARD DATA HOOK
// =====================================================

export function useAdminDashboard(): AdminDashboardData {
  // ---------------------------------------------------
  // 1. PRODUCTS QUERIES
  // ---------------------------------------------------

  const totalProductsQuery = useQuery({
    queryKey: ["admin", "dashboard", "products", "total"],
    queryFn: () => productService.getProducts({ page: 0, size: 1 }),
  });

  const activeProductsQuery = useQuery({
    queryKey: ["admin", "dashboard", "products", "active"],
    queryFn: () =>
      productService.getProducts({ status: "ACTIVE", page: 0, size: 1 }),
  });

  const outOfStockProductsQuery = useQuery({
    queryKey: ["admin", "dashboard", "products", "outOfStock"],
    queryFn: () =>
      productService.getProducts({
        status: "OUT_OF_STOCK",
        page: 0,
        size: 1,
      }),
  });

  const discontinuedProductsQuery = useQuery({
    queryKey: ["admin", "dashboard", "products", "discontinued"],
    queryFn: () =>
      productService.getProducts({
        status: "DISCONTINUED",
        page: 0,
        size: 1,
      }),
  });

  const recentProductsQuery = useQuery({
    queryKey: ["admin", "dashboard", "products", "recent"],
    queryFn: () =>
      productService.getProducts({
        page: 0,
        size: 5,
        sort: "id,desc",
      }),
  });

  // ---------------------------------------------------
  // 2. CATEGORIES QUERY
  // ---------------------------------------------------

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories,
  });

  // ---------------------------------------------------
  // 3. ORDERS QUERY (Authenticated user's orders)
  // ---------------------------------------------------

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: orderService.getMyOrders,
  });

  // ---------------------------------------------------
  // AGGREGATE STATES
  // ---------------------------------------------------

  const isLoading =
    totalProductsQuery.isLoading ||
    activeProductsQuery.isLoading ||
    outOfStockProductsQuery.isLoading ||
    discontinuedProductsQuery.isLoading ||
    recentProductsQuery.isLoading ||
    categoriesQuery.isLoading ||
    ordersQuery.isLoading;

  const isFetching =
    totalProductsQuery.isFetching ||
    activeProductsQuery.isFetching ||
    outOfStockProductsQuery.isFetching ||
    discontinuedProductsQuery.isFetching ||
    recentProductsQuery.isFetching ||
    categoriesQuery.isFetching ||
    ordersQuery.isFetching;

  const isError =
    totalProductsQuery.isError ||
    activeProductsQuery.isError ||
    outOfStockProductsQuery.isError ||
    discontinuedProductsQuery.isError ||
    recentProductsQuery.isError ||
    categoriesQuery.isError ||
    ordersQuery.isError;

  const refetchAll = async () => {
    await Promise.all([
      totalProductsQuery.refetch(),
      activeProductsQuery.refetch(),
      outOfStockProductsQuery.refetch(),
      discontinuedProductsQuery.refetch(),
      recentProductsQuery.refetch(),
      categoriesQuery.refetch(),
      ordersQuery.refetch(),
    ]);
  };

  return {
    products: {
      total: totalProductsQuery.data?.totalElements ?? 0,
      active: activeProductsQuery.data?.totalElements ?? 0,
      outOfStock: outOfStockProductsQuery.data?.totalElements ?? 0,
      discontinued: discontinuedProductsQuery.data?.totalElements ?? 0,
      recentProducts: recentProductsQuery.data?.content ?? [],
    },
    categories: {
      total: categoriesQuery.data?.length ?? 0,
      categories: categoriesQuery.data ?? [],
    },
    orders: {
      totalMyOrders: ordersQuery.data?.length ?? 0,
      myOrders: ordersQuery.data ?? [],
    },
    isLoading,
    isFetching,
    isError,
    refetchAll,
  };
}
