"use client";

import Link, { type LinkProps } from "next/link";
import { forwardRef } from "react";

const STORAGE_KEY = "pb_language";
const DEFAULT_LANGUAGE = "en";

type TranslatedLinkProps = LinkProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    children: React.ReactNode;
  };

export const TranslatedLink = forwardRef<
  HTMLAnchorElement,
  TranslatedLinkProps
>(({ href, onClick, children, ...rest }, ref) => {
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }

    const language = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANGUAGE;
    if (language !== DEFAULT_LANGUAGE) {
      event.preventDefault();
      window.location.assign(String(href));
    }
  };

  return (
    <Link href={href} onClick={handleClick} ref={ref} {...rest}>
      {children}
    </Link>
  );
});

TranslatedLink.displayName = "TranslatedLink";
