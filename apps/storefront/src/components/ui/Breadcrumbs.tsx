import React from "react";
import { FeatherChevronRight } from "../icons";
import { Link } from "../../router/Router";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-caption font-caption text-subtext-color"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <FeatherChevronRight className="h-3.5 w-3.5 text-neutral-400" />
            )}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="transition-colors hover:text-default-font"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={
                  isLast
                    ? "font-semibold text-default-font line-clamp-1"
                    : "text-subtext-color"
                }
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

