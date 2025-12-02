"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Users, Package, BarChart3, Store, Settings } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="mb-16 text-center">
          <h1 className="text-foreground mb-4 text-4xl font-bold md:text-6xl">Electronics E-commerce</h1>
          <p className="text-muted-foreground mb-8 text-xl">
            Comprehensive e-commerce platform for electronics and gadgets
          </p>

          {/* Feature Icons */}
          <div className="flex flex-wrap justify-center gap-4">
            <Card className="flex h-28 w-28 flex-col items-center justify-center">
              <Package className="text-primary mb-2 h-8 w-8" />
              <p className="text-center text-xs font-medium">Product Management</p>
            </Card>
            <Card className="flex h-28 w-28 flex-col items-center justify-center">
              <Users className="text-primary mb-2 h-8 w-8" />
              <p className="text-center text-xs font-medium">User Management</p>
            </Card>
            <Card className="flex h-28 w-28 flex-col items-center justify-center">
              <ShoppingCart className="text-primary mb-2 h-8 w-8" />
              <p className="text-center text-xs font-medium">Order Processing</p>
            </Card>
            <Card className="flex h-28 w-28 flex-col items-center justify-center">
              <BarChart3 className="text-primary mb-2 h-8 w-8" />
              <p className="text-center text-xs font-medium">Analytics</p>
            </Card>
          </div>
        </div>

        {/* Main Navigation Cards */}
        <div className="mx-auto mb-16 grid max-w-4xl gap-8 md:grid-cols-2">
          {/* Admin Panel Card */}
          <Card className="group transform cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl">
            <CardHeader className="pb-6 text-center">
              <div className="bg-primary/10 mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110">
                <Settings className="text-primary h-10 w-10" />
              </div>
              <CardTitle className="mb-2 text-2xl">Admin Panel</CardTitle>
              <CardDescription>Manage products, orders, users, categories, and view analytics</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-muted-foreground mb-6 space-y-2 text-sm">
                <div className="flex items-center justify-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-green-500"></span>
                  Product & Category Management
                </div>
                <div className="flex items-center justify-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-blue-500"></span>
                  Order & User Management
                </div>
                <div className="flex items-center justify-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-purple-500"></span>
                  Analytics & Reports
                </div>
              </div>
              <Button asChild className="w-full" size="lg">
                <Link href="/admin">Access Admin Panel</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Customer Panel Card */}
          <Card className="group transform cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl">
            <CardHeader className="pb-6 text-center">
              <div className="bg-primary/10 mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110">
                <Store className="text-primary h-10 w-10" />
              </div>
              <CardTitle className="mb-2 text-2xl">Customer Shop</CardTitle>
              <CardDescription>Browse products, manage cart, place orders, and write reviews</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-muted-foreground mb-6 space-y-2 text-sm">
                <div className="flex items-center justify-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-green-500"></span>
                  Product Browsing & Search
                </div>
                <div className="flex items-center justify-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-blue-500"></span>
                  Shopping Cart & Checkout
                </div>
                <div className="flex items-center justify-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-purple-500"></span>
                  Order Tracking & Reviews
                </div>
              </div>
              <Button asChild className="w-full" size="lg" variant="outline">
                <Link href="/shop">Browse Shop</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-16 flex justify-center gap-4">
          <Button asChild variant="outline">
            <Link href="/auth/login">Login</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/auth/register">Register</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="http://localhost:3000/api-docs" target="_blank" rel="noopener noreferrer">
              <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
              API Docs
            </Link>
          </Button>
        </div>

        {/* Features List */}
        <Card className="mx-auto max-w-4xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Platform Features</CardTitle>
            <CardDescription>Comprehensive e-commerce solution with modern architecture</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="text-center">
                <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <Package className="text-primary h-6 w-6" />
                </div>
                <h4 className="mb-2 font-semibold">Product Management</h4>
                <p className="text-muted-foreground text-sm">
                  Complete CRUD operations, image/video uploads, categories, and inventory management
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <Users className="text-primary h-6 w-6" />
                </div>
                <h4 className="mb-2 font-semibold">User System</h4>
                <p className="text-muted-foreground text-sm">
                  Role-based authentication, user profiles, and comprehensive user management
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <BarChart3 className="text-primary h-6 w-6" />
                </div>
                <h4 className="mb-2 font-semibold">Analytics</h4>
                <p className="text-muted-foreground text-sm">
                  Sales analytics, user insights, order tracking, and comprehensive reporting
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-muted-foreground mt-16 text-center">
          <p>&copy; 2024 Electronics E-commerce Platform. Built with Next.js & Node.js</p>
        </div>
      </div>
    </div>
  );
}
