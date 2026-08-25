import axiosClient from "./axiosClient";

import type {
  ProductFilters,
  ProductPage,
  ProductRequest,
  ProductResponse,
} from "../types/product";

const productService = {
  async getProducts(
    filters: ProductFilters = {}
  ): Promise<ProductPage> {
    const response = await axiosClient.get<ProductPage>(
      "/products",
      {
        params: {
          page: filters.page ?? 0,
          size: filters.size ?? 12,
          keyword: filters.keyword,
          brand: filters.brand,
          categoryId: filters.categoryId,
          status: filters.status,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          sort: filters.sort,
        },
      }
    );

    return response.data;
  },

  async getProduct(
    id: number
  ): Promise<ProductResponse> {
    const response =
      await axiosClient.get<ProductResponse>(
        `/products/${id}`
      );

    return response.data;
  },

  async createProduct(
    data: ProductRequest
  ): Promise<ProductResponse> {
    const response =
      await axiosClient.post<ProductResponse>(
        "/products",
        data
      );

    return response.data;
  },

  async updateProduct(
    id: number,
    data: ProductRequest
  ): Promise<ProductResponse> {
    const response =
      await axiosClient.put<ProductResponse>(
        `/products/${id}`,
        data
      );

    return response.data;
  },

  async deleteProduct(
    id: number
  ): Promise<void> {
    await axiosClient.delete(
      `/products/${id}`
    );
  },
};

export default productService;