"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, FileVideo, ImageIcon, Trash2, Upload } from "lucide-react";
import { submitProof } from "@/app/actions";
import { FormMessage } from "@/components/action-form";
import { Spinner } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { PROOF_TYPES, type ProofType } from "@/lib/game";

const MAX_BYTES = 50 * 1024 * 1024;
const MAX_FILES = 5;

export function ProofUploader({ groupId, attemptId, proofType }: { groupId: string; attemptId: string; proofType: ProofType }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [state, setState] = useState<{ error?: string; ok?: string } | undefined>();
  const needsFile = proofType !== "in_person";
  const accept = proofType === "video" ? "video/*" : proofType === "in_person" ? "image/*,video/*" : "image/*";

  function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (f.size > MAX_BYTES) { setState({ error: `"${f.name}" excede 50 MB.` }); continue; }
      if (!/^(image|video)\//.test(f.type)) { setState({ error: `"${f.name}" não é imagem nem vídeo.` }); continue; }
      if (next.length < MAX_FILES) next.push(f);
    }
    setFiles(next);
    if (input.current) input.current.value = "";
  }

  async function send() {
    setState(undefined);
    if (needsFile && !files.length) {
      setState({ error: `Anexe ${proofType === "video" ? "um vídeo" : "uma imagem"} para comprovar.` });
      return;
    }
    const supabase = createClient();
    const paths: string[] = [];
    try {
      for (const [i, f] of files.entries()) {
        setBusy(`Enviando arquivo ${i + 1} de ${files.length}…`);
        const ext = (f.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
        const path = `${groupId}/${attemptId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("proofs").upload(path, f, { contentType: f.type, upsert: false });
        if (error) throw new Error(error.message.includes("mime") ? "Tipo de arquivo não permitido." : error.message);
        paths.push(path);
      }
      setBusy("Registrando comprovação…");
      const res = await submitProof(groupId, attemptId, note, paths);
      setState(res);
      if (res?.ok) router.refresh();
    } catch (e) {
      setState({ error: e instanceof Error ? e.message : "Falha no envio. Tente novamente." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-mist">{PROOF_TYPES[proofType].hint}{needsFile ? " (obrigatório)" : " — anexos opcionais"}.</p>
      <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-night px-4 py-6 text-mist card-hover hover:text-fog">
        {proofType === "video" ? <FileVideo className="h-8 w-8" /> : <Camera className="h-8 w-8" />}
        <span className="font-medium">Toque para anexar {proofType === "video" ? "vídeo" : proofType === "screenshot" ? "captura de tela" : "foto ou vídeo"}</span>
        <span className="text-xs">Até {MAX_FILES} arquivos · máx. 50 MB cada</span>
      </button>
      <input ref={input} type="file" accept={accept} multiple className="sr-only" onChange={(e) => add(e.target.files)} aria-label="Selecionar arquivos" />
      {files.length ? (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm">
              {f.type.startsWith("video") ? <FileVideo className="h-4 w-4 text-mist" /> : <ImageIcon className="h-4 w-4 text-mist" />}
              <span className="flex-1 truncate">{f.name}</span>
              <span className="text-xs text-mist">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
              <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remover ${f.name}`} className="text-mist hover:text-bad"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="block">
        <span className="label">Observação (opcional)</span>
        <textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="Conte como foi, onde e quando realizou…" />
      </label>
      <button type="button" onClick={send} disabled={!!busy} className="btn-primary w-full">
        {busy ? <Spinner /> : <Upload className="h-4 w-4" />} {busy ?? (needsFile ? "Enviar comprovação" : "Informar que concluí")}
      </button>
      <FormMessage state={state} />
    </div>
  );
}
