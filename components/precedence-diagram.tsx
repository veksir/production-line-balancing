"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react"
import type { Task, Station } from "@/lib/types"

interface PrecedenceDiagramProps {
  tareas: Task[]
  estaciones?: Station[]
}

interface Node {
  id: string
  x: number
  y: number
  tiempo: number
  nivel: number
  estacion?: number
}

interface Edge {
  from: string
  to: string
}

export function PrecedenceDiagram({ tareas, estaciones }: PrecedenceDiagramProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current || tareas.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Usar el tamaño completo del contenedor
    const container = containerRef.current
    const width = container.clientWidth
    const height = Math.max(600, container.clientHeight) // Mínimo 600px de altura
    
    canvas.width = width * window.devicePixelRatio
    canvas.height = height * window.devicePixelRatio
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    ctx.clearRect(0, 0, width, height)

    // Aplicar transformaciones de zoom y pan
    ctx.save()
    ctx.translate(pan.x, pan.y)
    ctx.scale(zoom, zoom)

    // Calcular posiciones con más espacio
    const nodes = calculateNodePositions(tareas, width, height)
    const edges = calculateEdges(tareas)

    // Map tasks to stations
    const tareaToEstacion = new Map<string, number>()
    if (estaciones) {
      estaciones.forEach((estacion) => {
        estacion.tareas.forEach((tareaId) => {
          tareaToEstacion.set(tareaId, estacion.id)
        })
      })
    }

    // Draw edges first (behind nodes)
    edges.forEach((edge) => {
      const fromNode = nodes.find((n) => n.id === edge.from)
      const toNode = nodes.find((n) => n.id === edge.to)
      if (!fromNode || !toNode) return

      drawArrow(ctx, fromNode, toNode)
    })

    // Draw nodes on top
    nodes.forEach((node) => {
      const estacionId = tareaToEstacion.get(node.id)
      drawNode(ctx, node, estacionId)
    })

    ctx.restore()
  }, [tareas, estaciones, zoom, pan])

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const zoomFactor = 0.1
    const newZoom = e.deltaY < 0 ? zoom * (1 + zoomFactor) : zoom * (1 - zoomFactor)
    setZoom(Math.max(0.5, Math.min(3, newZoom)))
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return // Solo botón izquierdo
    setIsDragging(true)
    setLastPanPoint({ x: e.clientX - pan.x, y: e.clientY - pan.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setPan({
      x: e.clientX - lastPanPoint.x,
      y: e.clientY - lastPanPoint.y
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const resetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const zoomIn = () => setZoom(prev => Math.min(3, prev * 1.2))
  const zoomOut = () => setZoom(prev => Math.max(0.5, prev * 0.8))

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-lg">Diagrama de Precedencia</CardTitle>
          <CardDescription>Visualización de dependencias entre tareas</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={zoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground min-w-[60px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <Button variant="outline" size="icon" onClick={zoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={resetView}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div 
          ref={containerRef}
          className="relative w-full rounded-lg overflow-hidden bg-secondary/20"
          style={{ height: "70vh", minHeight: "500px" }} // Mayor altura por defecto
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <canvas
            ref={canvasRef}
            className={`cursor-${isDragging ? 'grabbing' : 'grab'} block`}
          />
          {tareas.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              Ingrese tareas para generar el diagrama de precedencia
            </div>
          )}
        </div>
        {estaciones && estaciones.length > 0 && (
          <div className="flex flex-wrap gap-4 p-4 border-t">
            {estaciones.map((estacion) => (
              <div key={estacion.id} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: getStationColor(estacion.id) }} />
                <span className="text-sm text-muted-foreground">Estación {estacion.id}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function calculateNodePositions(tareas: Task[], width: number, height: number): Node[] {
  // Build adjacency map for topological sort
  const inDegree = new Map<string, number>()
  const adjList = new Map<string, string[]>()

  tareas.forEach((task) => {
    inDegree.set(task.id, task.precedencias.length)
    if (!adjList.has(task.id)) {
      adjList.set(task.id, [])
    }
  })

  tareas.forEach((task) => {
    task.tareasSiguientes.forEach((siguiente) => {
      if (!adjList.has(task.id)) {
        adjList.set(task.id, [])
      }
      adjList.get(task.id)!.push(siguiente)
    })
  })

  // Topological sort to determine levels
  const levels: string[][] = []
  const queue: string[] = []

  tareas.forEach((task) => {
    if ((inDegree.get(task.id) || 0) === 0) {
      queue.push(task.id)
    }
  })

  const tempInDegree = new Map(inDegree)

  while (queue.length > 0) {
    const levelSize = queue.length
    const currentLevel: string[] = []

    for (let i = 0; i < levelSize; i++) {
      const taskId = queue.shift()!
      currentLevel.push(taskId)

      const neighbors = adjList.get(taskId) || []
      neighbors.forEach((neighbor) => {
        const degree = tempInDegree.get(neighbor) || 0
        tempInDegree.set(neighbor, degree - 1)
        if (tempInDegree.get(neighbor) === 0) {
          queue.push(neighbor)
        }
      })
    }

    levels.push(currentLevel)
  }

  // Position nodes with better spacing
  const nodes: Node[] = []
  const nodeRadius = 35 // Ligeramente más pequeño para mejor espaciado
  const horizontalPadding = 80
  const verticalPadding = 100
  const levelHeight = (height - 2 * verticalPadding) / Math.max(levels.length - 1, 1)

  levels.forEach((level, levelIndex) => {
    const levelWidth = width - 2 * horizontalPadding
    const spacing = levelWidth / (level.length + 1)

    level.forEach((taskId, indexInLevel) => {
      const task = tareas.find((t) => t.id === taskId)
      if (!task) return

      nodes.push({
        id: taskId,
        x: horizontalPadding + spacing * (indexInLevel + 1),
        y: verticalPadding + (levelIndex * levelHeight),
        tiempo: task.tiempo,
        nivel: levelIndex,
      })
    })
  })

  return nodes
}

function calculateEdges(tareas: Task[]): Edge[] {
  const edges: Edge[] = []

  tareas.forEach((task) => {
    task.precedencias.forEach((precedencia) => {
      edges.push({
        from: precedencia,
        to: task.id,
      })
    })
  })

  return edges
}

function drawNode(ctx: CanvasRenderingContext2D, node: Node, estacionId?: number) {
  const radius = 35

  // Draw circle
  ctx.beginPath()
  ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI)

  if (estacionId) {
    ctx.fillStyle = getStationColor(estacionId)
  } else {
    ctx.fillStyle = "#6366f1"
  }
  ctx.fill()

  ctx.strokeStyle = "#ffffff"
  ctx.lineWidth = 3
  ctx.stroke()

  // Draw text with better contrast
  ctx.fillStyle = "#ffffff"
  ctx.font = "bold 14px sans-serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(node.id, node.x, node.y - 10)

  ctx.font = "11px sans-serif"
  ctx.fillText(`${node.tiempo}s`, node.x, node.y + 12)
}

function drawArrow(ctx: CanvasRenderingContext2D, fromNode: Node, toNode: Node) {
  const headLength = 12
  const angle = Math.atan2(toNode.y - fromNode.y, toNode.x - fromNode.x)
  const radius = 35

  // Adjust start and end points to be on circle edge
  const startX = fromNode.x + radius * Math.cos(angle)
  const startY = fromNode.y + radius * Math.sin(angle)
  const endX = toNode.x - radius * Math.cos(angle)
  const endY = toNode.y - radius * Math.sin(angle)

  // Draw line with better visibility
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(endX, endY)
  ctx.strokeStyle = "#4b5563" // Color más oscuro para mejor contraste
  ctx.lineWidth = 2.5
  ctx.stroke()

  // Draw arrowhead
  ctx.beginPath()
  ctx.moveTo(endX, endY)
  ctx.lineTo(endX - headLength * Math.cos(angle - Math.PI / 6), endY - headLength * Math.sin(angle - Math.PI / 6))
  ctx.lineTo(endX - headLength * Math.cos(angle + Math.PI / 6), endY - headLength * Math.sin(angle + Math.PI / 6))
  ctx.closePath()
  ctx.fillStyle = "#4b5563"
  ctx.fill()
}

function getStationColor(stationId: number): string {
  const colors = [
    "#a855f7", // purple
    "#06b6d4", // cyan
    "#eab308", // yellow
    "#f97316", // orange
    "#ec4899", // pink
    "#10b981", // emerald
    "#3b82f6", // blue
    "#f43f5e", // rose
    "#8b5cf6", // violet
    "#14b8a6", // teal
  ]
  return colors[(stationId - 1) % colors.length]
}