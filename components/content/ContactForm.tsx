"use client";

import { useId, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { inputClass, labelClass } from "@/components/tool/ui";

/**
 * Formulário que apenas abre o aplicativo de e-mail do visitante (mailto:).
 * Nada é enviado pelo site. Só aparece quando há um e-mail configurado.
 */
export function ContactForm() {
  const email = siteConfig.contactEmail as string;
  const id = useId();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  if (!email) return null;

  return (
    <form
      className="not-prose mt-6 space-y-4 rounded-2xl border border-line bg-white p-5 shadow-soft"
      onSubmit={(e) => {
        e.preventDefault();
        const href = `mailto:${email}?subject=${encodeURIComponent(subject || "Contato pelo site")}&body=${encodeURIComponent(message)}`;
        window.location.href = href;
        setOpened(true);
      }}
    >
      <p className="text-sm text-muted">
        Este formulário não envia nada pelo site: ele apenas abre o seu aplicativo de e-mail com a mensagem preenchida. O envio é
        feito por você.
      </p>
      <div>
        <label htmlFor={`${id}-assunto`} className={labelClass}>
          Assunto
        </label>
        <input id={`${id}-assunto`} className={inputClass} value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${id}-mensagem`} className={labelClass}>
          Mensagem
        </label>
        <textarea
          id={`${id}-mensagem`}
          rows={5}
          required
          className={`${inputClass} h-auto py-3`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button type="submit" className="min-h-12 rounded-xl bg-accent px-6 font-semibold text-white hover:bg-accent-strong">
        Abrir meu aplicativo de e-mail
      </button>
      {opened && (
        <p role="status" className="text-sm text-ink-soft">
          Se o aplicativo de e-mail não abriu, escreva diretamente para {email}.
        </p>
      )}
    </form>
  );
}
