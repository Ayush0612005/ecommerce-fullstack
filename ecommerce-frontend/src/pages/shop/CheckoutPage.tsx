import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../../hooks/useCart";
import { useAddresses } from "../../hooks/useAddresses";
import { useOrders } from "../../hooks/useOrders";
import { useCouponValidation } from "../../hooks/useCoupons";

import type { AddressRequest } from "../../types/address";
import type { PaymentMethod } from "../../types/order";
import type { CouponValidationResponse } from "../../types/coupon";

export default function CheckoutPage() {
  const navigate = useNavigate();

  // =====================================================
  // CART
  // =====================================================

  const {
    cart,
    isLoading: cartLoading,
  } = useCart();

  // =====================================================
  // ADDRESSES
  // =====================================================

  const {
    addresses,
    isLoading: addressesLoading,
    addAddress,
    isAddingAddress,
  } = useAddresses();

  // =====================================================
  // ORDERS
  // =====================================================

  const {
    checkout,
    isCheckingOut,
  } = useOrders();

  // =====================================================
  // COUPON MUTATION
  // =====================================================

  const {
    mutateAsync: validateCouponMutation,
    isPending: isValidatingCoupon,
  } = useCouponValidation();

  // =====================================================
  // STATE
  // =====================================================

  const [selectedAddressId, setSelectedAddressId] =
    useState<number | null>(null);

  const [showAddressForm, setShowAddressForm] =
    useState(false);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("COD");

  const [couponInput, setCouponInput] =
    useState("");

  const [appliedCoupon, setAppliedCoupon] =
    useState<CouponValidationResponse | null>(null);

  const [couponError, setCouponError] =
    useState<string | null>(null);

  const [couponSuccessMessage, setCouponSuccessMessage] =
    useState<string | null>(null);

  const [error, setError] = useState("");

  // =====================================================
  // ADDRESS FORM
  // =====================================================

  const emptyAddressForm: AddressRequest = {
    fullName: "",
    phoneNumber: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    countryCode: "IN",
    addressType: "HOME",
    defaultAddress: false,
  };

  const [form, setForm] =
    useState<AddressRequest>(emptyAddressForm);

  // =====================================================
  // SELECT DEFAULT ADDRESS
  // =====================================================

  useEffect(() => {
    if (
      addresses.length > 0 &&
      selectedAddressId === null
    ) {
      const defaultAddress = addresses.find(
        (address) => address.defaultAddress
      );

      setSelectedAddressId(
        defaultAddress?.id ?? addresses[0].id
      );
    }
  }, [addresses, selectedAddressId]);

  // =====================================================
  // CART SYNCHRONISATION (COUPON)
  // =====================================================

  useEffect(() => {
    if (
      appliedCoupon &&
      cart &&
      cart.totalAmount !== appliedCoupon.originalAmount
    ) {
      setAppliedCoupon(null);
      setCouponError("Cart changed. Please re-apply your coupon.");
      setCouponSuccessMessage(null);
    }
  }, [cart?.totalAmount, appliedCoupon]);

  // =====================================================
  // LOADING
  // =====================================================

  if (cartLoading || addressesLoading) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-state">
            <div className="checkout-spinner" />
            <p>Loading checkout...</p>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // EMPTY CART
  // =====================================================

  if (!cart || cart.items.length === 0) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-empty">
            <p className="checkout-eyebrow">
              CHECKOUT
            </p>

            <h1>Your cart is empty.</h1>

            <p>
              Add some products before proceeding to
              checkout.
            </p>

            <button
              type="button"
              className="checkout-primary-button"
              onClick={() => navigate("/products")}
            >
              Continue shopping
              <span>→</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleFormChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // =====================================================
  // ADD ADDRESS
  // =====================================================

  const handleAddAddress = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    const phone = form.phoneNumber.trim();
    const postalCode = form.postalCode.trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError(
        "Enter a valid 10-digit Indian phone number."
      );
      return;
    }

    if (!/^\d{6}$/.test(postalCode)) {
      setError(
        "Enter a valid 6-digit postal code."
      );
      return;
    }

    try {
      const newAddress = await addAddress({
        ...form,
        phoneNumber: phone,
        postalCode,
      });

      setSelectedAddressId(newAddress.id);

      setShowAddressForm(false);

      setForm(emptyAddressForm);
    } catch (err: any) {
      console.error(err);

      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors;

      setError(
        backendMessage ||
          "Unable to add address. Please check your details."
      );
    }
  };

  // =====================================================
  // COUPON HANDLERS
  // =====================================================

  const handleApplyCoupon = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = couponInput.trim().toUpperCase();
    if (!trimmed) {
      setCouponError("Please enter a coupon code.");
      return;
    }

    if (!cart || cart.totalAmount <= 0) {
      setCouponError("Cannot apply coupon to an empty cart.");
      return;
    }

    setCouponError(null);
    setCouponSuccessMessage(null);

    try {
      const res = await validateCouponMutation({
        couponCode: trimmed,
        cartAmount: cart.totalAmount,
      });

      if (res.valid) {
        setAppliedCoupon(res);
        setCouponSuccessMessage(
          res.message || `Coupon "${res.couponCode}" applied successfully.`
        );
        setCouponInput("");
      } else {
        setCouponError(res.message || "Invalid coupon code.");
        setAppliedCoupon(null);
      }
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { data?: { message?: string; errors?: string } };
        message?: string;
      };
      const backendMessage =
        errorObj?.response?.data?.message ||
        errorObj?.response?.data?.errors ||
        errorObj?.message ||
        "Unable to apply coupon. Please check the code and try again.";
      setCouponError(backendMessage);
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    setCouponSuccessMessage(null);
    setCouponInput("");
  };

  // =====================================================
  // PLACE ORDER
  // =====================================================

  const handlePlaceOrder = async () => {
    setError("");

    if (!selectedAddressId) {
      setError(
        "Please select a delivery address."
      );
      return;
    }

    if (!cart.items.length) {
      setError("Your cart is empty.");
      return;
    }

    try {
      const order = await checkout({
        addressId: selectedAddressId,
        paymentMethod,
        ...(appliedCoupon?.couponCode
          ? {
              couponCode: appliedCoupon.couponCode,
            }
          : {}),
      });

      navigate(`/orders/${order.id}`);
    } catch (err: unknown) {
      console.error(err);

      const errorObj = err as {
        response?: { data?: { message?: string; errors?: string } };
        message?: string;
      };
      const backendMessage =
        errorObj?.response?.data?.message ||
        errorObj?.response?.data?.errors ||
        errorObj?.message;

      setError(
        backendMessage ||
          "Unable to place your order. Please try again."
      );
    }
  };

  // =====================================================
  // PAYMENT OPTIONS
  // =====================================================

  const paymentOptions: {
    value: PaymentMethod;
    title: string;
    description: string;
    short: string;
  }[] = [
    {
      value: "COD",
      title: "Cash on Delivery",
      description: "Pay when your order arrives",
      short: "COD",
    },
    {
      value: "UPI",
      title: "UPI",
      description: "Fast and secure digital payment",
      short: "UPI",
    },
    {
      value: "CARD",
      title: "Card",
      description: "Credit or debit card",
      short: "CARD",
    },
    {
      value: "NET_BANKING",
      title: "Net Banking",
      description: "Pay directly from your bank",
      short: "BANK",
    },
  ];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main className="checkout-page">
      <div className="checkout-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="checkout-header">
          <div>
            <p className="checkout-eyebrow">
              SECURE CHECKOUT
            </p>

            <h1>Complete your order.</h1>

            <p className="checkout-description">
              Review your details and choose how you'd
              like to pay.
            </p>
          </div>

          <div className="checkout-secure">
            <span className="checkout-secure-icon">
              ✓
            </span>

            <div>
              <strong>Secure checkout</strong>
              <span>Your information is protected</span>
            </div>
          </div>
        </header>

        {/* =================================================
            MAIN LAYOUT
        ================================================= */}

        <div className="checkout-layout">

          {/* =================================================
              LEFT
          ================================================= */}

          <div className="checkout-main">

            {/* =================================================
                ADDRESS
            ================================================= */}

            <section className="checkout-section">

              <div className="checkout-section-header">
                <div className="checkout-section-number">
                  01
                </div>

                <div>
                  <p className="checkout-section-eyebrow">
                    DELIVERY
                  </p>

                  <h2>Delivery address</h2>
                </div>

                <button
                  type="button"
                  className="checkout-outline-button"
                  onClick={() => {
                    setError("");
                    setShowAddressForm(
                      (current) => !current
                    );
                  }}
                >
                  {showAddressForm
                    ? "Cancel"
                    : "+ Add address"}
                </button>
              </div>

              {/* Existing addresses */}

              {addresses.length === 0 &&
                !showAddressForm && (
                  <div className="checkout-no-address">
                    <div className="checkout-no-address-icon">
                      +
                    </div>

                    <div>
                      <strong>
                        No saved addresses
                      </strong>

                      <p>
                        Add a delivery address to continue.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="checkout-small-button"
                      onClick={() =>
                        setShowAddressForm(true)
                      }
                    >
                      Add address
                    </button>
                  </div>
                )}

              <div className="address-list">
                {addresses.map((address) => {
                  const selected =
                    selectedAddressId === address.id;

                  return (
                    <div
                      key={address.id}
                      role="button"
                      tabIndex={0}
                      className={`address-card ${
                        selected
                          ? "address-card-selected"
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedAddressId(address.id)
                      }
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" ||
                          event.key === " "
                        ) {
                          setSelectedAddressId(
                            address.id
                          );
                        }
                      }}
                    >
                      <div className="address-card-top">

                        <div className="address-radio">
                          {selected && (
                            <span>✓</span>
                          )}
                        </div>

                        <div className="address-name">
                          <strong>
                            {address.fullName}
                          </strong>

                          {address.defaultAddress && (
                            <span className="address-badge">
                              DEFAULT
                            </span>
                          )}
                        </div>

                        {selected && (
                          <span className="address-selected">
                            Selected
                          </span>
                        )}
                      </div>

                      <div className="address-details">
                        <p>
                          {address.addressLine1}
                          {address.addressLine2 &&
                            `, ${address.addressLine2}`}
                        </p>

                        {address.landmark && (
                          <p>
                            Landmark:{" "}
                            {address.landmark}
                          </p>
                        )}

                        <p>
                          {address.city},{" "}
                          {address.state}{" "}
                          {address.postalCode}
                        </p>

                        <p>
                          {address.country}
                        </p>

                        <p className="address-phone">
                          +91 {address.phoneNumber}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* =================================================
                  ADD ADDRESS FORM
              ================================================= */}

              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="address-form"
                >
                  <div className="address-form-header">
                    <div>
                      <p className="checkout-section-eyebrow">
                        NEW ADDRESS
                      </p>

                      <h3>
                        Add delivery address
                      </h3>
                    </div>
                  </div>

                  <div className="address-form-grid">

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="fullName">
                        Full name
                      </label>

                      <input
                        id="fullName"
                        name="fullName"
                        placeholder="Ayush Kulshreshtha"
                        value={form.fullName}
                        onChange={handleFormChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="phoneNumber">
                        Phone number
                      </label>

                      <input
                        id="phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        inputMode="numeric"
                        placeholder="10-digit phone number"
                        value={form.phoneNumber}
                        onChange={handleFormChange}
                        required
                        maxLength={10}
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="postalCode">
                        Postal code
                      </label>

                      <input
                        id="postalCode"
                        name="postalCode"
                        inputMode="numeric"
                        placeholder="6-digit postal code"
                        value={form.postalCode}
                        onChange={handleFormChange}
                        required
                        maxLength={6}
                      />
                    </div>

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="addressLine1">
                        Address line 1
                      </label>

                      <input
                        id="addressLine1"
                        name="addressLine1"
                        placeholder="House number, street, area"
                        value={form.addressLine1}
                        onChange={handleFormChange}
                        required
                      />
                    </div>

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="addressLine2">
                        Address line 2
                      </label>

                      <input
                        id="addressLine2"
                        name="addressLine2"
                        placeholder="Apartment, floor, building (optional)"
                        value={form.addressLine2}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="landmark">
                        Landmark
                      </label>

                      <input
                        id="landmark"
                        name="landmark"
                        placeholder="Nearby landmark"
                        value={form.landmark}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="city">
                        City
                      </label>

                      <input
                        id="city"
                        name="city"
                        placeholder="City"
                        value={form.city}
                        onChange={handleFormChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="state">
                        State
                      </label>

                      <input
                        id="state"
                        name="state"
                        placeholder="State"
                        value={form.state}
                        onChange={handleFormChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="country">
                        Country
                      </label>

                      <input
                        id="country"
                        name="country"
                        placeholder="Country"
                        value={form.country}
                        onChange={handleFormChange}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="countryCode">
                        Country code
                      </label>

                      <input
                        id="countryCode"
                        name="countryCode"
                        placeholder="IN"
                        value={form.countryCode}
                        onChange={handleFormChange}
                        required
                        maxLength={2}
                      />
                    </div>

                  </div>

                  <label className="default-address-check">
                    <input
                      type="checkbox"
                      checked={form.defaultAddress}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          defaultAddress:
                            event.target.checked,
                        }))
                      }
                    />

                    <span>
                      Make this my default address
                    </span>
                  </label>

                  <div className="address-form-actions">
                    <button
                      type="button"
                      className="checkout-cancel-button"
                      onClick={() => {
                        setShowAddressForm(false);
                        setForm(emptyAddressForm);
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="checkout-primary-button"
                      disabled={isAddingAddress}
                    >
                      {isAddingAddress
                        ? "Saving..."
                        : "Save address"}

                      {!isAddingAddress && (
                        <span>→</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* =================================================
                PAYMENT
            ================================================= */}

            <section className="checkout-section">

              <div className="checkout-section-header">
                <div className="checkout-section-number">
                  02
                </div>

                <div>
                  <p className="checkout-section-eyebrow">
                    PAYMENT
                  </p>

                  <h2>Payment method</h2>
                </div>
              </div>

              <div className="payment-grid">
                {paymentOptions.map((option) => {
                  const selected =
                    paymentMethod === option.value;

                  return (
                    <label
                      key={option.value}
                      className={`payment-card ${
                        selected
                          ? "payment-card-selected"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={selected}
                        onChange={() =>
                          setPaymentMethod(
                            option.value
                          )
                        }
                      />

                      <div className="payment-card-content">

                        <div className="payment-card-top">
                          <span className="payment-icon">
                            {option.short}
                          </span>

                          <span className="payment-check">
                            {selected ? "✓" : ""}
                          </span>
                        </div>

                        <strong>
                          {option.title}
                        </strong>

                        <span>
                          {option.description}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* =================================================
                COUPON
            ================================================= */}

            <section className="checkout-section checkout-coupon-section">

              <div className="checkout-section-header">
                <div className="checkout-section-number">
                  03
                </div>

                <div>
                  <p className="checkout-section-eyebrow">
                    SAVINGS
                  </p>

                  <h2>Have a coupon?</h2>
                </div>
              </div>

              {!appliedCoupon ? (
                <div className="coupon-box">
                  <div className="coupon-box-left">
                    <strong>
                      Apply a discount code
                    </strong>

                    <span>
                      Enter your promotional coupon code below.
                    </span>
                  </div>

                  <form onSubmit={handleApplyCoupon} className="coupon-form">
                    <input
                      type="text"
                      className="coupon-input"
                      placeholder="ENTER COUPON CODE"
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value.toUpperCase());
                        if (couponError) setCouponError(null);
                      }}
                      disabled={
                        isValidatingCoupon ||
                        !cart ||
                        cart.totalAmount <= 0
                      }
                      maxLength={50}
                    />

                    <button
                      type="submit"
                      className="coupon-apply-btn"
                      disabled={
                        !couponInput.trim() ||
                        isValidatingCoupon ||
                        !cart ||
                        cart.totalAmount <= 0
                      }
                    >
                      {isValidatingCoupon
                        ? "Applying..."
                        : "Apply"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="coupon-applied-box">
                  <div>
                    <div className="coupon-applied-header">
                      <span className="coupon-applied-badge">
                        {appliedCoupon.couponCode}
                      </span>

                      <span className="coupon-applied-status">
                        ✓ Applied
                      </span>
                    </div>

                    <p className="coupon-applied-savings">
                      You save ₹
                      {appliedCoupon.discount.toLocaleString(
                        "en-IN"
                      )}{" "}
                      on this order
                    </p>
                  </div>

                  <button
                    type="button"
                    className="coupon-remove-btn"
                    onClick={handleRemoveCoupon}
                  >
                    Remove
                  </button>
                </div>
              )}

              {couponError && (
                <div
                  className="coupon-msg-error"
                  role="alert"
                >
                  <span>!</span>
                  <span>{couponError}</span>
                </div>
              )}

              {couponSuccessMessage && (
                <div
                  className="coupon-msg-success"
                  role="status"
                >
                  <span>✓</span>
                  <span>{couponSuccessMessage}</span>
                </div>
              )}
            </section>

            {/* ERROR */}

            {error && (
              <div
                className="checkout-error"
                role="alert"
              >
                <span>!</span>
                {error}
              </div>
            )}
          </div>

          {/* =================================================
              ORDER SUMMARY
          ================================================= */}

          <aside className="checkout-summary">

            <div className="checkout-summary-top">
              <p className="checkout-section-eyebrow">
                04 · REVIEW
              </p>

              <h2>Your order</h2>
            </div>

            <div className="checkout-summary-items">
              {cart.items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="checkout-summary-item"
                >
                  <div>
                    <strong>
                      {item.productName}
                    </strong>

                    <span>
                      Qty {item.quantity}
                    </span>
                  </div>

                  <strong>
                    ₹
                    {item.subtotal.toLocaleString(
                      "en-IN"
                    )}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Subtotal</span>

              <strong>
                ₹
                {cart.totalAmount.toLocaleString(
                  "en-IN"
                )}
              </strong>
            </div>

            {appliedCoupon && appliedCoupon.discount > 0 && (
              <div className="checkout-summary-row checkout-discount-row">
                <span>
                  Coupon discount
                  <span className="checkout-coupon-pill">
                    {appliedCoupon.couponCode}
                  </span>
                </span>

                <strong className="checkout-discount-amount">
                  - ₹
                  {appliedCoupon.discount.toLocaleString(
                    "en-IN"
                  )}
                </strong>
              </div>
            )}

            <div className="checkout-summary-row">
              <span>Delivery</span>

              <strong className="checkout-free">
                FREE
              </strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-total">
              <span>Total</span>

              <strong>
                ₹
                {(appliedCoupon
                  ? appliedCoupon.finalAmount
                  : cart.totalAmount
                ).toLocaleString("en-IN")}
              </strong>
            </div>

            <button
              type="button"
              className="checkout-place-order"
              disabled={
                isCheckingOut ||
                !selectedAddressId ||
                addresses.length === 0
              }
              onClick={handlePlaceOrder}
            >
              <span>
                {isCheckingOut
                  ? "Placing order..."
                  : "Place order"}
              </span>

              {!isCheckingOut && (
                <span className="checkout-place-arrow">
                  →
                </span>
              )}
            </button>

            <p className="checkout-summary-note">
              By placing your order, you agree to our
              terms and conditions.
            </p>

            <div className="checkout-trust">
              <span>✓</span>
              Secure payment
            </div>

            <div className="checkout-trust">
              <span>✓</span>
              Easy order cancellation
            </div>

          </aside>
        </div>
      </div>
    </main>
  );
}