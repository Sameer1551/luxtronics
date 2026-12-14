import React from "react";
import { FeatherPackage } from "../icons";
import { Link } from "../../router/Router";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center rounded-3xl border border-neutral-border bg-white px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-700">
        {icon ?? <FeatherPackage className="h-6 w-6" />}
      </div>
      <h3 className="mt-4 font-['Bricolage_Grotesque'] text-[20px] font-[700] text-default-font">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-body font-body text-subtext-color">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-neutral-900 px-5 py-2.5 text-body-bold font-body-bold text-white transition-colors hover:bg-neutral-800"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl bg-neutral-900 px-5 py-2.5 text-body-bold font-body-bold text-white transition-colors hover:bg-neutral-800"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

