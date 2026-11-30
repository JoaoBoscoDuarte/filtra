"use client";

import type { ParametroSchema } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

type Valor = number | boolean | string;

type Props = {
  esquema: Record<string, ParametroSchema>;
  valores: Record<string, Valor>;
  onChange: (chave: string, valor: Valor) => void;
  idBase: string;
};

const limitar = (v: number, min?: number, max?: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v));

/** Desenha os controles a partir do JSON schema do processo: slider, switch ou seletor. */
export function ParamsForm({ esquema, valores, onChange, idBase }: Props) {
  const entradas = Object.entries(esquema);
  if (!entradas.length) return <p className="text-sm text-muted-foreground">Sem parâmetros para ajustar.</p>;

  return (
    <div className="space-y-4">
      {entradas.map(([chave, s]) => {
        const id = `${idBase}-${chave}`;
        const rotulo = s.title ?? chave;
        const valor = valores[chave] ?? s.default;

        if (s.type === "boolean") {
          return (
            <div key={chave} className="flex items-center justify-between gap-3">
              <label htmlFor={id} className="text-sm">
                {rotulo}
                {s.description && <span className="block text-xs text-muted-foreground">{s.description}</span>}
              </label>
              <Switch id={id} checked={Boolean(valor)} onCheckedChange={(c) => onChange(chave, c)} />
            </div>
          );
        }

        if (s.enum) {
          return (
            <div key={chave} className="space-y-1.5">
              <label htmlFor={id} className="text-sm">{rotulo}</label>
              <Select value={String(valor)} onValueChange={(v) => v !== null && onChange(chave, v)}>
                <SelectTrigger id={id} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {s.enum.map((o) => (
                    <SelectItem key={o} value={o}>{o}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {s.description && <p className="text-xs text-muted-foreground">{s.description}</p>}
            </div>
          );
        }

        // número
        const passo = s.step ?? (s.type === "integer" ? 1 : 0.01);
        const num = Number(valor);
        return (
          <div key={chave} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={id} className="text-sm">{rotulo}</label>
              <Input
                id={id}
                type="number"
                inputMode="decimal"
                className="h-8 w-24 text-right tabular-nums"
                min={s.minimum}
                max={s.maximum}
                step={passo}
                value={Number.isFinite(num) ? num : ""}
                onChange={(e) => e.target.value !== "" && Number.isFinite(e.target.valueAsNumber) && onChange(chave, e.target.valueAsNumber)}
                onBlur={(e) => {
                  const v = e.target.valueAsNumber;
                  onChange(chave, Number.isFinite(v) ? limitar(v, s.minimum, s.maximum) : Number(s.default ?? s.minimum ?? 0));
                }}
              />
            </div>
            {s.minimum !== undefined && s.maximum !== undefined && (
              <Slider
                aria-label={rotulo}
                min={s.minimum}
                max={s.maximum}
                step={passo}
                value={[limitar(num, s.minimum, s.maximum)]}
                onValueChange={(v) => onChange(chave, Array.isArray(v) ? v[0] : v)}
              />
            )}
            {s.description && <p className="text-xs text-muted-foreground">{s.description}</p>}
          </div>
        );
      })}
    </div>
  );
}
