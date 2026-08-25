import axiosClient from "./axiosClient";

import type {
  Category,
  CategoryRequest,
} from "../types/category";


const categoryService = {

  // =====================================================
  // GET ALL CATEGORIES
  // GET /api/categories
  // =====================================================

  async getCategories(): Promise<Category[]> {

    const response =
      await axiosClient.get<Category[]>(
        "/categories"
      );

    return response.data;
  },


  // =====================================================
  // GET CATEGORY BY ID
  // GET /api/categories/{id}
  // =====================================================

  async getCategory(
    categoryId: number
  ): Promise<Category> {

    const response =
      await axiosClient.get<Category>(
        `/categories/${categoryId}`
      );

    return response.data;
  },


  // =====================================================
  // CREATE CATEGORY
  // POST /api/categories
  // =====================================================

  async createCategory(
    data: CategoryRequest
  ): Promise<Category> {

    const response =
      await axiosClient.post<Category>(
        "/categories",
        data
      );

    return response.data;
  },


  // =====================================================
  // UPDATE CATEGORY
  // PUT /api/categories/{id}
  // =====================================================

  async updateCategory(
    categoryId: number,
    data: CategoryRequest
  ): Promise<Category> {

    const response =
      await axiosClient.put<Category>(
        `/categories/${categoryId}`,
        data
      );

    return response.data;
  },


  // =====================================================
  // DELETE CATEGORY
  // DELETE /api/categories/{id}
  // =====================================================

  async deleteCategory(
    categoryId: number
  ): Promise<void> {

    await axiosClient.delete(
      `/categories/${categoryId}`
    );
  },

};


export default categoryService;