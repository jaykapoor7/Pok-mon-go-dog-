import Link from "next/link";
import { Network } from "lucide-react";
import { PLATFORMS_ON } from "./platforms";

/** From a working record to the same object in Sangam, with everything linked to it. Only with the platform frame. */
export function InSangam({ type, id }: { type: "animal" | "event" | "verification" | "programme"; id: string }) {
  return PLATFORMS_ON ? <Link href={`/sangam/${type}/${id}`} className="nx-btn is-quiet is-sm" title="This record and everything linked to it, in Sangam"><Network size={13} />Linked records</Link> : null;
}
