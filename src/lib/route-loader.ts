export const ROUTE_LOADER_GIF_SRC = "/images/loadinganimation.gif?v=2";
export const ROUTE_LOADER_START_EVENT = "bobiink:route-loading-start";

export interface RouteClickOptions {
  skipLoader?: boolean;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  targetAttr?: string | null;
  hasDownload?: boolean;
}

/**
 * Determines whether clicking an anchor element should immediately display
 * the fullscreen route-transition loading overlay.
 */
export function shouldTriggerRouteLoader(
  currentHref: string,
  targetHref: string,
  options: RouteClickOptions
): boolean {
  if (
    options.skipLoader ||
    options.button !== 0 ||
    options.metaKey ||
    options.ctrlKey ||
    options.shiftKey ||
    options.altKey ||
    options.hasDownload
  ) {
    return false;
  }

  const target = (options.targetAttr ?? "").trim().toLowerCase();
  if (target && target !== "_self") {
    return false;
  }

  const trimmed = targetHref.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return false;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("mailto:") ||
    lower.startsWith("tel:") ||
    lower.startsWith("javascript:")
  ) {
    return false;
  }

  let currentUrl: URL;
  let targetUrl: URL;
  try {
    currentUrl = new URL(currentHref);
    targetUrl = new URL(trimmed, currentHref);
  } catch {
    return false;
  }

  if (targetUrl.origin !== currentUrl.origin) {
    return false;
  }

  if (
    targetUrl.pathname === currentUrl.pathname &&
    targetUrl.search === currentUrl.search
  ) {
    return false;
  }

  return true;
}
