// ITEM 2: ONE shared SheetActionBar used by every sheet — Edit post, Delete
// confirm dialog, the room sheet, report dialog. Two equal columns, 48px
// buttons, box-sizing border-box, sticky at the bottom of the sheet.
import type { ReactNode } from "react";

export interface SheetActionBarProps {
  primary: {
    label: ReactNode;
    onClick: () => void;
    disabled?: boolean;
    danger?: boolean;
  };
  secondary: {
    label: ReactNode;
    onClick: () => void;
    disabled?: boolean;
  };
  /** Additional content rendered above the buttons (e.g. inline error). */
  extra?: ReactNode;
}

export function SheetActionBar({ primary, secondary, extra }: SheetActionBarProps) {
  return (
    <div className="sheet-action-bar">
      {extra}
      <button
        type="button"
        className={"sheet-action-btn secondary" + (secondary.disabled ? " disabled" : "")}
        onClick={secondary.onClick}
        disabled={secondary.disabled}
      >
        {secondary.label}
      </button>
      <button
        type="button"
        className={"sheet-action-btn primary" + (primary.danger ? " danger" : "") + (primary.disabled ? " disabled" : "")}
        onClick={primary.onClick}
        disabled={primary.disabled}
      >
        {primary.label}
      </button>
    </div>
  );
}

export default SheetActionBar;
