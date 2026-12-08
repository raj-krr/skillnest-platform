import { CheckCircleIcon, ShieldIcon } from "./Icons";

interface StatusBannerProps {
  type?: "error" | "success";
  message?: string;
}

export function StatusBanner({ type = "error", message }: StatusBannerProps) {
  if (!message) return null;
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`banner ${type === "error" ? "banner-error" : "banner-success"}`}
    >
      {type === "error" ? <ShieldIcon size={17} /> : <CheckCircleIcon size={17} />}
      <span>{message}</span>
    </div>
  );
}
