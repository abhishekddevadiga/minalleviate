"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { track } from "@/restructure-lp/lib/track";

type Lane = "call" | "whatsapp" | "book";

const eventFor: Record<Lane, "call_click" | "whatsapp_click" | "book_click"> = {
  call: "call_click",
  whatsapp: "whatsapp_click",
  book: "book_click",
};

/**
 * A conversion-lane anchor that fires the matching GA4 event on click. Used for
 * every Call / WhatsApp / Book CTA so inline buttons and the sticky bar share
 * one tracking contract (Playbook §3.1, §9.1).
 */
export default function LaneLink({
  lane,
  href,
  location,
  page,
  children,
  ...rest
}: {
  lane: Lane;
  href: string;
  location: string;
  page: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      href={href}
      onClick={() => track(eventFor[lane], { location, page })}
      {...rest}
    >
      {children}
    </a>
  );
}
