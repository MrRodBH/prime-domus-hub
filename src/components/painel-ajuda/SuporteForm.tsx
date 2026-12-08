// Formulário de chamado ao suporte da plataforma. A apresentação é a mesma no painel e na demonstração.
import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ASSUNTOS_SUPORTE, MENSAGEM_SUPORTE_MAX, MENSAGEM_SUPORTE_MIN, type AssuntoSuporte } from "@/lib/painel-suporte";

export function SuporteForm({ enviando, onEnviar, enviado }: {
  enviando: boolean;
  /** Recebe o chamado; devolve true quando foi enviado, para limpar o formulário. */
  onEnviar: (chamado: { assunto: AssuntoSuporte; mensagem: string }) => void;
  enviado: boolean;
}) {
  const [assunto, setAssunto] = useState<AssuntoSuporte>("duvida");
  const [mensagem, setMensagem] = useState("");
  const texto = mensagem.trim();
  const valido = texto.length >= MENSAGEM_SUPORTE_MIN && texto.length <= MENSAGEM_SUPORTE_MAX;

  if (enviado) {
    return (
      <Card className="mx-auto max-w-2xl"><CardContent className="p-8 text-center" role="status">
        <h2 className="font-heading text-lg font-semibold">Chamado enviado</h2>
        <p className="mt-2 text-sm text-muted-foreground">Recebemos sua mensagem. A resposta chega no e-mail da sua conta.</p>
      </CardContent></Card>
    );
  }
  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent className="space-y-5 p-6">
        <p className="text-sm text-muted-foreground">Descreva sua dúvida ou o problema. O chamado é enviado à equipe do Real One com a identificação da sua imobiliária, e a resposta chega no e-mail da sua conta.</p>
        <div className="space-y-2">
          <Label htmlFor="suporte-assunto">Assunto</Label>
          <Select value={assunto} onValueChange={(v) => setAssunto(v as AssuntoSuporte)}>
            <SelectTrigger id="suporte-assunto"><SelectValue /></SelectTrigger>
            <SelectContent>{ASSUNTOS_SUPORTE.map((a) => <SelectItem key={a.valor} value={a.valor}>{a.rotulo}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="suporte-mensagem">Mensagem</Label>
          <Textarea id="suporte-mensagem" rows={8} value={mensagem} maxLength={MENSAGEM_SUPORTE_MAX} onChange={(e) => setMensagem(e.target.value)} placeholder="Conte o que você precisa, em que tela está e o que aconteceu." />
          <p className="text-xs text-muted-foreground">{texto.length < MENSAGEM_SUPORTE_MIN ? `Escreva pelo menos ${MENSAGEM_SUPORTE_MIN} caracteres.` : `${texto.length} de ${MENSAGEM_SUPORTE_MAX} caracteres.`}</p>
        </div>
        <Button disabled={!valido || enviando} onClick={() => onEnviar({ assunto, mensagem: texto })}><Send className="mr-2 h-4 w-4" />{enviando ? "Enviando…" : "Enviar chamado"}</Button>
      </CardContent>
    </Card>
  );
}
