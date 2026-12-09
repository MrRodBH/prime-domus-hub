import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ProofRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:items-center">
      <span className="text-sm text-muted-foreground">{label}</span>
      <code className="overflow-x-auto rounded bg-muted px-3 py-2 text-xs">{value}</code>
      <Button
        size="icon"
        variant="outline"
        aria-label={`Copiar ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            toast.success(`${label} copiado.`);
          } catch {
            toast.error("Não foi possível copiar. Selecione o valor e copie manualmente.");
          }
        }}
      >
        <Copy className="size-4" />
      </Button>
    </div>
  );
}
