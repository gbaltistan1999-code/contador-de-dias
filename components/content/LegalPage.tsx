import type { ReactNode } from "react";
import type { Crumb } from "./blocks";
import { Container, JsonLd, Prose } from "./blocks";
import { Hero } from "./visuals";
import { siteConfig } from "@/lib/site-config";
import { webPageSchema } from "@/lib/seo";
import type { SitePage } from "@/data/pages";

export function LegalPage({
  page,
  title,
  intro,
  children,
  showUpdated = true,
}: {
  page: SitePage;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  showUpdated?: boolean;
}) {
  const crumbs: Crumb[] = [{ name: page.label, path: page.path }];
  return (
    <>
      <JsonLd data={webPageSchema(page)} />
      <Hero
        title={title}
        breadcrumbs={crumbs}
        intro={intro}
        meta={showUpdated ? <>Última atualização: {siteConfig.legalLastUpdated}</> : undefined}
      />
      <Container className="mt-12">
        <Prose className="mx-auto">{children}</Prose>
      </Container>
    </>
  );
}
