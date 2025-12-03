"use client"

import { useState } from "react"
import type { Task, ProductionParams, BalancingRules, BalancingResult } from "@/lib/types"
import { TaskInput } from "@/components/task-input"
import { ProductionParamsInput } from "@/components/production-params"
import { BalancingRulesSelector } from "@/components/balancing-rules"
import { PrecedenceDiagram } from "@/components/precedence-diagram"
import { TasksTable } from "@/components/tasks-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  calcularTiempoCiclo,
  calcularEstacionesTeorico,
  validarGrafoAciclico,
  calcularTareasSiguientes,
  ejecutarBalanceo,
  calcularEficiencia,
  clasificarEficiencia,
} from "@/lib/balancing-engine"
import { AlertCircle, Play } from "lucide-react"

export default function Home() {
  const [tareas, setTareas] = useState<Task[]>([])
  const [params, setParams] = useState<ProductionParams>({
    tiempoProduccionDia: 0,
    unidadesPorDia: 0,
  })
  const [rules, setRules] = useState<BalancingRules>({
    mayorNumeroTareasSiguientes: true,
    tareaConTiempoMayor: true,
  })
  const [result, setResult] = useState<BalancingResult | null>(null)
  const [error, setError] = useState<string>("")

  const ejecutarSimulacion = () => {
    setError("")
    setResult(null)

    // Validaciones
    if (tareas.length === 0) {
      setError("Debe ingresar al menos una tarea")
      return
    }

    if (params.tiempoProduccionDia <= 0 || params.unidadesPorDia <= 0) {
      setError("Los parámetros de producción deben ser mayores a cero")
      return
    }

    // Validar grafo acíclico
    const tareasConSiguientes = calcularTareasSiguientes(tareas)
    if (!validarGrafoAciclico(tareasConSiguientes)) {
      setError("Las precedencias forman un ciclo. Verifique las dependencias.")
      return
    }

    // Calcular tiempo de ciclo
    const tiempoCiclo = calcularTiempoCiclo(params)

    // Verificar que todas las tareas puedan ejecutarse
    const tareaNoFactible = tareasConSiguientes.find((t) => t.tiempo > tiempoCiclo)
    if (tareaNoFactible) {
      setError(
        `La tarea ${tareaNoFactible.id} (${tareaNoFactible.tiempo}s) excede el tiempo de ciclo (${tiempoCiclo.toFixed(2)}s)`,
      )
      return
    }

    // Calcular estaciones teóricas
    const numeroTeorico = calcularEstacionesTeorico(tareasConSiguientes, tiempoCiclo)

    // Ejecutar balanceo
    const { estaciones, pasos } = ejecutarBalanceo(tareasConSiguientes, tiempoCiclo, rules)

    // Calcular eficiencia
    const eficiencia = calcularEficiencia(tareasConSiguientes, tiempoCiclo, estaciones.length)
    const clasificacion = clasificarEficiencia(eficiencia)

    setResult({
      estaciones,
      eficiencia,
      clasificacion,
      numeroTeorico,
      numeroReal: estaciones.length,
      pasos,
    })
  }

  const tiempoCiclo = params.tiempoProduccionDia > 0 && params.unidadesPorDia > 0 ? calcularTiempoCiclo(params) : 0

  const tareasConSiguientes = tareas.length > 0 ? calcularTareasSiguientes(tareas) : []
  const numeroTeorico =
    tiempoCiclo > 0 && tareasConSiguientes.length > 0 ? calcularEstacionesTeorico(tareasConSiguientes, tiempoCiclo) : 0

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-primary">Laboratorio de Balanceo de Líneas de Producción</h1>
          <p className="text-muted-foreground mt-1">Sistema de simulación para procesos estocásticos</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <TaskInput tareas={tareas} onTareasChange={setTareas} />
          </div>
          <div className="space-y-6">
            <ProductionParamsInput params={params} onParamsChange={setParams} />
            <BalancingRulesSelector rules={rules} onRulesChange={setRules} />
          </div>
        </div>

        {tareasConSiguientes.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <PrecedenceDiagram tareas={tareasConSiguientes} estaciones={result?.estaciones} />
            <TasksTable tareas={tareasConSiguientes} />
          </div>
        )}

        {tiempoCiclo > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Tiempo de Ciclo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {tiempoCiclo.toFixed(2)} <span className="text-lg text-muted-foreground">seg/unidad</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-accent/30 bg-accent/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Estaciones Teóricas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent">
                  {numeroTeorico} <span className="text-lg text-muted-foreground">estaciones</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="mb-8">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          onClick={ejecutarSimulacion}
          size="lg"
          className="w-full mb-8"
          disabled={tareas.length === 0 || params.tiempoProduccionDia <= 0 || params.unidadesPorDia <= 0}
        >
          <Play className="mr-2 h-5 w-5" />
          Ejecutar Balanceo de Línea
        </Button>

        {result && (
          <div className="space-y-6">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Resultados del Balanceo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-secondary/30 rounded-lg border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Estaciones Teóricas</div>
                    <div className="text-2xl font-bold">{result.numeroTeorico}</div>
                  </div>
                  <div className="p-4 bg-secondary/30 rounded-lg border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Estaciones Reales</div>
                    <div className="text-2xl font-bold text-primary">{result.numeroReal}</div>
                  </div>
                  <div className="p-4 bg-secondary/30 rounded-lg border border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">Eficiencia</div>
                    <div className="text-2xl font-bold text-accent">{result.eficiencia.toFixed(2)}%</div>
                    <div
                      className={`text-sm mt-1 ${
                        result.clasificacion === "Sobresaliente"
                          ? "text-green-400"
                          : result.clasificacion === "Satisfactoria"
                            ? "text-yellow-400"
                            : "text-red-400"
                      }`}
                    >
                      {result.clasificacion}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3 text-lg">Asignación por Estaciones</h3>
                  <div className="space-y-3">
                    {result.estaciones.map((estacion) => (
                      <div key={estacion.id} className="p-4 bg-card border border-border/50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-primary">Estación {estacion.id}</div>
                          <div className="text-sm text-muted-foreground">
                            Tiempo utilizado: {estacion.tiempoUtilizado.toFixed(2)}s / {tiempoCiclo.toFixed(2)}s
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {estacion.tareas.map((tareaId) => {
                            const tarea = tareasConSiguientes.find((t) => t.id === tareaId)
                            return (
                              <div
                                key={tareaId}
                                className="px-3 py-1 bg-primary/20 text-primary rounded-md font-mono text-sm"
                              >
                                {tareaId} ({tarea?.tiempo}s)
                              </div>
                            )
                          })}
                        </div>
                        <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${(estacion.tiempoUtilizado / tiempoCiclo) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3 text-lg">Proceso de Asignación</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-secondary/50">
                        <tr>
                          <th className="p-2 text-left">Paso</th>
                          <th className="p-2 text-left">Estación</th>
                          <th className="p-2 text-left">Tarea</th>
                          <th className="p-2 text-left">Tiempo</th>
                          <th className="p-2 text-left">Restante</th>
                          <th className="p-2 text-left">Regla Aplicada</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.pasos.map((paso, idx) => (
                          <tr key={idx} className="border-t border-border/50">
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-2 font-mono">{paso.estacion}</td>
                            <td className="p-2 font-mono font-semibold text-primary">{paso.tareaAsignada}</td>
                            <td className="p-2">{paso.tiempoTarea}s</td>
                            <td className="p-2">{paso.tiempoRestante.toFixed(2)}s</td>
                            <td className="p-2 text-xs text-muted-foreground">{paso.reglaAplicada}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
