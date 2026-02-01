import { ReactNode } from "react";

// Timeline is accessible without login (auth check disabled).
export default function LayoutPrivate({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
