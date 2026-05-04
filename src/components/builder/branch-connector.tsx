import { ArrowDown } from "lucide-react";

interface Props {
  label?: string;
}

export function BranchConnector({ label }: Props) {
  return (
    <div className="flex flex-col items-center py-1.5">
      <div className="h-3 w-px bg-allo-dark/25" />
      {label && <div className="branch-pill my-1">{label}</div>}
      <div className="h-3 w-px bg-allo-dark/25" />
      <ArrowDown className="size-3 text-allo-dark/35 -mt-1" />
    </div>
  );
}
