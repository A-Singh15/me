interface Entitlements {
  maxMessagesPerDay: number;
}

// For anonymous users (no session)
export const anonymousEntitlements: Entitlements = {
  maxMessagesPerDay: 3,
};

// For signed-in users (Clerk)
export const signedInEntitlements: Entitlements = {
  maxMessagesPerDay: 50,
};
