import {
    useMutation,
    useQuery,
    useQueryClient,
  } from "@tanstack/react-query";
  
  import addressService from "../api/addressService";
  
  import type {
    AddressRequest,
  } from "../types/address";
  
  export function useAddresses() {
  
    const queryClient = useQueryClient();
  
    const addressesQuery = useQuery({
      queryKey: ["addresses"],
      queryFn: addressService.getAddresses,
    });
  
    const addAddressMutation = useMutation({
      mutationFn: (data: AddressRequest) =>
        addressService.addAddress(data),
  
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["addresses"],
        });
      },
    });
  
    const updateAddressMutation = useMutation({
      mutationFn: ({
        addressId,
        data,
      }: {
        addressId: number;
        data: AddressRequest;
      }) =>
        addressService.updateAddress(
          addressId,
          data
        ),
  
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["addresses"],
        });
      },
    });
  
    const deleteAddressMutation = useMutation({
      mutationFn: (addressId: number) =>
        addressService.deleteAddress(addressId),
  
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["addresses"],
        });
      },
    });
  
    const setDefaultMutation = useMutation({
      mutationFn: (addressId: number) =>
        addressService.setDefaultAddress(addressId),
  
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["addresses"],
        });
      },
    });
  
    return {
      addresses: addressesQuery.data ?? [],
  
      isLoading:
        addressesQuery.isLoading,
  
      isError:
        addressesQuery.isError,
  
      addAddress:
        addAddressMutation.mutateAsync,
  
      isAddingAddress:
        addAddressMutation.isPending,
  
      updateAddress:
        updateAddressMutation.mutateAsync,
  
      isUpdatingAddress:
        updateAddressMutation.isPending,
  
      deleteAddress:
        deleteAddressMutation.mutateAsync,
  
      isDeletingAddress:
        deleteAddressMutation.isPending,
  
      setDefaultAddress:
        setDefaultMutation.mutateAsync,
  
      isSettingDefault:
        setDefaultMutation.isPending,
    };
  }