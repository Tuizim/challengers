import Image from "next/image";
import { Field } from "@/components/ui";
import { AVATARS, avatarSrc } from "@/lib/avatars";

/** Nome + escolha do avatar (rádio nativo: funciona com teclado e leitor de tela). */
export function ProfileFields({ name, avatar }: { name?: string; avatar?: string | null }) {
  return (
    <>
      <Field label="Seu nome" hint="É assim que os amigos vão te ver.">
        <input className="input" name="name" autoComplete="nickname" defaultValue={name} minLength={2} maxLength={40} required />
      </Field>
      <fieldset>
        <legend className="label">Seu avatar</legend>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {AVATARS.map((a) => (
            <label key={a.id} className="relative block cursor-pointer">
              <input type="radio" name="avatar" value={a.id} defaultChecked={a.id === avatar} required className="peer sr-only" />
              <Image
                src={avatarSrc(a.id)}
                alt={a.label}
                width={384}
                height={384}
                unoptimized
                className="aspect-square w-full rounded-2xl opacity-70 transition-opacity hover:opacity-100 peer-checked:opacity-100 peer-checked:ring-2 peer-checked:ring-gold peer-checked:ring-offset-2 peer-checked:ring-offset-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white"
              />
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
