import { Plus } from "lucide-react";
import { Button, type ButtonProps } from "./button";

/** Button that creates something: "+ New note". */
export function AddButton({ children, ...props }: ButtonProps) {
  return (
    <Button {...props}>
      <Plus className="size-4" /> {children}
    </Button>
  );
}
