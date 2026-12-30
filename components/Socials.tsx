/* eslint-disable @next/next/no-img-element */
import { sbSocials } from "@/lib/data";
/** Social row in the philosophy section. IXONE is a concept brand without accounts, so it points to Sans Brothers. */
const row = sbSocials.filter((s) => ["Instagram", "LinkedIn", "Dribbble"].includes(s.label));
export default function Socials() {
  return (
    <div className="social social--outline">
      {row.map((s) => (
        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Sans Brothers on ${s.label}`}>
          <img src={`/icons/sb-${s.label.toLowerCase()}.svg`} width={14} height={14} alt="" loading="lazy" />
        </a>
      ))}
    </div>
  );
}
