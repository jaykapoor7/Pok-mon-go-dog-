/* The approved Junewell artwork, used as supplied: the ribbon symbol, and the lockup for headers and footers. */
import Image from "next/image";

export function Mark({ size = 26 }: { size?: number; night?: boolean }) {
  return <Image src="/brand/junewell/junewell-symbol.png" alt="" width={825} height={805} sizes={`${size}px`} style={{ width: size, height: "auto", objectFit: "contain" }} />;
}

/** The lockup: symbol and wordmark as one piece of artwork. `night` picks the variant drawn for dark grounds. */
export function Lockup({ height = 34, night = false }: { height?: number; night?: boolean }) {
  return <Image className="sy-lockup" src={night ? "/brand/junewell/junewell-lockup-dark.png" : "/brand/junewell/junewell-lockup.png"} alt="Junewell" width={1899} height={480} priority sizes={`${Math.round(height * 3.96)}px`} style={{ height, width: "auto", objectFit: "contain" }} />;
}
