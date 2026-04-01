"use client";

import { useMemo, useState } from "react";
import { useCompanies } from "@/src/hooks/useCompanies";
import { useParams, useRouter, useSearchParams, usePathname } from "next/navigation";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/src/components/ui/dialog";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ScrollArea } from "@/src/components/ui/scroll-area";

export function CompanyAggregatorSelector() {
  const { data: companies, loading } = useCompanies();
  const params = useParams();
  const activeCompanyId = params.companyId;

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);

  const currentAggregated = useMemo(() => {
    const value = searchParams?.get("aggregatedCompanies") ?? "";
    return value.split(",").filter((v) => v && v !== activeCompanyId);
  }, [searchParams, activeCompanyId]);

  const updateAggregatedCompanies = (next: string[]) => {
    const paramsCopy = new URLSearchParams(searchParams?.toString() ?? "");
    if (next.length === 0) {
      paramsCopy.delete("aggregatedCompanies");
    } else {
      paramsCopy.set("aggregatedCompanies", next.join(","));
    }

    const query = paramsCopy.toString();
    const destination = query ? `${pathname ?? "/"}?${query}` : pathname ?? "/";

    router.push(destination);
    router.refresh();
  };

  const toggleCompany = (companyId: string, checked: boolean) => {
    const nextSet = new Set(currentAggregated);
    if (checked) {
      nextSet.add(companyId);
    } else {
      nextSet.delete(companyId);
    }
    updateAggregatedCompanies(Array.from(nextSet));
  };

  const selectedCount = currentAggregated.length;
  const activeCompany = companies.find((c) => c.company_id === activeCompanyId);

  if (loading) {
    return (
      <Button variant="outline" size="sm" disabled>
        Carregando...
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Agregar empresas {selectedCount > 0 ? `(${selectedCount})` : ""}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Selecionar Múltiplas Empresas</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground">Empresa ativa</h3>
            <p className="text-sm">{activeCompany?.name ?? activeCompanyId}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground">Empresas adicionais</h3>
            <ScrollArea className="h-48 w-full rounded-md border p-4">
              <div className="space-y-3">
                {companies
                  .filter((company) => company.company_id !== activeCompanyId)
                  .map((company) => (
                    <div key={company.company_id} className="flex items-center space-x-2">
                      <Checkbox
                        id={company.company_id}
                        checked={currentAggregated.includes(company.company_id)}
                        onCheckedChange={(checked) => toggleCompany(company.company_id, checked as boolean)}
                      />
                      <label
                        htmlFor={company.company_id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {company.name}
                      </label>
                    </div>
                  ))}
              </div>
            </ScrollArea>
          </div>
        </div>
        <DialogFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => updateAggregatedCompanies([])}
          >
            Limpar seleção
          </Button>
          <Button onClick={() => setOpen(false)}>
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}