export interface Task {
  id: string
  nombre: string
  tiempo: number
  precedencias: string[]
  tareasSiguientes: string[]
}

export interface Station {
  id: number
  tareas: string[]
  tiempoUtilizado: number
  tiempoRestante: number
}

export interface ProductionParams {
  tiempoProduccionDia: number // minutos
  unidadesPorDia: number
}

export interface BalancingRules {
  mayorNumeroTareasSiguientes: boolean
  tareaConTiempoMayor: boolean
}

export interface BalancingStep {
  estacion: number
  tareaAsignada: string
  tiempoTarea: number
  tiempoRestante: number
  tareaFactibles: string[]
  reglaAplicada: string
}

export interface BalancingResult {
  estaciones: Station[]
  eficiencia: number
  clasificacion: "Insatisfactoria" | "Satisfactoria" | "Sobresaliente"
  numeroTeorico: number
  numeroReal: number
  pasos: BalancingStep[]
}
