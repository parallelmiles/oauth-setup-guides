import { notFound } from "next/navigation";
import { library, getGuide } from "@/lib/library";
import GuideView from "@/components/GuideView";
import ShareBar from "@/components/ShareBar";

export function generateStaticParams() {
  return library.map((g) => ({ slug: g.slug }));
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  return (
    <>
      <p className="muted">Library guide, checked by hand against official docs.</p>
      <ShareBar guide={guide} />
      <GuideView guide={guide} />
    </>
  );
}
