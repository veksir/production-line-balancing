"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Task } from "@/lib/types"

interface TasksTableProps {
  tareas: Task[]
}

export function TasksTable({ tareas }: TasksTableProps) {
  if (tareas.length === 0) return null

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-lg">Tabla de Tareas</CardTitle>
        <CardDescription>Relación de tareas siguientes por actividad</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50">
              <tr>
                <th className="p-3 text-left font-semibold">Tarea</th>
                <th className="p-3 text-left font-semibold">Tiempo (s)</th>
                <th className="p-3 text-left font-semibold">Precedencias</th>
                <th className="p-3 text-left font-semibold">N° Tareas Siguientes</th>
                <th className="p-3 text-left font-semibold">Tareas Siguientes</th>
              </tr>
            </thead>
            <tbody>
              {tareas.map((tarea, idx) => (
                <tr key={tarea.id} className={idx % 2 === 0 ? "bg-secondary/20" : ""}>
                  <td className="p-3 font-mono font-semibold text-primary">{tarea.nombre}</td>
                  <td className="p-3">{tarea.tiempo}</td>
                  <td className="p-3 text-muted-foreground">
                    {tarea.precedencias.length > 0 ? tarea.precedencias.join(", ") : "-"}
                  </td>
                  <td className="p-3 text-center font-semibold">{tarea.tareasSiguientes.length}</td>
                  <td className="p-3 text-muted-foreground">
                    {tarea.tareasSiguientes.length > 0 ? tarea.tareasSiguientes.join(", ") : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
