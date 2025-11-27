# 🏭 Sistema de Balanceo de Línea de Producción

Una aplicación web para simulación y optimización del balanceo de líneas de producción, desarrollada con **Next.js**, **TypeScript** y **Tailwind CSS**.

---

## ✨ Características

* **Diagrama de Precedencia Interactivo**: Visualización automática de dependencias entre tareas.
* **Algoritmo de Balanceo Avanzado**: Asignación óptima considerando precedencias y tiempo de ciclo.
* **Múltiples Reglas de Asignación**: Selección flexible de reglas secundarias para el balanceo.
* **Métricas de Eficiencia**: Cálculo automático de eficiencia, ociosidad, número de estaciones y clasificación.
* **Interfaz Intuitiva**: Diseño moderno, con componentes reutilizables y experiencia fluida.

---

## 🚀 Tecnologías

* **Frontend**: Next.js 14, React, TypeScript
* **Estilos**: Tailwind CSS, shadcn/ui
* **Visualización**: Canvas API para el diagrama de precedencias
* **Desarrollo**: Turbopack para recarga rápida

---

## 📦 Instalación

### **Prerrequisitos**

* Node.js **18+**
* **pnpm** (recomendado) o **npm**

---

### **Pasos de instalación**

#### 1. Clonar el repositorio

```bash
git clone https://github.com/veksir/production-line-balancing
cd production-line-balancing
```

#### 2. Instalar dependencias

```bash
pnpm install
# o
npm install
```

#### 3. Ejecutar en desarrollo

```bash
pnpm dev
# o
npm run dev
```

#### 4. Abrir en el navegador

```
http://localhost:3000
```

---

## 🛠 Comandos Disponibles

```bash
pnpm dev          # Modo desarrollo
pnpm build        # Build para producción
pnpm start        # Servir build de producción
pnpm lint         # Ejecutar ESLint
```

---

## 📁 Estructura del Proyecto

```
production-line-balancing/
├── app/                         # Páginas y rutas de Next.js
├── components/                 # Componentes React
│   ├── ui/                    # Componentes UI de shadcn
│   ├── task-input.tsx         # Formulario de entrada de tareas
│   ├── precedence-diagram.tsx # Diagrama de precedencias
│   └── ...
├── lib/                       # Lógica del negocio
│   ├── balancing-engine.ts    # Algoritmo de balanceo de línea
│   ├── types.ts               # Tipos y definiciones TS
│   └── utils.ts               # Funciones utilitarias
├── hooks/                     # Custom hooks
└── public/                    # Archivos estáticos
```
