import type { Metadata } from "next";
import { FilingFlow } from "@/components/filing-flow";

export const metadata: Metadata = {
  title: "提交陈述 | 恋爱法庭",
  description: "请原告与被告依次提交本次案件陈述。",
};

export default function FilingPage() {
  return <FilingFlow />;
}

