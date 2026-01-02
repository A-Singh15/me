"use client";

import { UserButton, useUser } from "@clerk/nextjs";

export function UserNav() {
  const { isLoaded } = useUser();

  if (!isLoaded) {
    return <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />;
  }

  return <UserButton afterSignOutUrl="/" />;
}
