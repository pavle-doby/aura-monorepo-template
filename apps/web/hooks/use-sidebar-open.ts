"use client";

import { useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "sidebar-open";
// md up to lg: the sidebar shows but starts collapsed to icons
const TABLET_QUERY = "(min-width: 768px) and (max-width: 1023px)";

// Notifies hooks in this tab when the saved value changes (the `storage` event only fires in other tabs)
const savedListeners = new Set<() => void>();

function readSaved(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "false";
  } catch {
    // Storage blocked: default open
    return true;
  }
}

function writeSaved(value: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Storage blocked: the state still works for this page view
  }
  savedListeners.forEach((listener) => listener());
}

function subscribeSaved(listener: () => void) {
  savedListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    savedListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function subscribeTablet(listener: () => void) {
  const query = window.matchMedia(TABLET_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function readTablet(): boolean {
  return window.matchMedia(TABLET_QUERY).matches;
}

function serverSaved(): boolean {
  return true;
}

function serverTablet(): boolean {
  return false;
}

// Sidebar expanded/collapsed state. Desktop: remembered across navigation (default open).
// Tablet: always starts collapsed, and toggling there isn't remembered.
// Read during render (not in an effect) so a layout that remounts on navigation starts in
// the right state instead of rendering open and then animating closed.
export function useSidebarOpen() {
  const saved = useSyncExternalStore(subscribeSaved, readSaved, serverSaved);
  const tablet = useSyncExternalStore(subscribeTablet, readTablet, serverTablet);
  const [tabletOpen, setTabletOpen] = useState(false);

  function handleOpenChange(value: boolean) {
    if (tablet) {
      setTabletOpen(value);
      return;
    }

    writeSaved(value);
  }

  return { open: tablet ? tabletOpen : saved, onOpenChange: handleOpenChange };
}
