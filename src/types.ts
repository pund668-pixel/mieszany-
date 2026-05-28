export interface MenuItem {
  id: string;
  name: string;
  namePl: string;
  description: string;
  descriptionPl: string;
  price: number;
  category: string;
  image: string;
  isPopular: boolean;
  isSpicy: boolean;
  options?: {
    name: string;
    choices: { name: string; extraPrice: number }[];
  }[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  selectedSize?: string;
  selectedOptions?: { name: string; extraPrice: number }[];
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: {
    menuItemId: string;
    name: string;
    namePl: string;
    quantity: number;
    price: number;
    selectedSize?: string;
    selectedOptions?: { name: string; extraPrice: number }[];
  }[];
  summary: {
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
  };
  type: 'delivery' | 'pickup' | 'dine-in';
  status: 'pending' | 'preparing' | 'on_the_way' | 'delivered' | 'completed' | 'cancelled';
  address?: string;
  deliveryInstructions?: string;
  paymentMethod: 'cod' | 'card' | 'blik' | 'apple_google_pay' | 'transfer';
  createdAt: string;
}

export interface TableReservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
  descriptionPl: string;
}

export interface DashboardStats {
  totalSales: number;
  ordersCount: number;
  reservationsCount: number;
  salesData: { date: string; amount: number }[];
}

export interface Review {
  id: string;
  dishId: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}
