import { createFileRoute, Outlet } from "@tanstack/react-router";

// NOTE: Login is temporarily disabled — all pages are open until release.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: () => <Outlet />,
});
