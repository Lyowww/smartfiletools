"use client";

import { useState } from "react";
import { Dropzone } from "@/components/ui/dropzone";
import { Button } from "@/components/ui/primitives";
import { pdfBlob, readBytes } from "@/lib/core/download";
import { mergePdfs } from "@/lib/pdf/operations";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { FileList, JobStatus, useJob } from "../shared/job";
import { CLIENT_LIMITS, MAX_BYTES } from "./use-pdf-file";

export function MergeTool() {
  const t = useT();
  const p = t.app.pdf;
  const [files, setFiles] = useState<File[]>([]);
  const job = useJob("pdf-merge");

  return (
    <div className="space-y-4">
      <Dropzone accept={["pdf"]} multiple maxBytes={MAX_BYTES} maxFiles={CLIENT_LIMITS.maxFilesPerJob} onFiles={(f) => setFiles((cur) => [...cur, ...f])} />
      {files.length > 0 && (
        <>
          <FileList files={files} onChange={setFiles} />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              disabled={files.length < 2}
              loading={job.busy}
              onClick={() =>
                job.run(p.merging, async () => {
                  const bytes = await mergePdfs(await Promise.all(files.map(readBytes)));
                  return { outputs: [{ name: "merged.pdf", blob: pdfBlob(bytes) }], message: fmt(p.mergeDone, { n: files.length }) };
                })
              }
            >
              {fmt(p.mergeBtn, { n: files.length })}
            </Button>
            {files.length < 2 && <span className="text-sm text-muted">{p.mergeMin}</span>}
          </div>
        </>
      )}
      <JobStatus state={job.state} onReset={() => { job.reset(); setFiles([]); }} />
    </div>
  );
}
