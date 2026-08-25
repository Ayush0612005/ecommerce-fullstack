import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useCoupon, useCoupons } from "../../hooks/useCoupons";
import type { CouponRequest, DiscountType } from "../../types/coupon";

import "../../styles/adminCouponForm.css";

/* =====================================================
   DATE UTILITIES
===================================================== */

function toDatetimeLocalValue(isoString?: string): string {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return "";
  }
}

function toBackendDateTime(localValue: string): string {
  if (!localValue) return "";
  // Ensure seconds are included if not present (YYYY-MM-DDTHH:mm:00)
  if (localValue.length === 16) {
    return `${localValue}:00`;
  }
  return localValue;
}

function getDefaultStartDate(): string {
  const now = new Date();
  return toDatetimeLocalValue(now.toISOString());
}

function getDefaultExpiryDate(): string {
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  return toDatetimeLocalValue(future.toISOString());
}

/* =====================================================
   ADMIN COUPON FORM COMPONENT
===================================================== */

export default function AdminCouponFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const isEditMode = Boolean(id);
  const couponId = id ? Number(id) : null;

  const { createCoupon, updateCoupon, isCreating, isUpdating } = useCoupons();
  const isSubmitting = isCreating || isUpdating;

  // Fetch coupon in edit mode
  const {
    data: existingCoupon,
    isLoading: isCouponLoading,
    isError: isCouponError,
  } = useCoupon(couponId ?? undefined);

  // =====================================================
  // FORM STATE
  // =====================================================

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minimumOrderAmount, setMinimumOrderAmount] = useState("0");
  const [maximumDiscount, setMaximumDiscount] = useState("0");
  const [startDate, setStartDate] = useState(getDefaultStartDate);
  const [expiryDate, setExpiryDate] = useState(getDefaultExpiryDate);
  const [usageLimit, setUsageLimit] = useState("100");
  const [perUserLimit, setPerUserLimit] = useState("1");
  const [enabled, setEnabled] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");

  // =====================================================
  // PRE-FILL FORM IN EDIT MODE
  // =====================================================

  useEffect(() => {
    if (isEditMode && existingCoupon) {
      setCode(existingCoupon.code || "");
      setName(existingCoupon.name || "");
      setDescription(existingCoupon.description || "");
      setDiscountType(existingCoupon.discountType || "PERCENTAGE");
      setDiscountValue(
        existingCoupon.discountValue !== null && existingCoupon.discountValue !== undefined
          ? String(existingCoupon.discountValue)
          : ""
      );
      setMinimumOrderAmount(
        existingCoupon.minimumOrderAmount !== null && existingCoupon.minimumOrderAmount !== undefined
          ? String(existingCoupon.minimumOrderAmount)
          : "0"
      );
      setMaximumDiscount(
        existingCoupon.maximumDiscount !== null && existingCoupon.maximumDiscount !== undefined
          ? String(existingCoupon.maximumDiscount)
          : "0"
      );
      setStartDate(toDatetimeLocalValue(existingCoupon.startDate) || getDefaultStartDate());
      setExpiryDate(toDatetimeLocalValue(existingCoupon.expiryDate) || getDefaultExpiryDate());
      setUsageLimit(
        existingCoupon.usageLimit !== null && existingCoupon.usageLimit !== undefined
          ? String(existingCoupon.usageLimit)
          : "100"
      );
      setPerUserLimit(
        existingCoupon.perUserLimit !== null && existingCoupon.perUserLimit !== undefined
          ? String(existingCoupon.perUserLimit)
          : "1"
      );
      setEnabled(Boolean(existingCoupon.enabled));
    }
  }, [isEditMode, existingCoupon]);

  // =====================================================
  // VALIDATION
  // =====================================================

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // 1. Details
    if (!code.trim()) {
      errors.code = "Coupon code is required.";
    } else if (code.trim().length > 50) {
      errors.code = "Coupon code cannot exceed 50 characters.";
    }

    if (!name.trim()) {
      errors.name = "Coupon name is required.";
    } else if (name.trim().length > 100) {
      errors.name = "Coupon name cannot exceed 100 characters.";
    }

    if (!description.trim()) {
      errors.description = "Description is required.";
    } else if (description.trim().length > 300) {
      errors.description = "Description cannot exceed 300 characters.";
    }

    // 2. Discount
    const numDiscount = Number(discountValue);
    if (!discountValue || isNaN(numDiscount) || numDiscount <= 0) {
      errors.discountValue = "Discount value must be greater than 0.";
    } else if (discountType === "PERCENTAGE" && numDiscount > 100) {
      errors.discountValue = "Percentage discount cannot exceed 100%.";
    }

    const numMinOrder = Number(minimumOrderAmount);
    if (minimumOrderAmount === "" || isNaN(numMinOrder) || numMinOrder < 0) {
      errors.minimumOrderAmount = "Minimum order amount cannot be negative.";
    }

    const numMaxDiscount = Number(maximumDiscount);
    if (maximumDiscount === "" || isNaN(numMaxDiscount) || numMaxDiscount < 0) {
      errors.maximumDiscount = "Maximum discount cap cannot be negative.";
    }

    // 3. Validity Dates
    if (!startDate) {
      errors.startDate = "Start date is required.";
    }

    if (!expiryDate) {
      errors.expiryDate = "Expiry date is required.";
    }

    if (startDate && expiryDate) {
      const startTime = new Date(startDate).getTime();
      const expiryTime = new Date(expiryDate).getTime();
      if (isNaN(startTime) || isNaN(expiryTime)) {
        errors.expiryDate = "Please provide valid dates.";
      } else if (expiryTime <= startTime) {
        errors.expiryDate = "Expiry date must be after the start date.";
      }
    }

    // 4. Usage Limits
    const numUsageLimit = Number(usageLimit);
    if (
      usageLimit === "" ||
      isNaN(numUsageLimit) ||
      numUsageLimit < 1 ||
      !Number.isInteger(numUsageLimit)
    ) {
      errors.usageLimit = "Usage limit must be a positive integer (at least 1).";
    }

    const numPerUserLimit = Number(perUserLimit);
    if (
      perUserLimit === "" ||
      isNaN(numPerUserLimit) ||
      numPerUserLimit < 1 ||
      !Number.isInteger(numPerUserLimit)
    ) {
      errors.perUserLimit = "Per-user limit must be a positive integer (at least 1).";
    } else if (!isNaN(numUsageLimit) && numPerUserLimit > numUsageLimit) {
      errors.perUserLimit = "Per-user limit cannot exceed total usage limit.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // =====================================================
  // SUBMIT HANDLER
  // =====================================================

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGlobalError("");

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload: CouponRequest = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim(),
      discountType,
      discountValue: Number(discountValue),
      minimumOrderAmount: Number(minimumOrderAmount || 0),
      maximumDiscount: Number(maximumDiscount || 0),
      startDate: toBackendDateTime(startDate),
      expiryDate: toBackendDateTime(expiryDate),
      usageLimit: Number(usageLimit),
      perUserLimit: Number(perUserLimit),
      enabled,
    };

    try {
      if (isEditMode && couponId) {
        await updateCoupon({ couponId, data: payload });
      } else {
        await createCoupon(payload);
      }
      navigate("/admin/coupons");
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string; errors?: string } }; message?: string };
      const backendMessage =
        errorObj?.response?.data?.message ||
        errorObj?.response?.data?.errors ||
        errorObj?.message ||
        `Unable to ${isEditMode ? "update" : "create"} coupon. Please check the entered data.`;
      setGlobalError(backendMessage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // =====================================================
  // EDIT MODE: LOADING STATE
  // =====================================================

  if (isEditMode && isCouponLoading) {
    return (
      <main className="admin-coupon-form-page">
        <div className="admin-coupon-form-container">
          <Link to="/admin/coupons" className="admin-coupon-form-back">
            <ArrowLeft size={16} />
            Back to coupons
          </Link>
          <div className="admin-state-box">
            <RefreshCw
              size={32}
              className="admin-spin"
              style={{ color: "#888", margin: "0 auto 16px" }}
            />
            <h3>Loading coupon details...</h3>
            <p>Fetching promotional coupon data from the server.</p>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // EDIT MODE: ERROR STATE
  // =====================================================

  if (
    isEditMode &&
    (isCouponError || !existingCoupon || !couponId || couponId <= 0)
  ) {
    return (
      <main className="admin-coupon-form-page">
        <div className="admin-coupon-form-container">
          <Link to="/admin/coupons" className="admin-coupon-form-back">
            <ArrowLeft size={16} />
            Back to coupons
          </Link>
          <div className="admin-state-box">
            <AlertCircle
              size={36}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Coupon not found</h3>
            <p>
              The requested coupon could not be found or failed to load.
            </p>
            <Link to="/admin/coupons" className="admin-clear-search-btn">
              Back to coupons
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // MAIN RENDER
  // =====================================================

  return (
    <main className="admin-coupon-form-page">
      <div className="admin-coupon-form-container">

        {/* Back Link */}
        <Link to="/admin/coupons" className="admin-coupon-form-back">
          <ArrowLeft size={16} />
          Back to coupons
        </Link>

        {/* Header */}
        <header className="admin-coupon-form-header">
          <p className="admin-coupon-form-eyebrow">
            {isEditMode ? "ADMIN / MARKETING / EDIT COUPON" : "ADMIN / MARKETING / COUPONS"}
          </p>
          <h1>{isEditMode ? `Edit coupon: ${existingCoupon?.code || ""}` : "Create coupon"}</h1>
          <p className="admin-coupon-form-description">
            {isEditMode
              ? `Update discount configuration, active validity dates, and usage limits for ${existingCoupon?.code || "this coupon"}.`
              : "Create a promotional discount offer for your customers."}
          </p>
        </header>

        {/* Global Error Banner */}
        {globalError && (
          <div className="admin-coupon-alert error" role="alert">
            <AlertCircle size={18} />
            <div>
              <strong>Failed to {isEditMode ? "update" : "create"} coupon</strong>
              <div>{globalError}</div>
            </div>
          </div>
        )}

        <form className="admin-coupon-form" onSubmit={handleSubmit} noValidate>

          {/* =================================================
              1. COUPON DETAILS
          ================================================= */}

          <section className="admin-coupon-form-section">
            <div className="admin-coupon-form-section-header">
              <h2>Coupon Details</h2>
              <p>Identify the coupon and provide marketing details.</p>
            </div>

            <div className="admin-coupon-grid-2">

              {/* Code */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-code">
                  Coupon Code <span className="required">*</span>
                </label>
                <input
                  id="coupon-code"
                  type="text"
                  className={`admin-coupon-input code-input ${
                    fieldErrors.code ? "has-error" : ""
                  }`}
                  placeholder="e.g. SUMMER20"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    if (fieldErrors.code) {
                      setFieldErrors((prev) => ({ ...prev, code: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  maxLength={50}
                  required
                />
                {fieldErrors.code ? (
                  <span className="admin-coupon-field-error">{fieldErrors.code}</span>
                ) : (
                  <span className="admin-coupon-field-hint">
                    Codes are entered by customers at checkout. Converted to uppercase.
                  </span>
                )}
              </div>

              {/* Name */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-name">
                  Coupon Name <span className="required">*</span>
                </label>
                <input
                  id="coupon-name"
                  type="text"
                  className={`admin-coupon-input ${
                    fieldErrors.name ? "has-error" : ""
                  }`}
                  placeholder="e.g. Summer Seasonal Sale"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  maxLength={100}
                  required
                />
                {fieldErrors.name && (
                  <span className="admin-coupon-field-error">{fieldErrors.name}</span>
                )}
              </div>

              {/* Description */}
              <div className="admin-coupon-form-group admin-coupon-field-full">
                <label htmlFor="coupon-desc">
                  Description <span className="required">*</span>
                </label>
                <textarea
                  id="coupon-desc"
                  className={`admin-coupon-textarea ${
                    fieldErrors.description ? "has-error" : ""
                  }`}
                  placeholder="Describe the promo, eligible items, or customer terms..."
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (fieldErrors.description) {
                      setFieldErrors((prev) => ({ ...prev, description: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  rows={3}
                  maxLength={300}
                  required
                />
                {fieldErrors.description ? (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.description}
                  </span>
                ) : (
                  <span className="admin-coupon-field-hint">
                    {description.length}/300 characters
                  </span>
                )}
              </div>

            </div>
          </section>

          {/* =================================================
              2. DISCOUNT CONFIGURATION
          ================================================= */}

          <section className="admin-coupon-form-section">
            <div className="admin-coupon-form-section-header">
              <h2>Discount Configuration</h2>
              <p>Choose between percentage or flat discounts and set limits.</p>
            </div>

            <div className="admin-coupon-grid-2">

              {/* Discount Type */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-type">
                  Discount Type <span className="required">*</span>
                </label>
                <select
                  id="coupon-type"
                  className="admin-coupon-select"
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                  disabled={isSubmitting}
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FLAT">Fixed Amount (₹)</option>
                </select>
              </div>

              {/* Discount Value */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-val">
                  {discountType === "PERCENTAGE"
                    ? "Percentage discount (%)"
                    : "Discount amount (₹)"}{" "}
                  <span className="required">*</span>
                </label>
                <input
                  id="coupon-val"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={discountType === "PERCENTAGE" ? "100" : undefined}
                  className={`admin-coupon-input ${
                    fieldErrors.discountValue ? "has-error" : ""
                  }`}
                  placeholder={discountType === "PERCENTAGE" ? "e.g. 20" : "e.g. 500"}
                  value={discountValue}
                  onChange={(e) => {
                    setDiscountValue(e.target.value);
                    if (fieldErrors.discountValue) {
                      setFieldErrors((prev) => ({ ...prev, discountValue: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.discountValue && (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.discountValue}
                  </span>
                )}
              </div>

              {/* Minimum Order Amount */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-min-order">
                  Minimum Order Amount (₹) <span className="required">*</span>
                </label>
                <input
                  id="coupon-min-order"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`admin-coupon-input ${
                    fieldErrors.minimumOrderAmount ? "has-error" : ""
                  }`}
                  placeholder="0 for no minimum"
                  value={minimumOrderAmount}
                  onChange={(e) => {
                    setMinimumOrderAmount(e.target.value);
                    if (fieldErrors.minimumOrderAmount) {
                      setFieldErrors((prev) => ({ ...prev, minimumOrderAmount: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.minimumOrderAmount ? (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.minimumOrderAmount}
                  </span>
                ) : (
                  <span className="admin-coupon-field-hint">
                    Cart subtotal must equal or exceed this amount to apply.
                  </span>
                )}
              </div>

              {/* Maximum Discount */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-max-discount">
                  Maximum Discount Cap (₹) <span className="required">*</span>
                </label>
                <input
                  id="coupon-max-discount"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`admin-coupon-input ${
                    fieldErrors.maximumDiscount ? "has-error" : ""
                  }`}
                  placeholder="0 for uncapped discount"
                  value={maximumDiscount}
                  onChange={(e) => {
                    setMaximumDiscount(e.target.value);
                    if (fieldErrors.maximumDiscount) {
                      setFieldErrors((prev) => ({ ...prev, maximumDiscount: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.maximumDiscount ? (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.maximumDiscount}
                  </span>
                ) : (
                  <span className="admin-coupon-field-hint">
                    {discountType === "PERCENTAGE"
                      ? "Caps the max savings for percentage coupons (0 = no cap)."
                      : "Not applicable for flat discount (leave as 0)."}
                  </span>
                )}
              </div>

            </div>
          </section>

          {/* =================================================
              3. VALIDITY SCHEDULE
          ================================================= */}

          <section className="admin-coupon-form-section">
            <div className="admin-coupon-form-section-header">
              <h2>Validity Schedule</h2>
              <p>Set active date windows for customer redemption.</p>
            </div>

            <div className="admin-coupon-grid-2">

              {/* Start Date */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-start-date">
                  Start Date & Time <span className="required">*</span>
                </label>
                <input
                  id="coupon-start-date"
                  type="datetime-local"
                  className={`admin-coupon-input ${
                    fieldErrors.startDate ? "has-error" : ""
                  }`}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (fieldErrors.startDate) {
                      setFieldErrors((prev) => ({ ...prev, startDate: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.startDate && (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.startDate}
                  </span>
                )}
              </div>

              {/* Expiry Date */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-expiry-date">
                  Expiry Date & Time <span className="required">*</span>
                </label>
                <input
                  id="coupon-expiry-date"
                  type="datetime-local"
                  className={`admin-coupon-input ${
                    fieldErrors.expiryDate ? "has-error" : ""
                  }`}
                  value={expiryDate}
                  onChange={(e) => {
                    setExpiryDate(e.target.value);
                    if (fieldErrors.expiryDate) {
                      setFieldErrors((prev) => ({ ...prev, expiryDate: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.expiryDate && (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.expiryDate}
                  </span>
                )}
              </div>

            </div>
          </section>

          {/* =================================================
              4. USAGE LIMITS
          ================================================= */}

          <section className="admin-coupon-form-section">
            <div className="admin-coupon-form-section-header">
              <h2>Usage Limits</h2>
              <p>Control overall store redemptions and per-customer caps.</p>
            </div>

            <div className="admin-coupon-grid-2">

              {/* Usage Limit */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-usage-limit">
                  Total Usage Limit <span className="required">*</span>
                </label>
                <input
                  id="coupon-usage-limit"
                  type="number"
                  min="1"
                  step="1"
                  className={`admin-coupon-input ${
                    fieldErrors.usageLimit ? "has-error" : ""
                  }`}
                  placeholder="e.g. 100"
                  value={usageLimit}
                  onChange={(e) => {
                    setUsageLimit(e.target.value);
                    if (fieldErrors.usageLimit) {
                      setFieldErrors((prev) => ({ ...prev, usageLimit: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.usageLimit && (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.usageLimit}
                  </span>
                )}
              </div>

              {/* Per User Limit */}
              <div className="admin-coupon-form-group">
                <label htmlFor="coupon-per-user-limit">
                  Per-User Usage Limit <span className="required">*</span>
                </label>
                <input
                  id="coupon-per-user-limit"
                  type="number"
                  min="1"
                  step="1"
                  className={`admin-coupon-input ${
                    fieldErrors.perUserLimit ? "has-error" : ""
                  }`}
                  placeholder="e.g. 1"
                  value={perUserLimit}
                  onChange={(e) => {
                    setPerUserLimit(e.target.value);
                    if (fieldErrors.perUserLimit) {
                      setFieldErrors((prev) => ({ ...prev, perUserLimit: "" }));
                    }
                  }}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.perUserLimit && (
                  <span className="admin-coupon-field-error">
                    {fieldErrors.perUserLimit}
                  </span>
                )}
              </div>

            </div>

            {/* Read-Only Usage Stats in Edit Mode */}
            {isEditMode && existingCoupon && (
              <div className="admin-coupon-usage-stat-box">
                <div className="admin-coupon-usage-stat-header">
                  <span>Current Store Usage</span>
                  <strong>
                    {existingCoupon.usedCount} of {existingCoupon.usageLimit} redeemed
                  </strong>
                </div>
                <div className="admin-coupon-usage-bar">
                  <div
                    className="admin-coupon-usage-progress"
                    style={{
                      width: `${
                        existingCoupon.usageLimit > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (existingCoupon.usedCount / existingCoupon.usageLimit) * 100
                              )
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <span className="admin-coupon-field-hint">
                  Redemption count updates in real-time as customers place orders using this coupon.
                </span>
              </div>
            )}
          </section>

          {/* =================================================
              5. STATUS TOGGLE
          ================================================= */}

          <section className="admin-coupon-form-section">
            <div className="admin-coupon-form-section-header">
              <h2>Status & Availability</h2>
              <p>Enable or disable coupon redemption immediately.</p>
            </div>

            <label className="admin-coupon-toggle-label">
              <input
                type="checkbox"
                className="admin-coupon-toggle-input"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                disabled={isSubmitting}
              />
              <span className="admin-coupon-toggle-slider" />
              <div className="admin-coupon-toggle-text">
                <span className="admin-coupon-toggle-title">
                  {enabled ? "Coupon is Active & Enabled" : "Coupon is Disabled"}
                </span>
                <span className="admin-coupon-toggle-desc">
                  {enabled
                    ? "Customers can apply this coupon code at checkout within its valid schedule."
                    : "Disabled coupons cannot be redeemed at checkout regardless of dates."}
                </span>
              </div>
            </label>
          </section>

          {/* =================================================
              6. ACTION FOOTER
          ================================================= */}

          <footer className="admin-coupon-form-actions">
            <Link
              to="/admin/coupons"
              className="admin-coupon-btn-cancel"
              tabIndex={isSubmitting ? -1 : 0}
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="admin-coupon-btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={15} className="admin-spin" />
                  {isEditMode ? "Saving changes..." : "Creating coupon..."}
                </>
              ) : isEditMode ? (
                "Save changes"
              ) : (
                "Create coupon"
              )}
            </button>
          </footer>

        </form>

      </div>
    </main>
  );
}
