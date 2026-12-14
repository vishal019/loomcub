"use client";

import React, { useState, useEffect, useCallback } from "react";
import { LayoutDashboard, Package, ShoppingCart, Megaphone, Users, RefreshCw } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { AdminOverview } from "./AdminOverview";
import { AdminProducts } from "./AdminProducts";
import { AdminOrders } from "./AdminOrders";
import { AdminMarketing, AdminCustomers } from "./AdminMarketing";

export function AdminDashboardClient() {
  const { toast } = useStore();
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "marketing" | "customers">("overview");
  const [loading, setLoading] = useState(true);

  const [statsData, setStatsData] = useState<React.ComponentProps<typeof AdminOverview> | null>(null);
  const [productsData, setProductsData] = useState<{
    products: React.ComponentProps<typeof AdminProducts>["products"];
    categories: React.ComponentProps<typeof AdminProducts>["categories"];
    collections: React.ComponentProps<typeof AdminProducts>["collections"];
  }>({ products: [], categories: [], collections: [] });
  const [ordersData, setOrdersData] = useState<{
    orders: React.ComponentProps<typeof AdminOrders>["orders"];
    returns: React.ComponentProps<typeof AdminOrders>["returns"];
  }>({ orders: [], returns: [] });
  const [marketingData, setMarketingData] = useState<{
    coupons: React.ComponentProps<typeof AdminMarketing>["coupons"];
    banners: React.ComponentProps<typeof AdminMarketing>["banners"];
    subscribers: React.ComponentProps<typeof AdminMarketing>["subscribers"];
  }>({ coupons: [], banners: [], subscribers: [] });
  const [customers, setCustomers] = useState<React.ComponentProps<typeof AdminCustomers>["customers"]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, pRes, oRes, mRes, cRes] = await Promise.all([
        fetch("/api/admin/stats", { cache: "no-store" }),
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/orders", { cache: "no-store" }),
        fetch("/api/admin/marketing", { cache: "no-store" }),
        fetch("/api/admin/customers", { cache: "no-store" }),
      ]);
      if (sRes.ok) setStatsData(await sRes.json());
      if (pRes.ok) setProductsData(await pRes.json());
      if (oRes.ok) setOrdersData(await oRes.json());
      if (mRes.ok) setMarketingData(await mRes.json());
      if (cRes.ok) {
        const cd = await cRes.json();
        setCustomers(cd.customers || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders & Returns", icon: ShoppingCart },
    { id: "marketing", label: "Marketing", icon: Megaphone },
    { id: "customers", label: "Customers", icon: Users },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="border-b border-[#E6DDD0] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            Protected Operations Console
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">LOOMCUB Admin Studio</h1>
        </div>
        <button
          onClick={loadAll}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D3C7B6] text-xs font-semibold uppercase tracking-wider hover:border-[#1C1A18] self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Sync Data
        </button>
      </div>

      {/* Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#E6DDD0]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                active ? "bg-[#1C1A18] text-[#FAF7F2]" : "bg-[#F3EDE3] text-[#1C1A18] hover:bg-[#E6DDD0]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading && !statsData ? (
        <div className="py-16 text-center text-sm text-[#686159]">Loading LOOMCUB Admin Studio...</div>
      ) : (
        <>
          {tab === "overview" && statsData && <AdminOverview {...statsData} />}
          {tab === "products" && (
            <AdminProducts
              products={productsData.products}
              categories={productsData.categories}
              collections={productsData.collections}
              onRefresh={loadAll}
              toast={toast}
            />
          )}
          {tab === "orders" && (
            <AdminOrders
              orders={ordersData.orders}
              returns={ordersData.returns}
              onRefresh={loadAll}
              toast={toast}
            />
          )}
          {tab === "marketing" && (
            <AdminMarketing
              coupons={marketingData.coupons}
              banners={marketingData.banners}
              subscribers={marketingData.subscribers}
              onRefresh={loadAll}
              toast={toast}
            />
          )}
          {tab === "customers" && (
            <AdminCustomers customers={customers} onRefresh={loadAll} toast={toast} />
          )}
        </>
      )}
    </div>
  );
}
