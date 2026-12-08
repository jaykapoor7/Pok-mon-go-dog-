/* One page for each of the four platforms. Each is its own piece of work
   (src/survey/platform); this only chooses between them. */

import { ChakraPage } from "./platform/Chakra";
import { DrishtiPage } from "./platform/Drishti";
import { KajuPage } from "./platform/Kaju";
import { SangamPage } from "./platform/Sangam";
import type { PlatformId } from "./platforms";

export function PlatformPage({ id }: { id: PlatformId }) {
  return id === "sangam" ? <SangamPage /> : id === "drishti" ? <DrishtiPage /> : id === "chakra" ? <ChakraPage /> : <KajuPage />;
}
