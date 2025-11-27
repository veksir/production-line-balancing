"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import type { Task } from "@/lib/types"

interface TaskInputProps {
  tareas: Task[]
  onTareasChange: (tareas: Task[]) => void
}

export function TaskInput({ tareas, onTareasChange }: TaskInputProps) {
  const [nombre, setNombre] = useState("")
  const [tiempo, setTiempo] = useState("")
  const [precedencias, setPrecedencias] = useState<string[]>([])
  const [precedenciaInput, setPrecedenciaInput] = useState("")

  const agregarPrecedencia = () => {
    if (precedenciaInput && !precedencias.includes(precedenciaInput)) {
      setPrecedencias([...precedencias, precedenciaInput.toUpperCase()])
      setPrecedenciaInput("")
    }
  }

  const eliminarPrecedencia = (prec: string) => {
    setPrecedencias(precedencias.filter((p) => p !== prec))
  }

  const agregarTarea = () => {
    if (!nombre || !tiempo) return

    const nuevaTarea: Task = {
      id: nombre.toUpperCase(),
      nombre: nombre.toUpperCase(),
      tiempo: Number.parseFloat(tiempo),
      precedencias: [...precedencias],
      tareasSiguientes: [],
    }

    onTareasChange([...tareas, nuevaTarea])
    setNombre("")
    setTiempo("")
    setPrecedencias([])
  }

  const eliminarTarea = (id: string) => {
    onTareasChange(tareas.filter((t) => t.id !== id))
  }

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-lg">Gestión de Tareas</CardTitle>
        <CardDescription>Ingrese las actividades del proceso productivo</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de Tarea</Label>
            <Input
              id="nombre"
              placeholder="A, B, C, ..."
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="bg-secondary/50"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tiempo">Tiempo (segundos)</Label>
            <Input
              id="tiempo"
              type="number"
              placeholder="120"
              value={tiempo}
              onChange={(e) => setTiempo(e.target.value)}
              className="bg-secondary/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="precedencia">Precedencias</Label>
          <div className="flex gap-2">
            <Input
              id="precedencia"
              placeholder="Tarea que debe ejecutarse antes"
              value={precedenciaInput}
              onChange={(e) => setPrecedenciaInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), agregarPrecedencia())}
              className="bg-secondary/50"
            />
            <Button onClick={agregarPrecedencia} size="icon" variant="secondary">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {precedencias.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {precedencias.map((prec) => (
                <Badge key={prec} variant="secondary" className="gap-1">
                  {prec}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => eliminarPrecedencia(prec)} />
                </Badge>
              ))}
            </div>
          )}
        </div>

        <Button onClick={agregarTarea} className="w-full">
          Agregar Tarea
        </Button>

        {tareas.length > 0 && (
          <div className="space-y-2">
            <Label>Tareas Ingresadas ({tareas.length})</Label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {tareas.map((tarea) => (
                <div
                  key={tarea.id}
                  className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-border/50"
                >
                  <div className="flex-1">
                    <div className="font-mono font-semibold text-primary">{tarea.nombre}</div>
                    <div className="text-sm text-muted-foreground">
                      Tiempo: {tarea.tiempo}s
                      {tarea.precedencias.length > 0 && (
                        <span className="ml-2">| Precedencias: {tarea.precedencias.join(", ")}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => eliminarTarea(tarea.id)}
                    size="icon"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
