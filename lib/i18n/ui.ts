/**
 * Textos das peças compartilhadas da interface (cartões, botões, compartilhar, PDF, cookies).
 * "pt" é o padrão e precisa continuar idêntico ao texto original do site em português.
 */

export type Locale = "pt" | "es";

export interface UiStrings {
  htmlLang: string;
  clear: string;
  today: string;
  showResult: string;
  result: string;
  newTab: string;
  copyLink: string;
  linkCopied: string;
  linkCopyFail: string;
  copyResult: string;
  resultCopied: string;
  resultCopyFail: string;
  savePdf: string;
  savePdfTitle: string;
  printNote: (date: string, link: string) => string;
  printDateLocale: string;
  timeline: string;
  privacy: string;
  cookies: {
    bannerLabel: string;
    bannerOptional: string;
    bannerNecessaryOnly: string;
    privacyLink: string;
    settings: string;
    reject: string;
    acceptAll: string;
    title: string;
    close: string;
    necessary: string;
    necessaryDescription: string;
    analytics: string;
    analyticsDescription: string;
    marketing: string;
    marketingDescription: string;
    noneInUse: string;
    withdraw: string;
    cancel: string;
    savePreferences: string;
  };
}

export const UI_STRINGS: Record<Locale, UiStrings> = {
  pt: {
    htmlLang: "pt-BR",
    clear: "Limpar",
    today: "Hoje",
    showResult: "Mostrar resultado",
    result: "Resultado",
    newTab: "(abre em nova aba)",
    copyLink: "Copiar link",
    linkCopied: "Link copiado!",
    linkCopyFail: "Não foi possível copiar o link. Copie pela barra de endereço.",
    copyResult: "Copiar resultado",
    resultCopied: "Resultado copiado!",
    resultCopyFail: "Não foi possível copiar. Selecione o texto e copie manualmente.",
    savePdf: "Salvar PDF",
    savePdfTitle: "Abre a janela de impressão: escolha “Salvar como PDF”",
    printNote: (date, link) => `Gerado em ${date}. Resultado informativo: confirme prazos importantes. Link: ${link}`,
    printDateLocale: "pt-BR",
    timeline: "Linha do tempo",
    privacy: "Os cálculos são feitos no seu navegador. Nenhuma data é enviada ou armazenada. Não é preciso cadastro.",
    cookies: {
      bannerLabel: "Aviso de cookies",
      bannerOptional: "Usamos armazenamento necessário para o site funcionar e, com a sua permissão, serviços opcionais. ",
      bannerNecessaryOnly:
        "Este site usa apenas armazenamento necessário (para lembrar esta escolha). Não usamos cookies de análise nem de publicidade. ",
      privacyLink: "Política de Privacidade",
      settings: "Configurações",
      reject: "Rejeitar opcionais",
      acceptAll: "Aceitar todos",
      title: "Configurações de cookies",
      close: "Fechar",
      necessary: "Necessários",
      necessaryDescription: "Guardam apenas a sua escolha sobre cookies (chave cdd-consent no seu navegador). Sempre ativos.",
      analytics: "Análise",
      analyticsDescription: "Estatísticas de uso anônimas para melhorar o site.",
      marketing: "Marketing",
      marketingDescription: "Anúncios e medição de anúncios.",
      noneInUse:
        "No momento não usamos cookies ou serviços de análise nem de marketing. Se isso mudar, esta janela mostrará as novas opções e pediremos a sua escolha novamente.",
      withdraw: "Retirar consentimento",
      cancel: "Cancelar",
      savePreferences: "Salvar preferências",
    },
  },
  es: {
    htmlLang: "es",
    clear: "Borrar",
    today: "Hoy",
    showResult: "Ver resultado",
    result: "Resultado",
    newTab: "(se abre en una pestaña nueva)",
    copyLink: "Copiar enlace",
    linkCopied: "¡Enlace copiado!",
    linkCopyFail: "No se pudo copiar el enlace. Cópialo desde la barra de direcciones.",
    copyResult: "Copiar resultado",
    resultCopied: "¡Resultado copiado!",
    resultCopyFail: "No se pudo copiar. Selecciona el texto y cópialo manualmente.",
    savePdf: "Guardar PDF",
    savePdfTitle: "Abre la ventana de impresión: elige “Guardar como PDF”",
    printNote: (date, link) => `Generado el ${date}. Resultado informativo: confirma los plazos importantes. Enlace: ${link}`,
    printDateLocale: "es",
    timeline: "Línea de tiempo",
    privacy: "Los cálculos se hacen en tu navegador. Ninguna fecha se envía ni se guarda. No hace falta registrarse.",
    cookies: {
      bannerLabel: "Aviso de cookies",
      bannerOptional: "Usamos almacenamiento necesario para que el sitio funcione y, con tu permiso, servicios opcionales. ",
      bannerNecessaryOnly:
        "Este sitio solo usa almacenamiento necesario (para recordar esta elección). No usamos cookies de análisis ni de publicidad. ",
      privacyLink: "Política de privacidad (en portugués)",
      settings: "Configuración",
      reject: "Rechazar opcionales",
      acceptAll: "Aceptar todas",
      title: "Configuración de cookies",
      close: "Cerrar",
      necessary: "Necesarias",
      necessaryDescription: "Solo guardan tu elección sobre las cookies (clave cdd-consent en tu navegador). Siempre activas.",
      analytics: "Análisis",
      analyticsDescription: "Estadísticas de uso anónimas para mejorar el sitio.",
      marketing: "Marketing",
      marketingDescription: "Anuncios y medición de anuncios.",
      noneInUse:
        "Por ahora no usamos cookies ni servicios de análisis ni de marketing. Si eso cambia, esta ventana mostrará las nuevas opciones y te pediremos tu elección otra vez.",
      withdraw: "Retirar el consentimiento",
      cancel: "Cancelar",
      savePreferences: "Guardar preferencias",
    },
  },
};
