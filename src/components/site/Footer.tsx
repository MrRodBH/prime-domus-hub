import { SiteScope, TemplateFooter } from "@/components/site-templates/TemplateSite";
import { useSiteModel } from "@/components/site-templates/useSiteModel";

/** Footer of the company's chosen template, for every public page. */
export function Footer() {
  const model = useSiteModel();
  return <SiteScope model={model}><TemplateFooter model={model} /></SiteScope>;
}
