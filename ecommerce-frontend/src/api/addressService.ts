import axiosClient from "./axiosClient";

import type {
  Address,
  AddressRequest,
} from "../types/address";

const addressService = {

  // GET /api/addresses
  async getAddresses(): Promise<Address[]> {
    const response =
      await axiosClient.get<Address[]>("/addresses");

    return response.data;
  },

  // POST /api/addresses
  async addAddress(
    data: AddressRequest
  ): Promise<Address> {

    const response =
      await axiosClient.post<Address>(
        "/addresses",
        data
      );

    return response.data;
  },

  // GET /api/addresses/{addressId}
  async getAddress(
    addressId: number
  ): Promise<Address> {

    const response =
      await axiosClient.get<Address>(
        `/addresses/${addressId}`
      );

    return response.data;
  },

  // PUT /api/addresses/{addressId}
  async updateAddress(
    addressId: number,
    data: AddressRequest
  ): Promise<Address> {

    const response =
      await axiosClient.put<Address>(
        `/addresses/${addressId}`,
        data
      );

    return response.data;
  },

  // DELETE /api/addresses/{addressId}
  async deleteAddress(
    addressId: number
  ): Promise<void> {

    await axiosClient.delete(
      `/addresses/${addressId}`
    );
  },

  // PATCH /api/addresses/{addressId}/default
  async setDefaultAddress(
    addressId: number
  ): Promise<Address> {

    const response =
      await axiosClient.patch<Address>(
        `/addresses/${addressId}/default`
      );

    return response.data;
  },
};

export default addressService;