import { seeyamLogo } from "@/lib/brand-assets";

export default function BrandMark({ className = "", alt = "" }: { className?: string; alt?: string }) {
  return (
    <span className={`seeyam-brand-mark ${className}`}>
      <img src={seeyamLogo} alt={alt} width={512} height={512} />
    </span>
  );
}
