import { Link } from "react-router-dom";
import type { ReactNode } from "react";

/**
 * Internal paths ("/tracks") become router links so navigation stays instant;
 * external URLs and mailto links stay plain anchors.
 */
export function SiteLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link to={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
