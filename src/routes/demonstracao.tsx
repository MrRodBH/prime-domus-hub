import { createFileRoute } from "@tanstack/react-router";
import { DemoWorkspace } from "@/components/demo/DemoWorkspace";

export const Route = createFileRoute("/demonstracao")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Demonstração da plataforma — Real One" },
      {
        name: "description",
        content:
          "Demonstração interativa da plataforma Real One com dados fictícios de uma imobiliária.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: DemoWorkspace,
});
