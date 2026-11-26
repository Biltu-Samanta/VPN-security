import { Toolbar } from "@/components/Toolbar";
import { RecentCaptures } from "@/components/RecentCaptures";
import { UploadDrop } from "@/components/UploadDrop";

export default function CapturePage() {
  return (
    <>
      <Toolbar title="Analyse" />
      <div className="px-4 py-10 md:px-7">
        <h2 className="mx-auto max-w-[24ch] text-center text-[length:var(--text-large-title)] font-semibold leading-tight tracking-tight">
          Analyse an IPsec capture
        </h2>
        <p className="mx-auto mt-3 max-w-[58ch] text-center text-[length:var(--text-body)] text-label-secondary">
          ShyldX analyses IPsec captures to detect security weaknesses, identify attack patterns,
          and assess encrypted ESP traffic using packet-level evidence.
        </p>
        <div className="mt-8">
          <UploadDrop />
        </div>
        <RecentCaptures />
      </div>
    </>
  );
}
