import { useState } from "react";
import {
  AlertCircle,
  Check,
  Edit2,
  FolderTree,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";

import { useCategories } from "../../hooks/useCategories";
import type { Category } from "../../types/category";

import "../../styles/adminCategories.css";
import "../../styles/adminProducts.css";
import "../../styles/adminProductForm.css";

export default function AdminCategoriesPage() {
  const {
    categories,
    isLoading,
    isError,
    createCategory,
    isCreating,
    updateCategory,
    isUpdating,
    deleteCategory,
  } = useCategories();

  // =====================================================
  // FORM & EDIT STATE
  // =====================================================

  const [editingCategory, setEditingCategory] = useState<Category | null>(
    null
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const isSubmitting = isCreating || isUpdating;

  const resetForm = () => {
    setName("");
    setDescription("");
    setFieldError("");
    setFormError("");
    setEditingCategory(null);
  };

  // =====================================================
  // EDIT HANDLER
  // =====================================================

  const handleStartEdit = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || "");
    setFieldError("");
    setFormError("");
    setSuccessMessage("");
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // =====================================================
  // SUBMIT HANDLER
  // =====================================================

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError("");
    setFormError("");
    setSuccessMessage("");

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setFieldError("Category name is required.");
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory({
          categoryId: editingCategory.id,
          data: {
            name: trimmedName,
            description: trimmedDescription,
          },
        });
        setSuccessMessage(`Category "${trimmedName}" updated successfully.`);
      } else {
        await createCategory({
          name: trimmedName,
          description: trimmedDescription,
        });
        setSuccessMessage(`Category "${trimmedName}" created successfully.`);
      }

      resetForm();
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      console.error("Category save failed:", err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.errors ||
        `Unable to ${editingCategory ? "update" : "create"} category. Please try again.`;
      setFormError(message);
    }
  };

  // =====================================================
  // DELETE HANDLER
  // =====================================================

  const handleDelete = async (categoryId: number, categoryName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${categoryName}"? Any products assigned to this category may need to be updated.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(categoryId);
      setFormError("");
      await deleteCategory(categoryId);

      if (editingCategory?.id === categoryId) {
        resetForm();
      }

      setSuccessMessage(`Category "${categoryName}" deleted successfully.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      console.error("Category deletion failed:", err);
      const message =
        err?.response?.data?.message ||
        "Unable to delete this category because it may be in use by existing products.";
      alert(message);
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // LOADING STATE
  // =====================================================

  if (isLoading) {
    return (
      <main className="admin-categories-page">
        <div className="admin-categories-container">
          <header className="admin-categories-header">
            <div>
              <p className="admin-categories-eyebrow">ADMIN / CATALOGUE</p>
              <h1>Categories</h1>
              <p className="admin-categories-description">
                Organize your product catalogue into clear collections.
              </p>
            </div>
          </header>

          <div className="admin-state-box">
            <div className="admin-state-spinner" />
            <h3>Loading categories...</h3>
            <p>Fetching active collections from the server.</p>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // ERROR STATE
  // =====================================================

  if (isError) {
    return (
      <main className="admin-categories-page">
        <div className="admin-categories-container">
          <header className="admin-categories-header">
            <div>
              <p className="admin-categories-eyebrow">ADMIN / CATALOGUE</p>
              <h1>Categories</h1>
            </div>
          </header>

          <div className="admin-state-box">
            <AlertCircle
              size={36}
              style={{ color: "#c92a2a", margin: "0 auto 16px" }}
            />
            <h3>Unable to load categories</h3>
            <p>
              An error occurred while communicating with the category service.
              Please check your connection and retry.
            </p>
            <button
              type="button"
              className="admin-clear-search-btn"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-categories-page">
      <div className="admin-categories-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="admin-categories-header">
          <div>
            <p className="admin-categories-eyebrow">ADMIN / CATALOGUE</p>
            <div className="admin-categories-title-row">
              <h1>Categories</h1>
              <span className="admin-categories-count-badge">
                {categories.length}{" "}
                {categories.length === 1 ? "collection" : "collections"}
              </span>
            </div>
            <p className="admin-categories-description">
              Organize your product catalogue into clear collections.
            </p>
          </div>
        </header>

        {/* Success Alert Banner */}
        {successMessage && (
          <div
            className="admin-form-alert"
            style={{
              background: "#f0fdf4",
              borderColor: "#bbf7d0",
              color: "#15803d",
            }}
          >
            <Check size={18} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* =================================================
            MAIN CONTENT (SPLIT: FORM & LIST)
        ================================================= */}

        <div className="admin-categories-grid">

          {/* ===============================================
              1. CREATE / EDIT FORM PANEL
          =============================================== */}

          <aside className="admin-category-form-panel">
            <div className="admin-category-form-header">
              <h2>{editingCategory ? "Edit category" : "Add category"}</h2>
              <p>
                {editingCategory
                  ? `Editing ID #${editingCategory.id}`
                  : "Create a new department or collection"}
              </p>
            </div>

            {formError && (
              <div
                className="admin-form-alert error"
                style={{ marginBottom: "16px", padding: "12px 14px" }}
              >
                <AlertCircle size={16} />
                <span style={{ fontSize: "13px" }}>{formError}</span>
              </div>
            )}

            <form
              className="admin-category-form"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* Category Name */}
              <div className="admin-form-group">
                <label htmlFor="category-name">
                  Category Name <span className="required">*</span>
                </label>
                <input
                  id="category-name"
                  type="text"
                  className={`admin-form-input ${
                    fieldError ? "has-error" : ""
                  }`}
                  placeholder="e.g. Living Room, Drinkware"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldError) setFieldError("");
                  }}
                  disabled={isSubmitting}
                  maxLength={100}
                  required
                />
                {fieldError && (
                  <span className="admin-field-error">{fieldError}</span>
                )}
              </div>

              {/* Description */}
              <div className="admin-form-group">
                <label htmlFor="category-description">Description</label>
                <textarea
                  id="category-description"
                  className="admin-form-textarea"
                  placeholder="Brief description of products in this collection..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                  rows={3}
                  maxLength={500}
                />
                <span className="admin-field-hint">
                  {description.length}/500 characters
                </span>
              </div>

              {/* Action Buttons */}
              <div className="admin-category-form-actions">
                <button
                  type="submit"
                  className="admin-btn-category-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={14} className="admin-spin" />
                      Saving...
                    </>
                  ) : editingCategory ? (
                    "Update category"
                  ) : (
                    <>
                      <Plus size={15} />
                      Create category
                    </>
                  )}
                </button>

                {editingCategory && (
                  <button
                    type="button"
                    className="admin-btn-category-cancel"
                    onClick={resetForm}
                    disabled={isSubmitting}
                  >
                    <X size={14} />
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </aside>

          {/* ===============================================
              2. CATEGORIES TABLE / LIST PANEL
          =============================================== */}

          <section className="admin-category-list-panel">
            <div className="admin-category-list-header">
              <h2>All categories ({categories.length})</h2>
            </div>

            {categories.length === 0 ? (
              <div className="admin-state-box" style={{ border: "none" }}>
                <FolderTree
                  size={36}
                  style={{ color: "#888", margin: "0 auto 12px" }}
                />
                <h3>No categories yet</h3>
                <p>
                  Get started by creating your first product category in the form
                  on the left.
                </p>
              </div>
            ) : (
              <div className="admin-table-scroll">
                <table className="admin-categories-table">
                  <thead>
                    <tr>
                      <th style={{ width: "60px" }}>ID</th>
                      <th style={{ width: "35%" }}>Name</th>
                      <th>Description</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => {
                      const isDeletingThis = deletingId === category.id;
                      const isCurrentlyEditing =
                        editingCategory?.id === category.id;

                      return (
                        <tr
                          key={category.id}
                          style={{
                            background: isCurrentlyEditing
                              ? "#fafaf8"
                              : "transparent",
                          }}
                        >
                          {/* ID */}
                          <td style={{ color: "#888", fontSize: "13px" }}>
                            #{category.id}
                          </td>

                          {/* Name */}
                          <td>
                            <div className="admin-category-name-cell">
                              <div className="admin-category-icon-box">
                                <FolderTree size={16} />
                              </div>
                              <span className="admin-category-name-text">
                                {category.name}
                              </span>
                            </div>
                          </td>

                          {/* Description */}
                          <td>
                            <div className="admin-category-desc-text">
                              {category.description || "—"}
                            </div>
                          </td>

                          {/* Actions */}
                          <td>
                            <div className="admin-actions">
                              <button
                                type="button"
                                className="admin-btn-action"
                                onClick={() => handleStartEdit(category)}
                                disabled={isSubmitting}
                                aria-label={`Edit ${category.name}`}
                              >
                                <Edit2 size={13} />
                                Edit
                              </button>

                              <button
                                type="button"
                                className="admin-btn-action admin-btn-delete"
                                onClick={() =>
                                  handleDelete(category.id, category.name)
                                }
                                disabled={isDeletingThis || isSubmitting}
                                aria-label={`Delete ${category.name}`}
                              >
                                <Trash2 size={13} />
                                {isDeletingThis ? "Deleting..." : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

        </div>
      </div>
    </main>
  );
}