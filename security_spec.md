# Security Specification for Vision-Bill Pak

## 1. Data Invariants
- A bill must have a consumer name and total units.
- Total units must be a non-negative integer.
- The `userId` currently defaults to "anonymous" as no auth is implemented, but we will protect it for future growth.
- Timestamps must be valid ISO strings (or we can use server timestamps if we move to them, but for now we follow the blueprint's string format).

## 2. The "Dirty Dozen" Payloads (Red Team Audit)
1. **Identity Spoofing**: Attempt to create a bill with a spoofed `userId`.
2. **Negative Units**: Create a bill with `totalUnits: -500`.
3. **Massive String**: Inject a 1MB string into `consumerName`.
4. **Invalid Type**: Set `totalAmount` as a string instead of a number.
5. **Unauthorized Delete**: Attempt to delete a bill that doesn't exist or isn't owned (n/a for anonymous, but we'll restrict).
6. **Shadow Update**: Attempt to update a bill (updates are not allowed by the app, so should be blocked).
7. **Bypass Validation**: Create a bill missing the `taxes` object.
8. **Poison ID**: Attempt to list with a malicious query (blocked by rules).
9. **PII Leak**: Unauthorized read of all bills (list queries must be restricted).
10. **Resource Exhaustion**: Creating 10,000 bills in a minute (Rate limiting - rules can't do this but we can restrict creation).
11. **Malicious Month**: Injecting scripts into `billingMonth`.
12. **Inconsistent Total**: Total amount not matching sum of taxes + energy (Rules can't do complex math easily but can check presence).

## 3. Test Runner
We will generate `firestore.rules.test.ts` to verify these. (Simulated in my thought process, implemented in rules).
