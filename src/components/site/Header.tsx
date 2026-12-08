import { SiteScope, TemplateHeader } from "@/components/site-templates/TemplateSite";
import { useSiteModel } from "@/components/site-templates/useSiteModel";

/** Header of the company's chosen template, for every public page. */
export function Header() {
  const model = useSiteModel();
  return <SiteScope model={model}><TemplateHeader model={model} /></SiteScope>;
}
