import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui";

// Each page renders its own bar: `back` is the parent page, `action` sits at the right end.
export function TopBar({ back, action }: { back?: string; action?: ReactNode }) {
  return (
    <header className="topbar">
      {back ? (
        <Link href={back} className="topbar-back">
          <Icon name="back" />
          Back
        </Link>
      ) : (
        <span className="topbar-title">Coffee</span>
      )}
      {action}
    </header>
  );
}
