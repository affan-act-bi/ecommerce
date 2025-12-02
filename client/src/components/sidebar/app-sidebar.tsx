"use client";

import type { ComponentProps } from "react";

import Image from "next/image";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { sidebarItems, customerSidebarItems } from "@/navigation/sidebar/sidebar-items";

import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

type AppSidebarProps = ComponentProps<typeof Sidebar> & {
  readonly user?: {
    readonly name: string;
    readonly email: string;
    readonly avatar: string;
  };
  readonly variant?: "admin" | "customer";
};

export function AppSidebar({ user, variant = "customer", ...props }: AppSidebarProps) {
  const navigationItems = variant === "admin" ? sidebarItems : customerSidebarItems;
  const logoLink = variant === "admin" ? "/admin" : "/dashboard";
  const appName = variant === "admin" ? "E-commerce Admin" : "E-commerce Shop";
  const logoInitial = variant === "admin" ? "A" : "E";

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:!p-1.5">
              <Link href={logoLink}>
                <div className="group-data-[collapsible=icon]:hidden">
                  <div className="flex items-center space-x-2">
                    <div className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded text-sm font-bold">
                      {logoInitial}
                    </div>
                    <span className="text-sm font-semibold">{appName}</span>
                  </div>
                </div>
                <div className="bg-primary text-primary-foreground hidden h-6 w-6 items-center justify-center rounded text-sm font-bold group-data-[collapsible=icon]:flex">
                  {logoInitial}
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navigationItems} />
      </SidebarContent>
      <SidebarFooter>{user && <NavUser user={user} />}</SidebarFooter>
    </Sidebar>
  );
}
