/* eslint-disable @next/next/no-img-element */
import { socials } from "@/lib/data";
export default function Socials({ variant }: { variant: "outline" | "solid" }) {
  const pre = variant === "outline" ? "s" : "ft";
  return (
    <div className="social">
      {socials.map((s) => (
        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`IXONE on ${s.label}`}>
          <img src={`/icons/${pre}-${s.icon}.svg`} width={14} height={14} alt="" />
        </a>
      ))}
    </div>
  );
}
