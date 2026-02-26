export interface Customer {
  id: number;
  name: string;
  contact_person: string;
  phone: string;
  email: string;
  city: string;
  country: string;
  created_at: string;
}

export interface Product {
  id: number;
  category: string;
  model: string;
  cost_price: number;
  selling_price: number;
  stock: number;
  specifications: string;
  created_at: string;
}

export interface Quotation {
  id: number;
  customer_id: number;
  customer_name: string;
  status: 'Draft' | 'Sent' | 'Approved' | 'Rejected';
  total_amount: number;
  total_profit: number;
  created_at: string;
}

export interface QuotationItem {
  id: number;
  quotation_id: number;
  product_id: number;
  product_model: string;
  product_category: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  subtotal: number;
  profit: number;
}

export interface QuotationDetail extends Quotation {
  customer_email: string;
  customer_phone: string;
  customer_city: string;
  customer_country: string;
  items: QuotationItem[];
}

export interface DashboardStats {
  totalSales: number;
  totalQuotations: number;
  topCustomers: { name: string; total: number }[];
  topProducts: { model: string; total_qty: number }[];
  salesByMonth: { month: string; total: number }[];
}
