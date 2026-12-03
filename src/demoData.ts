import type { Schedule, Visit, Worker } from "./scheduling.ts"

export const workers: readonly Worker[] = [
  { id: "aino", name: "Aino Leppänen" },
  { id: "eeva", name: "Eeva Nieminen" },
  { id: "sari", name: "Sari Heikkinen" },
]

export const visits: readonly Visit[] = [
  {
    id: "kallio-1000",
    customer: "Mikkonen",
    address: "Hämeentie 12, Kallio",
    start: "10:00",
    end: "12:00",
    assigneeId: "aino",
  },
  {
    id: "toolo-1100",
    customer: "Virtanen",
    address: "Museokatu 8, Töölö",
    start: "11:00",
    end: "13:00",
    assigneeId: "sari",
  },
  {
    id: "punavuori-1200",
    customer: "Korhonen",
    address: "Fredrikinkatu 22, Punavuori",
    start: "12:00",
    end: "14:00",
    assigneeId: "eeva",
  },
  {
    id: "kallio-1230",
    customer: "Laine",
    address: "Agricolankatu 5, Kallio",
    start: "12:30",
    end: "14:00",
    assigneeId: null,
  },
]

export const seedAbsentIds = ["aino"]

export const tryItInstructions =
  "Aino on poissa hänen 10-12 siivouksensa Kalliossa. Avaa Lisää sijainen: Eeva on vapaana, ja Sari on kiireinen 11:00 alkaen. Määrää Eeva. 12:30-vierailulla ei ole vapaata siivoojaa, ja se pysyy merkattuna Tarvitsee tekijän. Päivitä sivu — valintasi pysyy. Palauta esimerkkitiedot palauttaa näytön alkutilaan."
export function seedSchedule(): Schedule {
  return {
    workers,
    visits: visits.map((visit) => ({ ...visit })),
    absentIds: [...seedAbsentIds],
  }
}