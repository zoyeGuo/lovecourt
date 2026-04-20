import type { Metadata } from "next";
import { DossierBoard } from "@/components/dossier-board";

export const metadata: Metadata = {
  title: "案卷系统 | 恋爱法庭",
  description: "固定案件类型、案件归档和总览分析，都在这里一起查看。",
};

export default function DossierPage() {
  return <DossierBoard />;
}
