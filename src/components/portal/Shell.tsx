"use client";

import { useState } from "react";
import { Icon } from "./Icon";

/**
 * The portal frame. On large screens the menu folds into a narrow icon rail; the choice is kept in
 * a cookie so the server draws the right width on the next visit. Anything inside can react with
 * `lg:group-data-[collapsed=true]/shell:` classes.
 */
export function Shell({ initialCollapsed, labels, menu, children }: { initialCollapsed: boolean; labels: { collapse: string; expand: string }; menu: React.ReactNode; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const label = collapsed ? labels.expand : labels.collapse;

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `bpg-menu=${next ? "closed" : "open"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <div data-collapsed={collapsed} className="group/shell min-h-screen bg-paper lg:grid lg:grid-cols-[17rem_1fr] lg:data-[collapsed=true]:grid-cols-[4.75rem_1fr]">
      <aside className="bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
        <div className="tricolor h-1.5 shrink-0" />
        {menu}
        {/* mt-auto pins the toggle to the bottom of the menu */}
        <div className="mt-auto hidden justify-end border-t border-white/10 p-3 lg:flex lg:group-data-[collapsed=true]/shell:justify-center">
          <button type="button" onClick={toggle} aria-expanded={!collapsed} aria-label={label} title={label} className="rounded-lg border border-white/30 p-2 transition hover:border-gold hover:text-gold">
            <Icon name={collapsed ? "panel-left-open" : "panel-left-close"} />
          </button>
        </div>
      </aside>
      {children}
    </div>
  );
}
