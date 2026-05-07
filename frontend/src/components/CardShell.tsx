import clsx from "clsx";
import type { CardSize } from "@/lib/types";

const SIZE_CLASSES: Record<CardSize, string> = {
  sm: "col-span-2 sm:col-span-2 md:col-span-3",
  md: "col-span-4 sm:col-span-4 md:col-span-6",
  lg: "col-span-4 sm:col-span-8 md:col-span-9",
  xl: "col-span-4 sm:col-span-8 md:col-span-12",
};

interface Props {
  size: CardSize;
  className?: string;
  children: React.ReactNode;
}

export function CardShell({ size, className, children }: Props) {
  return (
    <div className={clsx("card", SIZE_CLASSES[size], className)}>{children}</div>
  );
}
