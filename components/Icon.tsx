/* eslint-disable @next/next/no-img-element */
type P = { src: string; size?: number; className?: string; alt?: string };
export default function Icon({ src, size = 16, className = "", alt = "" }: P) {
  return <img src={src} width={size} height={size} alt={alt} aria-hidden={alt ? undefined : true} className={className} draggable={false} />;
}
