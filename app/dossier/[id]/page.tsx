import type { Metadata } from "next";
import { DossierDetail } from "@/components/dossier-detail";

export const metadata: Metadata = {
  title: "案卷详情 | 恋爱法庭",
  description: "翻开单条案卷，看看这次小摩擦到底是怎么被归档的。",
};

type DossierDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DossierDetailPage({
  params,
}: DossierDetailPageProps) {
  const { id } = await params;

  return <DossierDetail dossierId={id} />;
}
