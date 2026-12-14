import { FeatherRefreshCw, FeatherZap } from "../icons";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Unable to load content",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex w-full flex-col items-center justify-center rounded-3xl border border-ember/30 bg-white px-6 py-12 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ember/10 text-ember">
        <FeatherZap className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-['Bricolage_Grotesque'] text-[18px] font-[700] text-default-font">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-body font-body text-subtext-color">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-body-bold font-body-bold text-white hover:bg-neutral-800"
        >
          <FeatherRefreshCw className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  );
}
