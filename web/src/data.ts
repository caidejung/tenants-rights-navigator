import { useEffect, useState, useCallback } from "react"
export interface Topic {
  code: string
  group: string
  groupKey?: string
  title: string
  description: string
  example: string
  terms: string[]
  related: string[]
}
export interface Place {
  code: string
  name: string
  abbreviation: string
  state: string | null
}
export interface Locations {
  edition: string
  source: string
  areas: Place[]
}
export interface Source {
  issuer: string
  title: string
  pinpoint: string
  url: string
  authority: string
  retrieved: string
}
export interface Publication {
  key: string
  version: number
  edition: string
  expires_at: string
  checked_at: string
  sources: Source[]
}
export interface Explanation extends Publication {
  issue: string
  area: string
  statement: string
  conditions: string
  exceptions: string
  next_step: string
  effective: string
  sunset: string | null
  claim: string
}
export interface Resource extends Publication {
  office?: { latitude: number; longitude: number } | null
  area_names?: Record<string, string>
  county_limits?: Record<string, string[]>
  instructions: string
  phone: string | null
  visit: string | null
  languages: string[]
  access: string[]
  cost: string
  exclusions: string
  title: string
  organization: string
  service: string
  description: string
  eligibility: string | null
  website: string
  intake: string
  source: string
  issues: string[]
  areas: string[]
}
export interface SourcePage {
  reference: {
    title: string
    citation: string
    issuer: string
    url: string
    area: string
    issues: string[]
  }
  observed: string | null
  outcome: string
  currency: string | null
  credits: string[] | null
  last_change: string | null
}
export interface City {
  code: string
  name: string
  counties: string[]
  latitude: number
  longitude: number
}
interface Endpoints {
  postal: { edition: string; hints: Record<string, string[]> }
  publications: {
    observed: string | null
    documents:
      | {
          title: string
          type: "Rule" | "Proposed Rule" | "Notice"
          publication_date: string
          document_number: string
          pdf_url: string
        }[]
      | null
  }
  municipalities: { edition: string; places: City[] }
  sources: SourcePage[]
  guidance: Explanation[]
  issues: Topic[]
  locations: Locations
  resources: Resource[]
}
function usableCatalog(rows: unknown): rows is Topic[] {
  if (!Array.isArray(rows) || !rows.length) return false
  const codes = new Set<string>()
  for (const row of rows) {
    if (!row || typeof row.code !== "string" || !/^I[0-9]+$/.test(row.code) || codes.has(row.code))
      return false
    if (
      ![row.group, row.title, row.example, row.description].every(
        (value) => typeof value === "string" && value.trim(),
      )
    )
      return false
    for (const list of [row.related, row.terms]) {
      if (!Array.isArray(list) || list.some((value) => typeof value !== "string" || !value.trim()))
        return false
    }
    codes.add(row.code)
  }
  return rows.every((row) => row.related.every((code: string) => codes.has(code)))
}

export async function read<K extends keyof Endpoints>(
  key: K,
  signal: AbortSignal,
): Promise<Endpoints[K]> {
  const response = await fetch("/api/" + key, {
    signal,
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  })
  if (!response.ok) throw new Error("Request unavailable")
  const result: Endpoints[K] = await response.json()
  if (key === "issues" && !usableCatalog(result)) throw new Error("Invalid issue catalog")
  return result
}

export function usePublicData<K extends keyof Endpoints>(key: K, enabled = true) {
  const [version, setVersion] = useState(0)
  const [data, setData] = useState<Endpoints[K]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!enabled) return
    const request = new AbortController()
    const timer = setTimeout(() => request.abort(), 15000)
    let current = true
    read(key, request.signal)
      .then((result) => {
        if (current) {
          setFailed(false)
          setData(result)
        }
      })
      .catch(() => {
        if (current) {
          setData(undefined)
          setFailed(true)
        }
      })
      .finally(() => clearTimeout(timer))
    return () => {
      current = false
      clearTimeout(timer)
      request.abort()
    }
  }, [key, version, enabled])
  const retry = useCallback(() => {
    setFailed(false)
    setData(undefined)
    setVersion((v) => v + 1)
  }, [])
  const refresh = useCallback(() => setVersion((v) => v + 1), [])
  useEffect(() => {
    // Keep loaded reference data, but immediately hide publications pending a fresh decision.
    if (!enabled || (data !== undefined && key !== "resources" && key !== "guidance")) return
    window.addEventListener("online", retry)
    return () => window.removeEventListener("online", retry)
  }, [enabled, data, key, retry])
  return { data, failed, retry, refresh }
}

export function usePublication<K extends "resources" | "guidance">(key: K) {
  const result = usePublicData(key)
  const { data, retry, refresh } = result
  useEffect(() => {
    if (!data) return
    let delay = Infinity
    for (const row of data) {
      const left = Date.parse(row.expires_at) - Date.now()
      if (Number.isFinite(left) && left > 0) delay = Math.min(delay, left)
    }
    const timer = window.setTimeout(delay <= 60000 ? retry : refresh, Math.min(delay, 60000))
    const resume = () => {
      if (document.visibilityState === "visible") retry()
    }
    document.addEventListener("visibilitychange", resume)
    window.addEventListener("pageshow", resume)
    window.addEventListener("publicationchange", retry)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", resume)
      window.removeEventListener("pageshow", resume)
      window.removeEventListener("publicationchange", retry)
    }
  }, [data, retry, refresh])
  return result
}
