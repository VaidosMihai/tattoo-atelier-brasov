import "@testing-library/jest-dom/vitest";

if (!process.env.ADMIN_SESSION_SECRET) {
  process.env.ADMIN_SESSION_SECRET =
    "vitest-test-only-session-secret-minimum-32-characters-long";
}
