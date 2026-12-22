import type { ReactNode } from "react";
import { LabFrame } from "@/nx/pages/lab/Frame";
/* The dataset is read once here and stays while sections change. */
export default function Layout({ children }: { children: ReactNode }) { return <LabFrame>{children}</LabFrame>; }
