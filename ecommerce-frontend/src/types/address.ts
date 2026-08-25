export type AddressType = "HOME";

export interface Address {
  id: number;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  countryCode: string;
  addressType: AddressType;
  defaultAddress: boolean;
}

export interface AddressRequest {
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  countryCode: string;
  addressType: AddressType;
  defaultAddress: boolean;
}