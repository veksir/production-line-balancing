"use client"

import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import type { BalancingRules } from "@/lib/types"

interface BalancingRulesProps {
  rules: BalancingRules
  onRulesChange: (rules: BalancingRules) => void
}

export function BalancingRulesSelector({ rules, onRulesChange }: BalancingRulesProps) {
  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-lg">Reglas de Asignación</CardTitle>
        <CardDescription>Seleccione las reglas secundarias para desempates</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox id="precedencia" checked={true} disabled />
            <Label htmlFor="precedencia" className="font-normal cursor-not-allowed opacity-70">
              Precedencia (Obligatoria)
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="tiempoCiclo" checked={true} disabled />
            <Label htmlFor="tiempoCiclo" className="font-normal cursor-not-allowed opacity-70">
              Tiempo de ciclo (Obligatoria)
            </Label>
          </div>
          <div className="h-px bg-border/50 my-4" />
          <div className="flex items-center space-x-2">
            <Checkbox
              id="tareasSiguientes"
              checked={rules.mayorNumeroTareasSiguientes}
              onCheckedChange={(checked) =>
                onRulesChange({ ...rules, mayorNumeroTareasSiguientes: checked as boolean })
              }
            />
            <Label htmlFor="tareasSiguientes" className="font-normal cursor-pointer">
              Mayor número de tareas siguientes
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="tiempoMayor"
              checked={rules.tareaConTiempoMayor}
              onCheckedChange={(checked) => onRulesChange({ ...rules, tareaConTiempoMayor: checked as boolean })}
            />
            <Label htmlFor="tiempoMayor" className="font-normal cursor-pointer">
              Tarea con tiempo mayor
            </Label>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
