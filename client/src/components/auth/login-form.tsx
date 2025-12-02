"use client";

import { useCallback, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth-service";

const FormSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  remember: z.boolean().optional(),
});

export type LoginPrefill = {
  email: string;
  password: string;
};

type LoginFormProps = {
  prefill?: LoginPrefill;
};

export function LoginForm({ prefill }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: prefill?.email || "",
      password: prefill?.password || "",
      remember: false,
    },
  });

  const onSubmit = useCallback(
    async (data: z.infer<typeof FormSchema>) => {
      setIsLoading(true);

      try {
        const response = await authService.login({
          email: data.email,
          password: data.password,
        });

        if (response.success) {
          toast.success("Login successful!");

          // Get redirect URL from search params or determine based on user role
          const redirectUrl = searchParams.get("redirect");
          const user = response.data.user;

          if (redirectUrl) {
            router.push(redirectUrl);
          } else if (user.role === "admin") {
            router.push("/admin");
          } else {
            router.push("/dashboard");
          }
        } else {
          toast.error(response.message || "Login failed");
        }
      } catch (error: any) {
        console.error("Login error:", error);
        toast.error(error.response?.data?.message || "An error occurred during login");
      } finally {
        setIsLoading(false);
      }
    },
    [router, searchParams],
  );

  // Demo credentials prefill
  const prefillDemo = (role: "admin" | "seller" | "customer") => {
    const credentials = {
      admin: { email: "admin@ecommerce.com", password: "admin123" },
      seller: { email: "seller@ecommerce.com", password: "seller123" },
      customer: { email: "customer@ecommerce.com", password: "customer123" },
    };

    form.setValue("email", credentials[role].email);
    form.setValue("password", credentials[role].password);
  };

  return (
    <div className="space-y-6">
      {/* Demo Credentials */}
      <div className="bg-muted/50 rounded-lg p-4">
        <h3 className="mb-3 text-sm font-medium">Demo Credentials</h3>
        <div className="grid grid-cols-3 gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => prefillDemo("admin")} className="text-xs">
            Admin
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => prefillDemo("seller")} className="text-xs">
            Seller
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => prefillDemo("customer")} className="text-xs">
            Customer
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your email"
                    type="email"
                    autoComplete="email"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your password"
                    type="password"
                    autoComplete="current-password"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="remember"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-y-0 space-x-3">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={isLoading} />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm font-normal">Remember me</FormLabel>
                </div>
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </Form>

      <div className="text-center">
        <Button variant="link" className="text-sm">
          Forgot your password?
        </Button>
      </div>
    </div>
  );
}
