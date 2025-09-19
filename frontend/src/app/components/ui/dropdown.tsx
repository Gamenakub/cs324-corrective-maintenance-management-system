import * as React from "react";
import { cn } from "../../utils/utils";

export interface DropdownItem {
  label: string;
  value: string;
}

export interface DropdownProps {
  label: React.ReactNode; // ปุ่มหลัก เช่น <Button>...</Button>
  items: DropdownItem[];
  onSelect: (value: string) => void;
  className?: string;
  [key: string]: any; // Allow other props to be passed
}

const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  ({ className, label, items, onSelect, ...props }, ref) => {
    const [open, setOpen] = React.useState(false);
    const innerRef = React.useRef<HTMLDivElement>(null);

    // ปิด dropdown ถ้าคลิกนอก component
    React.useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (innerRef.current && !innerRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      }
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
      <div
        ref={(node) => {
          innerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        className={cn("relative inline-block", className)}
        {...props}
      >
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1 px-3 py-2 border rounded-md bg-white hover:bg-gray-100"
        >
          {label}
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg z-10">
            {items.map((item: { value: React.Key | null | undefined; label: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined; }) => (
              <div
                key={item.value}
                onClick={() => {
                  onSelect(item.value);
                  setOpen(false);
                }}
                className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
              >
                {item.label}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

Dropdown.displayName = "Dropdown";

export { Dropdown };
