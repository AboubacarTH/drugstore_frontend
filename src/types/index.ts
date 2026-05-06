export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'pharmacist' | 'cashier';
  phone?: string;
  is_active: boolean;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  products_count?: number;
}

export interface Supplier {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  contact_person?: string;
  is_active: boolean;
  products_count?: number;
}

export interface Product {
  id: number;
  name: string;
  generic_name?: string;
  barcode?: string;
  description?: string;
  category_id: number;
  supplier_id?: number;
  category?: Category;
  supplier?: Supplier;
  price: number;
  cost_price?: number;
  stock_quantity: number;
  reorder_level: number;
  unit: string;
  requires_prescription: boolean;
  expiry_date?: string;
  image?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product?: Product;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  user?: User;
  customer_name?: string;
  customer_phone?: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method: 'cash' | 'card' | 'insurance';
  payment_status: 'pending' | 'paid' | 'refunded';
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  notes?: string;
  items?: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface DashboardStats {
  total_products: number;
  low_stock_count: number;
  today_sales: number;
  today_orders: number;
  total_orders: number;
  monthly_revenue: number;
  total_users: number;
  expiring_soon: number;
  revenue_by_day: Array<{ date: string; revenue: number; orders: number }>;
  top_products: Array<{ name: string; total_sold: number; revenue: number }>;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
