// Formulário de Dados cadastrais (empresa ou corretor). Usado pelo painel e, somente leitura, pela demonstração.
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatInput, type Mask } from "@/components/demo/interactive/formats";
import { lookupPostalCode } from "@/components/demo/interactive/postal-lookup";
import { cadastroEmpresaSchema, UFS, type CadastroEmpresa } from "@/lib/cadastro-empresa";

type Endereco = CadastroEmpresa["endereco"];

export function DadosCadastraisForm({ inicial, podeEditar, salvando, onSalvar }: {
  inicial: CadastroEmpresa;
  podeEditar: boolean;
  salvando: boolean;
  onSalvar: (cadastro: CadastroEmpresa) => void;
}) {
  const [form, setForm] = useState<CadastroEmpresa>(inicial);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [cepAviso, setCepAviso] = useState("");
  const consulta = useRef<AbortController | null>(null);
  useEffect(() => () => consulta.current?.abort(), []);

  const set = <K extends keyof CadastroEmpresa>(campo: K, valor: CadastroEmpresa[K]) => setForm((f) => ({ ...f, [campo]: valor }));
  const setEnd = (campo: keyof Endereco, valor: string) => setForm((f) => ({ ...f, endereco: { ...f.endereco, [campo]: valor } }));
  const pj = form.tipo === "pj";

  async function buscarCep(valor: string) {
    setEnd("cep", valor.replace(/\D/g, ""));
    consulta.current?.abort();
    setCepAviso("");
    if (valor.replace(/\D/g, "").length !== 8) return;
    const controle = new AbortController();
    consulta.current = controle;
    try {
      const e = await lookupPostalCode(valor, controle.signal);
      if (controle.signal.aborted) return;
      // Só preenche o que está vazio: o que a pessoa já digitou é preservado.
      setForm((f) => ({ ...f, endereco: { ...f.endereco, rua: f.endereco.rua || e.street, bairro: f.endereco.bairro || e.district, cidade: f.endereco.cidade || e.city, uf: f.endereco.uf || e.region } }));
    } catch (erro) {
      if (!controle.signal.aborted) setCepAviso(erro instanceof Error ? erro.message : "Preencha o endereço manualmente.");
    }
  }

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    const r = cadastroEmpresaSchema.safeParse(form);
    if (!r.success) {
      const mapa: Record<string, string> = {};
      for (const i of r.error.issues) { const k = i.path.join("."); if (!mapa[k]) mapa[k] = i.message; }
      setErros(mapa);
      return;
    }
    setErros({});
    onSalvar(r.data);
  }

  const campo = (id: string, rotulo: string, valor: string, onChange: (v: string) => void, opts: { mask?: Mask; tipo?: string; obrigatorio?: boolean; erro?: string | undefined; dica?: string } = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{rotulo}{opts.obrigatorio ? " *" : ""}</Label>
      <Input id={id} type={opts.tipo ?? "text"} value={opts.mask ? formatInput(valor, opts.mask) : valor} disabled={!podeEditar} aria-invalid={opts.erro ? true : undefined}
        inputMode={opts.mask ? "numeric" : undefined} onChange={(e) => onChange(e.target.value)} />
      {opts.erro ? <p className="text-xs text-destructive" role="alert">{opts.erro}</p> : opts.dica ? <p className="text-xs text-muted-foreground">{opts.dica}</p> : null}
    </div>
  );

  return (
    <form onSubmit={enviar} className="mx-auto max-w-3xl space-y-5" noValidate>
      <div>
        <h2 className="font-heading text-lg font-semibold">Dados cadastrais</h2>
        <p className="text-sm text-muted-foreground">Informações da imobiliária ou do corretor responsável por esta conta. Os campos com * são obrigatórios.</p>
      </div>
      <Card><CardContent className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cad-tipo">Tipo de cadastro *</Label>
          <Select value={form.tipo} disabled={!podeEditar} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v === "pf" ? "pf" : "pj", documento: "" }))}>
            <SelectTrigger id="cad-tipo"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="pj">Imobiliária (pessoa jurídica)</SelectItem><SelectItem value="pf">Corretor(a) autônomo(a) (pessoa física)</SelectItem></SelectContent>
          </Select>
        </div>
        {campo("cad-doc", pj ? "CNPJ" : "CPF", form.documento, (v) => set("documento", v.replace(/[^0-9A-Za-z]/g, "")), { mask: pj ? "cnpj" : "cpf", obrigatorio: true, erro: erros["documento"] })}
        {campo("cad-nome", pj ? "Razão social" : "Nome completo", form.nome, (v) => set("nome", v), { obrigatorio: true, erro: erros["nome"] })}
        {campo("cad-fantasia", pj ? "Nome fantasia" : "Nome comercial", form.nomeComercial, (v) => set("nomeComercial", v), { dica: "Como a empresa é conhecida pelos clientes." })}
        {campo("cad-creci", "CRECI", form.creci, (v) => set("creci", v), { obrigatorio: true, erro: erros["creci"] })}
        <div className="space-y-1.5">
          <Label htmlFor="cad-uf">UF do CRECI *</Label>
          <Select value={form.creciUf} disabled={!podeEditar} onValueChange={(v) => set("creciUf", UFS.find((u) => u === v) ?? form.creciUf)}>
            <SelectTrigger id="cad-uf"><SelectValue /></SelectTrigger>
            <SelectContent>{UFS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {campo("cad-resp", pj ? "Responsável" : "Responsável técnico", form.responsavel, (v) => set("responsavel", v))}
      </CardContent></Card>

      <Card><CardContent className="grid gap-4 p-5 sm:grid-cols-2">
        <h3 className="font-semibold sm:col-span-2">Contato</h3>
        {campo("cad-email", "E-mail de contato", form.email, (v) => set("email", v), { tipo: "email", obrigatorio: true, erro: erros["email"] })}
        {campo("cad-whats", "WhatsApp", form.whatsapp, (v) => set("whatsapp", v.replace(/\D/g, "")), { mask: "phone", obrigatorio: true, erro: erros["whatsapp"] })}
        {campo("cad-tel", "Telefone", form.telefone, (v) => set("telefone", v.replace(/\D/g, "")), { mask: "phone", erro: erros["telefone"] })}
      </CardContent></Card>

      <Card><CardContent className="grid gap-4 p-5 sm:grid-cols-6">
        <h3 className="font-semibold sm:col-span-6">Endereço comercial</h3>
        <div className="sm:col-span-2">{campo("cad-cep", "CEP", form.endereco.cep, (v) => void buscarCep(v), { mask: "cep", erro: erros["endereco.cep"], dica: cepAviso || "O endereço é preenchido pelo CEP." })}</div>
        <div className="sm:col-span-4">{campo("cad-rua", "Rua", form.endereco.rua, (v) => setEnd("rua", v))}</div>
        <div className="sm:col-span-2">{campo("cad-num", "Número", form.endereco.numero, (v) => setEnd("numero", v))}</div>
        <div className="sm:col-span-4">{campo("cad-comp", "Complemento", form.endereco.complemento, (v) => setEnd("complemento", v))}</div>
        <div className="sm:col-span-2">{campo("cad-bairro", "Bairro", form.endereco.bairro, (v) => setEnd("bairro", v))}</div>
        <div className="sm:col-span-3">{campo("cad-cidade", "Cidade", form.endereco.cidade, (v) => setEnd("cidade", v))}</div>
        <div className="sm:col-span-1">{campo("cad-euf", "UF", form.endereco.uf, (v) => setEnd("uf", v.toUpperCase().slice(0, 2)))}</div>
      </CardContent></Card>

      {podeEditar
        ? <div className="flex justify-end"><Button type="submit" disabled={salvando}>{salvando ? "Salvando…" : "Salvar dados cadastrais"}</Button></div>
        : <p className="text-sm text-muted-foreground">Somente o administrador da empresa pode alterar estes dados.</p>}
    </form>
  );
}
