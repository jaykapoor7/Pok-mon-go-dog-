/* /studio: the workspace, on a page of its own. It reads files and IndexedDB, so it is drawn in the browser only. */

import { SV_FONTS } from "../fonts";
import { StudioLoader } from "./StudioLoader";
import "../survey.css";

export function StudioPage() {
  return <div className={`sy st-root ${SV_FONTS}`}><StudioLoader /></div>;
}
