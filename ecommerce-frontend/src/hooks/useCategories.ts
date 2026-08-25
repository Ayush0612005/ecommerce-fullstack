import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import categoryService from "../api/categoryService";

import type {
  CategoryRequest,
} from "../types/category";


export function useCategories() {

  const queryClient =
    useQueryClient();


  // =====================================================
  // GET CATEGORIES
  // =====================================================

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories,
  });


  // =====================================================
  // CREATE CATEGORY
  // =====================================================

  const createCategoryMutation =
    useMutation({

      mutationFn: (
        data: CategoryRequest
      ) =>
        categoryService.createCategory(
          data
        ),

      onSuccess: () => {

        queryClient.invalidateQueries({
          queryKey: ["categories"],
        });

      },

    });


  // =====================================================
  // UPDATE CATEGORY
  // =====================================================

  const updateCategoryMutation =
    useMutation({

      mutationFn: ({
        categoryId,
        data,
      }: {
        categoryId: number;
        data: CategoryRequest;
      }) =>
        categoryService.updateCategory(
          categoryId,
          data
        ),

      onSuccess: () => {

        queryClient.invalidateQueries({
          queryKey: ["categories"],
        });

      },

    });


  // =====================================================
  // DELETE CATEGORY
  // =====================================================

  const deleteCategoryMutation =
    useMutation({

      mutationFn: (
        categoryId: number
      ) =>
        categoryService.deleteCategory(
          categoryId
        ),

      onSuccess: () => {

        queryClient.invalidateQueries({
          queryKey: ["categories"],
        });

      },

    });


  return {

    // ---------------------------------------------------
    // Data
    // ---------------------------------------------------

    categories:
      categoriesQuery.data ?? [],

    isLoading:
      categoriesQuery.isLoading,

    isError:
      categoriesQuery.isError,


    // ---------------------------------------------------
    // Create
    // ---------------------------------------------------

    createCategory:
      createCategoryMutation.mutateAsync,

    isCreating:
      createCategoryMutation.isPending,


    // ---------------------------------------------------
    // Update
    // ---------------------------------------------------

    updateCategory:
      updateCategoryMutation.mutateAsync,

    isUpdating:
      updateCategoryMutation.isPending,


    // ---------------------------------------------------
    // Delete
    // ---------------------------------------------------

    deleteCategory:
      deleteCategoryMutation.mutateAsync,

    isDeleting:
      deleteCategoryMutation.isPending,

  };
}