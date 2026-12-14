"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";
import { AGE_GROUPS, formatINR, parseAgeGroups } from "@/lib/format";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  materialCare: string;
  price: number;
  compareAtPrice: number | null;
  gender: "BOYS" | "GIRLS" | "UNISEX";
  ageGroups: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
  categoryId: string;
  category: { id: string; name: string };
  images: { id?: string; url: string; alt: string }[];
  variants: {
    id?: string;
    size: string;
    colorName: string;
    colorHex: string;
    sku: string;
    stock: number;
  }[];
  collections: { collectionId: string }[];
}

interface AdminProductsProps {
  products: AdminProduct[];
  categories: { id: string; name: string; slug: string }[];
  collections: { id: string; name: string; slug: string }[];
  onRefresh: () => void;
  toast: (t: string, type?: "success" | "error" | "info") => void;
}

export function AdminProducts({
  products,
  categories,
  collections,
  onRefresh,
  toast,
}: AdminProductsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [materialCare, setMaterialCare] = useState("100% GOTS Organic Cotton · Cold gentle wash");
  const [price, setPrice] = useState("1699");
  const [compareAtPrice, setCompareAtPrice] = useState("2199");
  const [gender, setGender] = useState<"BOYS" | "GIRLS" | "UNISEX">("UNISEX");
  const [ageGroups, setAgeGroups] = useState<string[]>(["2-4 Years", "4-6 Years"]);
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [collectionIds, setCollectionIds] = useState<string[]>([]);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(true);
  const [images, setImages] = useState<{ url: string; alt: string }[]>([
    { url: "/images/collection-essentials.jpg", alt: "LOOMCUB product" },
  ]);
  const [variants, setVariants] = useState<
    { size: string; colorName: string; colorHex: string; sku: string; stock: number }[]
  >([
    { size: "2-3Y", colorName: "Oatmeal", colorHex: "#DFD5C6", sku: "LC-NEW-001", stock: 12 },
  ]);

  // Quick Category / Collection creation
  const [newCatName, setNewCatName] = useState("");

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setShortDescription("");
    setDescription("");
    setMaterialCare("100% GOTS Organic Cotton · Machine wash cold");
    setPrice("1699");
    setCompareAtPrice("2099");
    setGender("UNISEX");
    setAgeGroups(["2-4 Years", "4-6 Years"]);
    setCategoryId(categories[0]?.id || "");
    setCollectionIds([]);
    setIsNewArrival(true);
    setIsBestSeller(false);
    setIsFeatured(true);
    setImages([{ url: "/images/collection-essentials.jpg", alt: "LOOMCUB piece" }]);
    setVariants([
      { size: "2-3Y", colorName: "Oatmeal", colorHex: "#DFD5C6", sku: `LC-${Date.now().toString().slice(-5)}`, stock: 10 },
    ]);
    setModalOpen(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    setMaterialCare(p.materialCare);
    setPrice(String(p.price));
    setCompareAtPrice(p.compareAtPrice ? String(p.compareAtPrice) : "");
    setGender(p.gender);
    setAgeGroups(parseAgeGroups(p.ageGroups));
    setCategoryId(p.categoryId);
    setCollectionIds(p.collections.map((c) => c.collectionId));
    setIsNewArrival(p.isNewArrival);
    setIsBestSeller(p.isBestSeller);
    setIsFeatured(p.isFeatured);
    setImages(p.images.map((i) => ({ url: i.url, alt: i.alt })));
    setVariants(
      p.variants.map((v) => ({
        size: v.size,
        colorName: v.colorName,
        colorHex: v.colorHex,
        sku: v.sku,
        stock: v.stock,
      }))
    );
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setImages((prev) => [...prev, { url: data.url, alt: name || "LOOMCUB product" }]);
      toast(`Image uploaded (${data.provider})`);
    } else {
      toast(data.error || "Upload failed", "error");
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const generatedSlug =
        slug.trim() ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

      const payload = {
        name,
        slug: generatedSlug,
        shortDescription,
        description,
        materialCare,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        gender,
        ageGroups,
        categoryId,
        collectionIds,
        isNewArrival,
        isBestSeller,
        isFeatured,
        isActive: true,
        images: images.filter((i) => i.url.trim()),
        variants,
      };

      const res = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to save product", "error");
        return;
      }
      toast(editingId ? "Product updated" : "Product created");
      setModalOpen(false);
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Product deleted", "info");
      onRefresh();
    }
  };

  const handleToggleFlag = async (p: AdminProduct, field: "isNewArrival" | "isBestSeller" | "isFeatured") => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !p[field] }),
    });
    if (res.ok) {
      toast("Updated product badge");
      onRefresh();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_category",
        name: newCatName.trim(),
        slug: newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      }),
    });
    if (res.ok) {
      setNewCatName("");
      toast("Category added");
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-medium">Products & Inventory ({products.length})</h2>
          <p className="text-xs text-[#686159]">Manage garments, variants, sizes, colors, and stock levels.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleCreateCategory} className="flex gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category..."
              className="px-3.5 py-2 rounded-full bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-full border border-[#1C1A18] text-xs font-medium">
              + Category
            </button>
          </form>
          <button
            onClick={openCreate}
            className="px-5 py-2.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-3xl bg-[#F3EDE3]/60 border border-[#E6DDD0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#D3C7B6] text-[#686159] uppercase text-[11px] tracking-wider bg-[#F3EDE3]">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Flags</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD0]">
              {products.map((p) => {
                const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                return (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]?.url || "/images/collection-essentials.jpg"}
                          alt={p.name}
                          className="w-10 h-13 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-[11px] text-[#686159]">{p.gender} · {p.variants.length} variants</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#686159]">{p.category?.name}</td>
                    <td className="py-3 px-4 font-semibold">{formatINR(p.price)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${totalStock > 10 ? "bg-[#EEF1EC] text-[#4F624A]" : "bg-[#F5EBE7] text-[#B8735B]"}`}>
                        {totalStock} units
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        <button
                          onClick={() => handleToggleFlag(p, "isNewArrival")}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${p.isNewArrival ? "bg-[#1C1A18] text-[#FAF7F2]" : "bg-[#E6DDD0] text-[#686159]"}`}
                        >
                          New
                        </button>
                        <button
                          onClick={() => handleToggleFlag(p, "isBestSeller")}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${p.isBestSeller ? "bg-[#7D8E78] text-[#FAF7F2]" : "bg-[#E6DDD0] text-[#686159]"}`}
                        >
                          Best Seller
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 rounded-full hover:bg-[#E6DDD0]"
                        aria-label="Edit product"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-2 rounded-full hover:bg-[#F5EBE7] text-[#B8735B]"
                        aria-label="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1A18]/55 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#FAF7F2] border border-[#E6DDD0] rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6DDD0] pb-4">
              <h3 className="font-serif text-3xl font-medium">
                {editingId ? "Edit Product" : "Add New Product"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-2 rounded-full hover:bg-[#F3EDE3]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingId) {
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Slug *</label>
                <input
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Price (₹) *</label>
                <input
                  required
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Original (₹)</label>
                <input
                  type="number"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "BOYS" | "GIRLS" | "UNISEX")}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                >
                  <option value="BOYS">Boys</option>
                  <option value="GIRLS">Girls</option>
                  <option value="UNISEX">Unisex</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Short Description *</label>
              <input
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1">Material & Care *</label>
                <textarea
                  required
                  rows={3}
                  value={materialCare}
                  onChange={(e) => setMaterialCare(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
                />
              </div>
            </div>

            {/* Age Groups & Collections */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">Age Groups</label>
                <div className="flex flex-wrap gap-1.5">
                  {AGE_GROUPS.map((age) => {
                    const active = ageGroups.includes(age);
                    return (
                      <button
                        type="button"
                        key={age}
                        onClick={() =>
                          setAgeGroups((prev) => (active ? prev.filter((a) => a !== age) : [...prev, age]))
                        }
                        className={`px-2.5 py-1 rounded-full text-xs border ${
                          active ? "bg-[#1C1A18] text-[#FAF7F2] border-[#1C1A18]" : "border-[#D3C7B6]"
                        }`}
                      >
                        {age}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">Collections</label>
                <div className="flex flex-wrap gap-1.5">
                  {collections.map((col) => {
                    const active = collectionIds.includes(col.id);
                    return (
                      <button
                        type="button"
                        key={col.id}
                        onClick={() =>
                          setCollectionIds((prev) =>
                            active ? prev.filter((id) => id !== col.id) : [...prev, col.id]
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-xs border ${
                          active ? "bg-[#7D8E78] text-[#FAF7F2] border-[#7D8E78]" : "border-[#D3C7B6]"
                        }`}
                      >
                        {col.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#686159]">Product Images</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#1C1A18] text-xs font-medium cursor-pointer hover:bg-[#F3EDE3]">
                  <Upload className="w-3.5 h-3.5" /> Upload Image
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              {images.map((img, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    value={img.url}
                    onChange={(e) => {
                      const next = [...images];
                      next[i].url = e.target.value;
                      setImages(next);
                    }}
                    placeholder="/images/..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
                  />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="p-2 text-[#B8735B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setImages((prev) => [...prev, { url: "", alt: name || "LOOMCUB" }])}
                className="text-xs underline text-[#686159]"
              >
                + Add another image URL
              </button>
            </div>

            {/* Variants Matrix */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#686159]">Variants (Size, Color, SKU, Stock)</label>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      {
                        size: "3-4Y",
                        colorName: "Sage",
                        colorHex: "#8B9A86",
                        sku: `LC-${Date.now().toString().slice(-5)}-${prev.length}`,
                        stock: 10,
                      },
                    ])
                  }
                  className="text-xs font-semibold underline"
                >
                  + Add Variant
                </button>
              </div>
              <div className="space-y-2">
                {variants.map((v, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      value={v.size}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i].size = e.target.value;
                        setVariants(next);
                      }}
                      placeholder="Size"
                      className="col-span-2 px-2.5 py-2 rounded-lg bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
                    />
                    <input
                      value={v.colorName}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i].colorName = e.target.value;
                        setVariants(next);
                      }}
                      placeholder="Color"
                      className="col-span-3 px-2.5 py-2 rounded-lg bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
                    />
                    <input
                      value={v.colorHex}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i].colorHex = e.target.value;
                        setVariants(next);
                      }}
                      placeholder="#Hex"
                      className="col-span-2 px-2.5 py-2 rounded-lg bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
                    />
                    <input
                      value={v.sku}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i].sku = e.target.value;
                        setVariants(next);
                      }}
                      placeholder="SKU"
                      className="col-span-3 px-2.5 py-2 rounded-lg bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
                    />
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => {
                        const next = [...variants];
                        next[i].stock = Number(e.target.value);
                        setVariants(next);
                      }}
                      placeholder="Qty"
                      className="col-span-1 px-2 py-2 rounded-lg bg-[#F3EDE3] border border-[#D3C7B6] text-xs"
                    />
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))}
                        className="col-span-1 text-[#B8735B]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} /> New Arrival
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} /> Best Seller
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Featured
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#E6DDD0]">
              <button type="button" onClick={() => setModalOpen(false)} className="px-6 py-2.5 rounded-full border border-[#D3C7B6] text-xs uppercase font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-7 py-2.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs uppercase font-semibold">
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
