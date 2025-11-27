"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProductionParams } from "@/lib/types"

interface ProductionParamsProps {
  params: ProductionParams
  onParamsChange: (params: ProductionParams) => void
}

export function ProductionParamsInput({ params, onParamsChange }: ProductionParamsProps) {
  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-lg">Parámetros de Producción</CardTitle>
        <CardDescription>Configure los parámetros del proceso</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="tiempoProduccion">Tiempo de producción por día (minutos)</Label>
          <Input
            id="tiempoProduccion"
            type="number"
            placeholder="480"
            value={params.tiempoProduccionDia || ""}
            onChange={(e) => onParamsChange({ ...params, tiempoProduccionDia: Number.parseFloat(e.target.value) || 0 })}
            className="bg-secondary/50"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unidades">Unidades a producir por día</Label>
          <Input
            id="unidades"
            type="number"
            placeholder="400"
            value={params.unidadesPorDia || ""}
            onChange={(e) => onParamsChange({ ...params, unidadesPorDia: Number.parseFloat(e.target.value) || 0 })}
            className="bg-secondary/50"
          />
        </div>
      </CardContent>
    </Card>
  )
}
