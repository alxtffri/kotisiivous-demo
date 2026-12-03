import { useEffect, useState } from "react"
import { seedSchedule, tryItInstructions, visits as seedVisits } from "./demoData.ts"
import {
  assignSubstitute,
  candidatesForVisit,
  type Schedule,
  type Visit,
  type Worker,
} from "./scheduling.ts"

const STORAGE_KEY = "kotisiivous-demo"

type PersistedSchedule = {
  version: 1
  absentIds: string[]
  assigneeByVisitId: Record<string, string | null>
}

type AssignError = {
  visitId: string
  reason: string
}

type VisitStatus = "unassigned" | "absent" | "substitute" | "assigned"

const statusLabel: Record<VisitStatus, string> = {
  unassigned: "Tarvitsee tekijän",
  absent: "Poissa",
  substitute: "Sijainen",
  assigned: "Määrätty",
}

const statusClass: Record<VisitStatus, string> = {
  unassigned: "bg-amber-100 text-amber-950",
  absent: "bg-rose-100 text-rose-900",
  substitute: "bg-sky-100 text-sky-950",
  assigned: "bg-emerald-100 text-emerald-950",
}

const cardClass: Record<VisitStatus, string> = {
  unassigned: "border-amber-300",
  absent: "border-rose-200",
  substitute: "border-stone-200",
  assigned: "border-stone-200",
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function snapshot(schedule: Schedule): PersistedSchedule {
  return {
    version: 1,
    absentIds: schedule.absentIds,
    assigneeByVisitId: Object.fromEntries(
      schedule.visits.map((visit) => [visit.id, visit.assigneeId]),
    ),
  }
}

function loadSchedule(): Schedule {
  const seed = seedSchedule()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed

    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed) || parsed.version !== 1) return seed
    const storedAbsentIds = parsed.absentIds
    const storedAssignees = parsed.assigneeByVisitId
    if (!Array.isArray(storedAbsentIds) || !isRecord(storedAssignees)) return seed

    const workerIds = new Set(seed.workers.map((worker) => worker.id))
    const absentIds = storedAbsentIds.filter(
      (id): id is string => typeof id === "string" && workerIds.has(id),
    )
    const visits = seed.visits.map((visit) => {
      if (!Object.prototype.hasOwnProperty.call(storedAssignees, visit.id)) {
        return visit
      }
      const stored = storedAssignees[visit.id]
      if (stored === null || (typeof stored === "string" && workerIds.has(stored))) {
        return { ...visit, assigneeId: stored }
      }
      return visit
    })

    return { workers: seed.workers, visits, absentIds }
  } catch {
    return seed
  }
}

function workerById(workers: readonly Worker[], workerId: string | null): Worker | null {
  if (!workerId) return null
  return workers.find((worker) => worker.id === workerId) ?? null
}

function absentSummary(schedule: Schedule): string {
  const names = schedule.workers
    .filter((worker) => schedule.absentIds.includes(worker.id))
    .map((worker) => worker.name)

  if (names.length === 0) return "Ei poissa olevia työntekijöitä."
  if (names.length === 1) return `${names[0]} on poissa tänään.`
  if (names.length === 2) return `${names[0]} ja ${names[1]} ovat poissa tänään.`
  return `${names.slice(0, -1).join(", ")}, ja ${names.at(-1)} ovat poissa tänään.`
}

function describeVisit(visit: Visit, schedule: Schedule) {
  const originalId = seedVisits.find((item) => item.id === visit.id)?.assigneeId ?? null
  const original = workerById(schedule.workers, originalId)
  const assignee = workerById(schedule.workers, visit.assigneeId)
  const covering = assignee && original && assignee.id !== original.id ? original : null

  let status: VisitStatus
  if (!assignee) status = "unassigned"
  else if (schedule.absentIds.includes(assignee.id)) status = "absent"
  else if (covering) status = "substitute"
  else status = "assigned"

  return { assignee, covering, status }
}

function App() {
  const [schedule, setSchedule] = useState<Schedule>(loadSchedule)
  const [openVisitId, setOpenVisitId] = useState<string | null>(null)
  const [assignError, setAssignError] = useState<AssignError | null>(null)

  useEffect(() => {
    const current = snapshot(schedule)
    const seed = snapshot(seedSchedule())
    if (JSON.stringify(current) === JSON.stringify(seed)) {
      localStorage.removeItem(STORAGE_KEY)
      return
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  }, [schedule])

  function restoreExample() {
    setSchedule(seedSchedule())
    setOpenVisitId(null)
    setAssignError(null)
  }

  function markAbsent(workerId: string) {
    setAssignError(null)
    setSchedule((current) => {
      if (current.absentIds.includes(workerId)) return current
      return { ...current, absentIds: [...current.absentIds, workerId] }
    })
  }

  function assign(visitId: string, workerId: string) {
    const result = assignSubstitute(schedule, visitId, workerId)
    if (!result.ok) {
      setAssignError({ visitId, reason: result.reason })
      return
    }
    setSchedule(result.schedule)
    setAssignError(null)
    setOpenVisitId(null)
  }

  const orderedVisits = [...schedule.visits].sort(
    (a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id),
  )

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-8">
        <header className="flex flex-col gap-4">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-stone-950">
                Päivän siivoukset
              </h1>
              <p className="mt-1 text-sm text-stone-600">{absentSummary(schedule)}</p>
            </div>
            <button
              type="button"
              onClick={restoreExample}
              className="shrink-0 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
            >
              Palauta esimerkkitiedot
            </button>
          </div>
          <p className="rounded-lg bg-white p-3 text-sm leading-relaxed text-stone-700 ring-1 ring-stone-200">
            {tryItInstructions}
          </p>
        </header>

        <ul className="flex flex-col gap-3">
          {orderedVisits.map((visit) => {
            const { assignee, covering, status } = describeVisit(visit, schedule)
            const needsSubstitute = status === "absent" || status === "unassigned"
            const panelOpen = openVisitId === visit.id
            const candidates = panelOpen ? candidatesForVisit(schedule, visit.id) : []
            const nobodyFree =
              candidates.length > 0 && candidates.every((candidate) => !candidate.availability.ok)

            return (
              <li
                key={visit.id}
                className={`rounded-lg border bg-white p-4 shadow-sm ${cardClass[status]}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium tabular-nums text-stone-950">
                      {visit.start}–{visit.end}
                    </p>
                    <p className="mt-1">{visit.customer}</p>
                    <p className="text-sm text-stone-600">{visit.address}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[status]}`}
                  >
                    {statusLabel[status]}
                  </span>
                </div>

                <p className="mt-3 text-sm text-stone-800">
                  {assignee ? assignee.name : "Ei siivoojaa määrätty"}
                  {covering ? (
                    <span className="text-stone-600"> · Korvaa {covering.name}</span>
                  ) : null}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {needsSubstitute ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAssignError(null)
                        setOpenVisitId(panelOpen ? null : visit.id)
                      }}
                      className="rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700"
                    >
                      {panelOpen ? "Sulje" : "Lisää sijainen"}
                    </button>
                  ) : null}
                  {assignee && status !== "absent" ? (
                    <button
                      type="button"
                      onClick={() => markAbsent(assignee.id)}
                      className="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
                    >
                      Merkitse poissaolevaksi
                    </button>
                  ) : null}
                </div>

                {panelOpen ? (
                  <div className="mt-4 border-t border-stone-200 pt-3">
                    {nobodyFree ? (
                      <p className="mb-2 text-sm text-amber-950">
                        Ei sijaisia vapaana tälle vierailulle. Ota yhteyttä asiakkaaseen ja sovi uusi aika.
                      </p>
                    ) : null}
                    <ul className="flex flex-col gap-2">
                      {candidates.map((candidate) => {
                        const available = candidate.availability.ok
                        return (
                          <li
                            key={candidate.worker.id}
                            className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${
                              available
                                ? "border-stone-200"
                                : "border-stone-200 bg-stone-50"
                            }`}
                          >
                            <div>
                              <p className="text-sm font-medium text-stone-900">
                                {candidate.worker.name}
                              </p>
                              {available ? null : (
                                <p className="text-sm text-stone-600">
                                  {candidate.availability.reason}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              disabled={!available}
                              onClick={() => assign(visit.id, candidate.worker.id)}
                              className={
                                available
                                  ? "rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700"
                                  : "cursor-not-allowed rounded-md bg-stone-100 px-3 py-1.5 text-sm font-medium text-stone-400"
                              }
                            >
                              Määrää
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : null}

                {assignError?.visitId === visit.id ? (
                  <p className="mt-3 text-sm text-rose-700">{assignError.reason}</p>
                ) : null}
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}

export default App