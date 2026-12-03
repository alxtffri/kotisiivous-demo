export type Worker = {
  id: string
  name: string
}

export type Visit = {
  id: string
  customer: string
  address: string
  start: string
  end: string
  assigneeId: string | null
}

export type Schedule = {
  workers: readonly Worker[]
  visits: Visit[]
  absentIds: string[]
}

export type Availability =
  | { ok: true }
  | { ok: false; reason: string }

export type Assignment =
  | { ok: true; schedule: Schedule }
  | { ok: false; reason: string }

export type Candidate = {
  worker: Worker
  availability: Availability
}

// Touching endpoints do not overlap: a visit ending at 12:00 leaves 12:00 free.
function overlaps(start: number, end: number, otherStart: number, otherEnd: number): boolean {
  return start < otherEnd && otherStart < end
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export function checkAvailability(
  schedule: Schedule,
  visitId: string,
  workerId: string,
): Availability {
  const visit = schedule.visits.find((item) => item.id === visitId)
  if (!visit) return { ok: false, reason: "Vierailua ei löydy" }

  const worker = schedule.workers.find((item) => item.id === workerId)
  if (!worker) return { ok: false, reason: "Siivoojaa ei löydy" }

  if (schedule.absentIds.includes(workerId)) {
    return { ok: false, reason: "Poissa tänään" }
  }

  const start = toMinutes(visit.start)
  const end = toMinutes(visit.end)
  const conflict = schedule.visits.find((other) => {
    if (other.id === visit.id || other.assigneeId !== workerId) return false
    return overlaps(start, end, toMinutes(other.start), toMinutes(other.end))
  })

  if (conflict) {
    return { ok: false, reason: `Vuorossa ${conflict.start}–${conflict.end}` }
  }

  return { ok: true }
}

export function candidatesForVisit(schedule: Schedule, visitId: string): Candidate[] {
  return schedule.workers.map((worker) => ({
    worker,
    availability: checkAvailability(schedule, visitId, worker.id),
  }))
}

export function assignSubstitute(
  schedule: Schedule,
  visitId: string,
  workerId: string,
): Assignment {
  const availability = checkAvailability(schedule, visitId, workerId)
  if (!availability.ok) return availability

  return {
    ok: true,
    schedule: {
      ...schedule,
      visits: schedule.visits.map((visit) =>
        visit.id === visitId ? { ...visit, assigneeId: workerId } : visit,
      ),
    },
  }
}