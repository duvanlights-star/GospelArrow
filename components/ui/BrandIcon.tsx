import Image from "next/image";

type BrandIconProps = {
  className?: string;
  priority?: boolean;
};

export function BrandIcon({ className = "h-10 w-10", priority = false }: BrandIconProps) {
  return <Image src="/brand/gospelarrow-icon-upward.png" alt="" aria-hidden="true" width={512} height={512} priority={priority} className={`${className} object-cover`} />;
}
