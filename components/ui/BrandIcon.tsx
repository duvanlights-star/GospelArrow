import Image from "next/image";

type BrandIconProps = {
  className?: string;
  priority?: boolean;
};

export function BrandIcon({ className = "h-10 w-10", priority = false }: BrandIconProps) {
  return <Image src="/brand/gospelarrow-icon-upward.png" alt="" aria-hidden="true" width={44} height={44} loading={priority ? "eager" : "lazy"} className={`${className} object-cover`} />;
}
