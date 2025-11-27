import type { Task, Station, BalancingRules, BalancingStep, ProductionParams } from "./types"

export function calcularTiempoCiclo(params: ProductionParams): number {
  return (params.tiempoProduccionDia * 60) / params.unidadesPorDia
}

export function calcularEstacionesTeorico(tareas: Task[], tiempoCiclo: number): number {
  const sumaTiempos = tareas.reduce((sum, task) => sum + task.tiempo, 0)
  return Math.ceil(sumaTiempos / tiempoCiclo)
}

export function validarGrafoAciclico(tareas: Task[]): boolean {
  const visited = new Set<string>()
  const recStack = new Set<string>()

  function hasCycle(taskId: string): boolean {
    if (recStack.has(taskId)) return true
    if (visited.has(taskId)) return false

    visited.add(taskId)
    recStack.add(taskId)

    const task = tareas.find((t) => t.id === taskId)
    if (task) {
      for (const siguiente of task.tareasSiguientes) {
        if (hasCycle(siguiente)) return true
      }
    }

    recStack.delete(taskId)
    return false
  }

  for (const task of tareas) {
    if (hasCycle(task.id)) return false
  }

  return true
}

export function calcularTareasSiguientes(tareas: Task[]): Task[] {
  const tasksMap = new Map(tareas.map((t) => [t.id, { ...t, tareasSiguientes: [] as string[] }]))

  for (const task of tareas) {
    for (const precedencia of task.precedencias) {
      const precedenciaTask = tasksMap.get(precedencia)
      if (precedenciaTask) {
        precedenciaTask.tareasSiguientes.push(task.id)
      }
    }
  }

  return Array.from(tasksMap.values())
}

function obtenerTareasFactibles(tareasRestantes: Task[], tareasAsignadas: Set<string>, tiempoRestante: number): Task[] {
  return tareasRestantes.filter((task) => {
    // Verificar tiempo de ciclo
    if (task.tiempo > tiempoRestante) return false

    // Verificar precedencias
    return task.precedencias.every((prec) => tareasAsignadas.has(prec))
  })
}

function seleccionarTarea(tareasFactibles: Task[], reglas: BalancingRules): { tarea: Task; regla: string } {
  if (tareasFactibles.length === 0) {
    throw new Error("No hay tareas factibles")
  }

  if (tareasFactibles.length === 1) {
    return { tarea: tareasFactibles[0], regla: "Única tarea factible" }
  }

  let candidatos = [...tareasFactibles]
  const reglasAplicadas: string[] = []

  // Regla 1: Mayor número de tareas siguientes
  if (reglas.mayorNumeroTareasSiguientes) {
    const maxSiguientes = Math.max(...candidatos.map((t) => t.tareasSiguientes.length))
    candidatos = candidatos.filter((t) => t.tareasSiguientes.length === maxSiguientes)
    reglasAplicadas.push(`Mayor tareas siguientes (${maxSiguientes})`)

    if (candidatos.length === 1) {
      return { tarea: candidatos[0], regla: reglasAplicadas.join(" → ") }
    }
  }

  // Regla 2: Tarea con tiempo mayor
  if (reglas.tareaConTiempoMayor) {
    const maxTiempo = Math.max(...candidatos.map((t) => t.tiempo))
    candidatos = candidatos.filter((t) => t.tiempo === maxTiempo)
    reglasAplicadas.push(`Mayor tiempo (${maxTiempo}s)`)

    if (candidatos.length === 1) {
      return { tarea: candidatos[0], regla: reglasAplicadas.join(" → ") }
    }
  }

  // Desempate aleatorio
  const tareaSeleccionada = candidatos[Math.floor(Math.random() * candidatos.length)]
  reglasAplicadas.push("Selección aleatoria")

  return { tarea: tareaSeleccionada, regla: reglasAplicadas.join(" → ") }
}

export function ejecutarBalanceo(
  tareas: Task[],
  tiempoCiclo: number,
  reglas: BalancingRules,
): { estaciones: Station[]; pasos: BalancingStep[] } {
  const estaciones: Station[] = []
  const pasos: BalancingStep[] = []
  const tareasAsignadas = new Set<string>()
  let tareasRestantes = [...tareas]

  let estacionActual = 1
  let tiempoRestante = tiempoCiclo
  let tareasEnEstacion: string[] = []

  while (tareasRestantes.length > 0) {
    const tareasFactibles = obtenerTareasFactibles(tareasRestantes, tareasAsignadas, tiempoRestante)

    if (tareasFactibles.length === 0) {
      // Cerrar estación actual y abrir nueva
      if (tareasEnEstacion.length > 0) {
        estaciones.push({
          id: estacionActual,
          tareas: [...tareasEnEstacion],
          tiempoUtilizado: tiempoCiclo - tiempoRestante,
          tiempoRestante,
        })
      }

      estacionActual++
      tiempoRestante = tiempoCiclo
      tareasEnEstacion = []
      continue
    }

    const { tarea, regla } = seleccionarTarea(tareasFactibles, reglas)

    // Asignar tarea
    tareasEnEstacion.push(tarea.id)
    tareasAsignadas.add(tarea.id)
    tiempoRestante -= tarea.tiempo
    tareasRestantes = tareasRestantes.filter((t) => t.id !== tarea.id)

    // Registrar paso
    pasos.push({
      estacion: estacionActual,
      tareaAsignada: tarea.id,
      tiempoTarea: tarea.tiempo,
      tiempoRestante,
      tareaFactibles: tareasFactibles.map((t) => t.id),
      reglaAplicada: regla,
    })
  }

  // Cerrar última estación
  if (tareasEnEstacion.length > 0) {
    estaciones.push({
      id: estacionActual,
      tareas: [...tareasEnEstacion],
      tiempoUtilizado: tiempoCiclo - tiempoRestante,
      tiempoRestante,
    })
  }

  return { estaciones, pasos }
}

export function calcularEficiencia(tareas: Task[], tiempoCiclo: number, numeroEstaciones: number): number {
  const sumaTiempos = tareas.reduce((sum, task) => sum + task.tiempo, 0)
  return (sumaTiempos / (tiempoCiclo * numeroEstaciones)) * 100
}

export function clasificarEficiencia(eficiencia: number): "Insatisfactoria" | "Satisfactoria" | "Sobresaliente" {
  if (eficiencia >= 90) return "Sobresaliente"
  if (eficiencia >= 60) return "Satisfactoria"
  return "Insatisfactoria"
}
