import { Mail } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

/** Mostra o e-mail apenas se estiver configurado; caso contrário, um aviso honesto. */
export function ContactEmail() {
  const email = siteConfig.contactEmail as string;
  if (!email) {
    return (
      <p className="flex items-start gap-3 rounded-2xl bg-amber-soft p-4 text-[15px] text-ink">
        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#8a6100]" aria-hidden="true" />
        <span>
          <strong>E-mail em breve.</strong> O endereço de contato ainda está sendo configurado. Enquanto isso, nenhuma mensagem pode
          ser enviada por este site.
        </span>
      </p>
    );
  }
  return (
    <p className="flex items-center gap-3 rounded-2xl bg-accent-soft p-4 text-[15px]">
      <Mail className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      <span>
        Escreva para{" "}
        <a href={`mailto:${email}`} className="font-semibold text-accent-strong underline underline-offset-2">
          {email}
        </a>
      </span>
    </p>
  );
}
