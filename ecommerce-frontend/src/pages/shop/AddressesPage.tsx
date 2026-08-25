import { useState } from "react";
import { useAddresses } from "../../hooks/useAddresses";

import type {
  Address,
  AddressRequest,
} from "../../types/address";

const emptyForm: AddressRequest = {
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

export default function AddressesPage() {
  const {
    addresses,
    isLoading,
    isError,

    addAddress,
    isAddingAddress,

    updateAddress,
    isUpdatingAddress,

    deleteAddress,
    isDeletingAddress,

    setDefaultAddress,
    isSettingDefault,
  } = useAddresses();

  const [showForm, setShowForm] = useState(false);

  const [editingAddressId, setEditingAddressId] =
    useState<number | null>(null);

  const [form, setForm] =
    useState<AddressRequest>(emptyForm);

  const [error, setError] = useState("");

  // =====================================================
  // FORM HELPERS
  // =====================================================

  const handleChange = (
    field: keyof AddressRequest,
    value: string | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingAddressId(null);
    setShowForm(false);
    setError("");
  };

  // =====================================================
  // ADD / UPDATE
  // =====================================================

  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setError("");

    try {
      if (editingAddressId !== null) {
        await updateAddress({
          addressId: editingAddressId,
          data: form,
        });
      } else {
        await addAddress(form);
      }

      resetForm();
    } catch (err) {
      console.error(err);

      setError(
        "Unable to save address. Please check your details."
      );
    }
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = (address: Address) => {
    setEditingAddressId(address.id);

    setForm({
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      countryCode: address.countryCode,
      addressType: address.addressType,
      defaultAddress: address.defaultAddress,
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (
    addressId: number
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteAddress(addressId);
    } catch (err) {
      console.error(err);

      alert(
        "Unable to delete address. Please try again."
      );
    }
  };

  // =====================================================
  // SET DEFAULT
  // =====================================================

  const handleSetDefault = async (
    addressId: number
  ) => {
    try {
      await setDefaultAddress(addressId);
    } catch (err) {
      console.error(err);

      alert(
        "Unable to set default address."
      );
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (isLoading) {
    return (
      <main className="container">
        <h1>My Addresses</h1>

        <p>Loading addresses...</p>
      </main>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (isError) {
    return (
      <main className="container">
        <h1>My Addresses</h1>

        <p>
          Unable to load your addresses.
          Please try again later.
        </p>
      </main>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main
      className="container"
      style={{
        paddingTop: "40px",
        paddingBottom: "80px",
      }}
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "13px",
              letterSpacing: "2px",
              textTransform: "uppercase",
              color: "#777",
              marginBottom: "8px",
            }}
          >
            Account
          </p>

          <h1
            style={{
              margin: 0,
            }}
          >
            My Addresses
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(emptyForm);
            setEditingAddressId(null);
            setError("");
            setShowForm(true);
          }}
          disabled={showForm}
        >
          + Add address
        </button>
      </div>

      {/* =================================================
          ADD / EDIT FORM
      ================================================= */}

      {showForm && (
        <section
          style={{
            border: "1px solid #ddd",
            padding: "30px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "25px",
            }}
          >
            <h2 style={{ margin: 0 }}>
              {editingAddressId !== null
                ? "Edit address"
                : "Add delivery address"}
            </h2>

            <button
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>

          {error && (
            <p
              style={{
                color: "red",
                marginBottom: "20px",
              }}
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(2, minmax(0, 1fr))",
                gap: "16px",
              }}
            >
              {/* FULL NAME */}

              <div>
                <label>Full name</label>

                <input
                  type="text"
                  value={form.fullName}
                  onChange={(event) =>
                    handleChange(
                      "fullName",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

              {/* PHONE */}

              <div>
                <label>Phone number</label>

                <input
                  type="tel"
                  value={form.phoneNumber}
                  onChange={(event) =>
                    handleChange(
                      "phoneNumber",
                      event.target.value
                    )
                  }
                  maxLength={10}
                  required
                />
              </div>

              {/* ADDRESS LINE 1 */}

              <div
                style={{
                  gridColumn: "1 / -1",
                }}
              >
                <label>Address line 1</label>

                <input
                  type="text"
                  value={form.addressLine1}
                  onChange={(event) =>
                    handleChange(
                      "addressLine1",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

              {/* ADDRESS LINE 2 */}

              <div
                style={{
                  gridColumn: "1 / -1",
                }}
              >
                <label>Address line 2</label>

                <input
                  type="text"
                  value={form.addressLine2}
                  onChange={(event) =>
                    handleChange(
                      "addressLine2",
                      event.target.value
                    )
                  }
                />
              </div>

              {/* LANDMARK */}

              <div>
                <label>Landmark</label>

                <input
                  type="text"
                  value={form.landmark}
                  onChange={(event) =>
                    handleChange(
                      "landmark",
                      event.target.value
                    )
                  }
                />
              </div>

              {/* CITY */}

              <div>
                <label>City</label>

                <input
                  type="text"
                  value={form.city}
                  onChange={(event) =>
                    handleChange(
                      "city",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

              {/* STATE */}

              <div>
                <label>State</label>

                <input
                  type="text"
                  value={form.state}
                  onChange={(event) =>
                    handleChange(
                      "state",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

              {/* POSTAL CODE */}

              <div>
                <label>Postal code</label>

                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(event) =>
                    handleChange(
                      "postalCode",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

              {/* COUNTRY */}

              <div>
                <label>Country</label>

                <input
                  type="text"
                  value={form.country}
                  onChange={(event) =>
                    handleChange(
                      "country",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

              {/* COUNTRY CODE */}

              <div>
                <label>Country code</label>

                <input
                  type="text"
                  value={form.countryCode}
                  onChange={(event) =>
                    handleChange(
                      "countryCode",
                      event.target.value.toUpperCase()
                    )
                  }
                  maxLength={2}
                  required
                />
              </div>
            </div>

            {/* DEFAULT ADDRESS */}

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginTop: "20px",
              }}
            >
              <input
                type="checkbox"
                checked={form.defaultAddress}
                onChange={(event) =>
                  handleChange(
                    "defaultAddress",
                    event.target.checked
                  )
                }
              />

              Make this my default address
            </label>

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={
                isAddingAddress ||
                isUpdatingAddress
              }
              style={{
                marginTop: "25px",
              }}
            >
              {isAddingAddress ||
              isUpdatingAddress
                ? "Saving..."
                : editingAddressId !== null
                ? "Update address"
                : "Save address"}
            </button>
          </form>
        </section>
      )}

      {/* =================================================
          EMPTY STATE
      ================================================= */}

      {addresses.length === 0 && !showForm && (
        <section
          style={{
            border: "1px solid #ddd",
            padding: "60px 30px",
            textAlign: "center",
          }}
        >
          <h2>No saved addresses</h2>

          <p>
            Add a delivery address to make checkout
            faster.
          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
          >
            Add your first address
          </button>
        </section>
      )}

      {/* =================================================
          ADDRESS LIST
      ================================================= */}

      {addresses.length > 0 && (
        <section>
          <h2
            style={{
              marginBottom: "20px",
            }}
          >
            Saved addresses
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "20px",
            }}
          >
            {addresses.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSetDefault={handleSetDefault}
                isDeleting={isDeletingAddress}
                isSettingDefault={
                  isSettingDefault
                }
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

// =====================================================
// ADDRESS CARD
// =====================================================

interface AddressCardProps {
  address: Address;

  onEdit: (address: Address) => void;

  onDelete: (
    addressId: number
  ) => Promise<void>;

  onSetDefault: (
    addressId: number
  ) => Promise<void>;

  isDeleting: boolean;

  isSettingDefault: boolean;
}

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting,
  isSettingDefault,
}: AddressCardProps) {
  return (
    <article
      style={{
        border: address.defaultAddress
          ? "2px solid #111"
          : "1px solid #ddd",
        padding: "25px",
      }}
    >
      {/* HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "15px",
          marginBottom: "20px",
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              marginBottom: "5px",
            }}
          >
            {address.fullName}
          </h3>

          <span
            style={{
              fontSize: "13px",
              color: "#777",
            }}
          >
            {address.addressType}
          </span>
        </div>

        {address.defaultAddress && (
          <strong
            style={{
              fontSize: "12px",
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            Default
          </strong>
        )}
      </div>

      {/* ADDRESS */}

      <div
        style={{
          lineHeight: 1.7,
          marginBottom: "20px",
        }}
      >
        <p>{address.addressLine1}</p>

        {address.addressLine2 && (
          <p>{address.addressLine2}</p>
        )}

        {address.landmark && (
          <p>
            <strong>Landmark:</strong>{" "}
            {address.landmark}
          </p>
        )}

        <p>
          {address.city}, {address.state}{" "}
          {address.postalCode}
        </p>

        <p>
          {address.country}
        </p>

        <p>
          Phone: {address.phoneNumber}
        </p>
      </div>

      {/* ACTIONS */}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <button
          type="button"
          onClick={() => onEdit(address)}
        >
          Edit
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={() =>
            onDelete(address.id)
          }
        >
          {isDeleting
            ? "Deleting..."
            : "Delete"}
        </button>

        {!address.defaultAddress && (
          <button
            type="button"
            disabled={isSettingDefault}
            onClick={() =>
              onSetDefault(address.id)
            }
          >
            {isSettingDefault
              ? "Setting..."
              : "Make default"}
          </button>
        )}
      </div>
    </article>
  );
}