import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface LocationState {
  pathname: string;
  search: string;
  hash: string;
}

interface NavigateOptions {
  replace?: boolean;
  scrollToTop?: boolean;
}

interface RouterContextValue {
  location: LocationState;
  navigate: (to: string, options?: NavigateOptions) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readWindowLocation(): LocationState {
  return {
    pathname: window.location.pathname || "/",
    search: window.location.search || "",
    hash: window.location.hash || "",
  };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useState<LocationState>(readWindowLocation);

  useEffect(() => {
    const handlePopState = () => {
      setLocation(readWindowLocation());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    const targetUrl = new URL(to, window.location.origin);
    const nextPath = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;

    if (options?.replace) {
      window.history.replaceState({}, "", nextPath);
    } else {
      window.history.pushState({}, "", nextPath);
    }

    setLocation({
      pathname: targetUrl.pathname || "/",
      search: targetUrl.search || "",
      hash: targetUrl.hash || "",
    });

    if (options?.scrollToTop !== false && !targetUrl.hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useLocation(): LocationState {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useLocation must be used inside RouterProvider");
  }
  return ctx.location;
}

export function useNavigate() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useNavigate must be used inside RouterProvider");
  }
  return ctx.navigate;
}

export function useSearchParams(): [
  URLSearchParams,
  (next: Record<string, string | undefined>, replace?: boolean) => void
] {
  const location = useLocation();
  const navigate = useNavigate();

  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const setSearchParams = useCallback(
    (next: Record<string, string | undefined>, replace = false) => {
      const updated = new URLSearchParams(location.search);
      Object.entries(next).forEach(([key, value]) => {
        if (value === undefined || value === "") {
          updated.delete(key);
        } else {
          updated.set(key, value);
        }
      });
      const qs = updated.toString();
      navigate(`${location.pathname}${qs ? `?${qs}` : ""}`, {
        replace,
        scrollToTop: false,
      });
    },
    [location.pathname, location.search, navigate]
  );

  return [params, setSearchParams];
}

export function matchRoute(
  pattern: string,
  pathname: string
): Record<string, string> | null {
  const cleanPattern = pattern === "/" ? "/" : pattern.replace(/\/+$/, "");
  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

  const patternParts = cleanPattern.split("/").filter(Boolean);
  const pathParts = cleanPath.split("/").filter(Boolean);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const pPart = patternParts[i];
    const actualPart = pathParts[i];
    if (pPart.startsWith(":")) {
      params[pPart.slice(1)] = decodeURIComponent(actualPart);
    } else if (pPart !== actualPart) {
      return null;
    }
  }
  return params;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
}

export function Link({
  to,
  replace,
  onClick,
  children,
  ...rest
}: LinkProps) {
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      rest.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    navigate(to, { replace });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

