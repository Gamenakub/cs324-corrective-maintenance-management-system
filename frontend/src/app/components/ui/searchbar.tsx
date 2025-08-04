import { Search } from "@mui/icons-material/";
import { Input } from "./input";

export function SearchInputWithIcon({ placeholder }: { placeholder?: string }) {
  return (
    <div className="relative w-full">
      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
        <Search className="w-4 h-4" />
      </span>
      <Input
        type="text"
        placeholder={placeholder || "Search..."}
        className="pl-9"
      />
    </div>
  );
}
