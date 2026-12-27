import type { ComponentType, SVGProps } from "react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import { cn } from "../../utils/cn";

export interface ActionMenuItem {
  label: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  onClick: () => void;
  danger?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  label?: string;
}

const ActionMenu = ({ items, label = "More actions" }: ActionMenuProps) => (
  <Menu>
    <MenuButton
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(var(--stroke-1))] text-[rgb(var(--text-2))] transition hover:bg-[rgb(var(--surface-2))] hover:text-[rgb(var(--text-1))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-2))]"
    >
      <EllipsisHorizontalIcon className="h-5 w-5" />
    </MenuButton>
    <MenuItems
      anchor="bottom end"
      className="z-50 mt-1 w-48 rounded-xl border border-[rgb(var(--stroke-1))] bg-[rgb(var(--surface-1))] p-1 shadow-xl outline-none"
    >
      {items.map((item) => (
        <MenuItem key={item.label}>
          <button
            type="button"
            onClick={item.onClick}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm data-[focus]:bg-[rgb(var(--surface-2))]",
              item.danger ? "text-[rgb(var(--danger))]" : "text-[rgb(var(--text-1))]"
            )}
          >
            {item.icon && <item.icon className="h-4 w-4" />}
            {item.label}
          </button>
        </MenuItem>
      ))}
    </MenuItems>
  </Menu>
);

export default ActionMenu;
