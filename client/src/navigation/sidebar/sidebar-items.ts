import {
  LayoutDashboard,
  ShieldCheck,
  BarChart3,
  Package,
  ShoppingCart,
  Users,
  Star,
  FolderTree,
  Settings,
  FileText,
  TrendingUp,
  Boxes,
  type LucideIcon,
} from "lucide-react";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavMainItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  subItems?: NavSubItem[];
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Dashboard",
    items: [
      {
        title: "Overview",
        url: "/admin",
        icon: LayoutDashboard,
      },
      {
        title: "Analytics",
        url: "/admin/analytics",
        icon: TrendingUp,
      },
    ],
  },
  {
    id: 2,
    label: "Catalog Management",
    items: [
      {
        title: "Products",
        url: "/admin/products",
        icon: Package,
        subItems: [
          {
            title: "All Products",
            url: "/admin/products",
          },
          {
            title: "Add Product",
            url: "/admin/products/new",
          },
          {
            title: "Inventory",
            url: "/admin/products/inventory",
          },
        ],
      },
      {
        title: "Categories",
        url: "/admin/categories",
        icon: FolderTree,
        subItems: [
          {
            title: "All Categories",
            url: "/admin/categories",
          },
          {
            title: "Category Tree",
            url: "/admin/categories/tree",
          },
        ],
      },
    ],
  },
  {
    id: 3,
    label: "Sales Management",
    items: [
      {
        title: "Orders",
        url: "/admin/orders",
        icon: ShoppingCart,
        subItems: [
          {
            title: "All Orders",
            url: "/admin/orders",
          },
          {
            title: "Pending Orders",
            url: "/admin/orders/pending",
          },
          {
            title: "Shipped Orders",
            url: "/admin/orders/shipped",
          },
          {
            title: "Delivered Orders",
            url: "/admin/orders/delivered",
          },
        ],
      },
      {
        title: "Reviews",
        url: "/admin/reviews",
        icon: Star,
        subItems: [
          {
            title: "All Reviews",
            url: "/admin/reviews",
          },
          {
            title: "Pending Approval",
            url: "/admin/reviews/pending",
          },
        ],
      },
    ],
  },
  {
    id: 4,
    label: "User Management",
    items: [
      {
        title: "Users",
        url: "/admin/users",
        icon: Users,
        subItems: [
          {
            title: "All Users",
            url: "/admin/users",
          },
          {
            title: "Customers",
            url: "/admin/users/customers",
          },
          {
            title: "Sellers",
            url: "/admin/users/sellers",
          },
          {
            title: "Admins",
            url: "/admin/users/admins",
          },
        ],
      },
      {
        title: "Permissions",
        url: "/admin/permissions",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: 5,
    label: "Reports",
    items: [
      {
        title: "Sales Reports",
        url: "/admin/reports/sales",
        icon: BarChart3,
      },
      {
        title: "User Reports",
        url: "/admin/reports/users",
        icon: FileText,
      },
      {
        title: "Inventory Reports",
        url: "/admin/reports/inventory",
        icon: Boxes,
      },
    ],
  },
  {
    id: 6,
    label: "Settings",
    items: [
      {
        title: "General Settings",
        url: "/admin/settings",
        icon: Settings,
        subItems: [
          {
            title: "Store Settings",
            url: "/admin/settings/store",
          },
          {
            title: "Payment Settings",
            url: "/admin/settings/payment",
          },
          {
            title: "Shipping Settings",
            url: "/admin/settings/shipping",
          },
          {
            title: "Tax Settings",
            url: "/admin/settings/tax",
          },
        ],
      },
    ],
  },
];

// Customer/Shop navigation items
export const customerSidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Shop",
    items: [
      {
        title: "Browse Products",
        url: "/shop",
        icon: Package,
      },
      {
        title: "Categories",
        url: "/shop/categories",
        icon: FolderTree,
      },
    ],
  },
  {
    id: 2,
    label: "My Account",
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "My Orders",
        url: "/dashboard/orders",
        icon: ShoppingCart,
      },
      {
        title: "My Reviews",
        url: "/dashboard/reviews",
        icon: Star,
      },
      {
        title: "Profile",
        url: "/dashboard/profile",
        icon: Users,
      },
    ],
  },
];
