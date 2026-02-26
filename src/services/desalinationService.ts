import { Customer, Product, Quotation, QuotationDetail, DashboardStats } from "../types";

const API_BASE = "/api";

export const DesalinationService = {
  // Customers
  async getCustomers(): Promise<Customer[]> {
    const res = await fetch(`${API_BASE}/customers`);
    return res.json();
  },
  async createCustomer(customer: Omit<Customer, "id" | "created_at">): Promise<{ id: number }> {
    const res = await fetch(`${API_BASE}/customers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(customer),
    });
    return res.json();
  },
  async updateCustomer(id: number, customer: Partial<Customer>): Promise<void> {
    await fetch(`${API_BASE}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(customer),
    });
  },
  async deleteCustomer(id: number): Promise<void> {
    await fetch(`${API_BASE}/customers/${id}`, { method: "DELETE" });
  },

  // Products
  async getProducts(): Promise<Product[]> {
    const res = await fetch(`${API_BASE}/products`);
    return res.json();
  },
  async createProduct(product: Omit<Product, "id" | "created_at">): Promise<{ id: number }> {
    const res = await fetch(`${API_BASE}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
    return res.json();
  },
  async updateProduct(id: number, product: Partial<Product>): Promise<void> {
    await fetch(`${API_BASE}/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
  },
  async deleteProduct(id: number): Promise<void> {
    await fetch(`${API_BASE}/products/${id}`, { method: "DELETE" });
  },

  // Quotations
  async getQuotations(): Promise<Quotation[]> {
    const res = await fetch(`${API_BASE}/quotations`);
    return res.json();
  },
  async getQuotation(id: number): Promise<QuotationDetail> {
    const res = await fetch(`${API_BASE}/quotations/${id}`);
    return res.json();
  },
  async createQuotation(customer_id: number, items: { product_id: number; quantity: number }[]): Promise<{ id: number }> {
    const res = await fetch(`${API_BASE}/quotations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer_id, items }),
    });
    return res.json();
  },
  async updateQuotationStatus(id: number, status: Quotation["status"]): Promise<void> {
    await fetch(`${API_BASE}/quotations/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  },

  // Stats
  async getStats(): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/stats`);
    return res.json();
  },
};
