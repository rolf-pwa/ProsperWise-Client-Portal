import React from "react";

interface ProsperWiseLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function ProsperWiseLogo({ className = "", size = "md" }: ProsperWiseLogoProps) {
  // Map dimensions to corresponding Tailwind classes or direct heights for perfect sizing
  const heightClass = {
    sm: "h-9",
    md: "h-14",
    lg: "h-24"
  }[size];

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="https://static.wixstatic.com/media/7366e1_d03441e522034ecf863144d83997a020~mv2.png"
        alt="ProsperWise Advisors Logo"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain shrink-0 animate-[fade-in_0.4s_ease-out]`}
      />
    </div>
  );
}
