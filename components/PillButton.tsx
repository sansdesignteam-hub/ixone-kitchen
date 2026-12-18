/* eslint-disable @next/next/no-img-element */
type P = { href: string; children: React.ReactNode; className?: string; dataIntro?: boolean };
export default function PillButton({ href, children, className = "", dataIntro }: P) {
  return (
    <a href={href} className={`btn-pill ${className}`} {...(dataIntro ? { "data-intro": "" } : {})}>
      {children}
      <span className="orb" aria-hidden>
        <span>
          <img src="/icons/send.svg" width={12} height={12} alt="" />
        </span>
      </span>
    </a>
  );
}
