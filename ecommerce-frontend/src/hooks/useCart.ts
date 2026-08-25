import {
    useMutation,
    useQuery,
    useQueryClient,
  } from "@tanstack/react-query";
  
  import cartService from "../api/cartService";
  
  import type {
    AddToCartRequest,
    UpdateCartItemRequest,
  } from "../types/cart";
  
  export function useCart() {
    const queryClient = useQueryClient();
  
    /*
     * =========================================================
     * GET CART
     * =========================================================
     */
  
    const cartQuery = useQuery({
      queryKey: ["cart"],
      queryFn: cartService.getCart,
    });
  
    /*
     * =========================================================
     * ADD TO CART
     * =========================================================
     */
  
    const addToCartMutation = useMutation({
      mutationFn: (data: AddToCartRequest) =>
        cartService.addToCart(data),
  
      onSuccess: (cart) => {
        /*
         * Backend returns the updated cart.
         * Directly update React Query's cache.
         */
        queryClient.setQueryData(
          ["cart"],
          cart
        );
      },
    });
  
    /*
     * =========================================================
     * UPDATE CART ITEM
     * =========================================================
     */
  
    const updateCartItemMutation = useMutation({
      mutationFn: ({
        cartItemId,
        data,
      }: {
        cartItemId: number;
        data: UpdateCartItemRequest;
      }) =>
        cartService.updateCartItem(
          cartItemId,
          data
        ),
  
      onSuccess: (cart) => {
        queryClient.setQueryData(
          ["cart"],
          cart
        );
      },
    });
  
    /*
     * =========================================================
     * REMOVE CART ITEM
     * =========================================================
     */
  
    const removeCartItemMutation = useMutation({
      mutationFn: (cartItemId: number) =>
        cartService.removeCartItem(
          cartItemId
        ),
  
      onSuccess: (cart) => {
        queryClient.setQueryData(
          ["cart"],
          cart
        );
      },
    });
  
    /*
     * =========================================================
     * CLEAR CART
     * =========================================================
     */
  
    const clearCartMutation = useMutation({
      mutationFn: cartService.clearCart,
  
      onSuccess: (cart) => {
        queryClient.setQueryData(
          ["cart"],
          cart
        );
      },
    });
  
    return {
      /*
       * Cart data
       */
      cart: cartQuery.data,
  
      isLoading: cartQuery.isLoading,
      isError: cartQuery.isError,
  
      /*
       * Add
       */
      addToCart: addToCartMutation.mutateAsync,
      isAddingToCart:
        addToCartMutation.isPending,
  
      /*
       * Update
       */
      updateCartItem:
        updateCartItemMutation.mutateAsync,
  
      isUpdatingCartItem:
        updateCartItemMutation.isPending,
  
      /*
       * Remove
       */
      removeCartItem:
        removeCartItemMutation.mutateAsync,
  
      isRemovingCartItem:
        removeCartItemMutation.isPending,
  
      /*
       * Clear
       */
      clearCart:
        clearCartMutation.mutateAsync,
  
      isClearingCart:
        clearCartMutation.isPending,
    };
  }