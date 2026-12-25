import { useEffect, useState } from "react"
export interface Topic {
  code: string
  group: string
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
export interface Resource {
  title: string
  organization: string
  service: string
  description: string
  eligibility: string | null
  website: string
  intake: string
  source: string
  checked_at: string
  issues: string[]
  areas: string[]
}
interface Endpoints {
  issues: Topic[]
  locations: Locations
  resources: Resource[]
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
  return response.json()
}

export function usePublicData<K extends keyof Endpoints>(key: K) {
  const [version, setVersion] = useState(0)
  const [data, setData] = useState<Endpoints[K]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const request = new AbortController()
    const timer = setTimeout(() => request.abort(), 15000)
    let current = true
    read(key, request.signal)
      .then((result) => {
        if (current) setData(result)
      })
      .catch(() => {
        if (current) setFailed(true)
      })
      .finally(() => clearTimeout(timer))
    return () => {
      current = false
      clearTimeout(timer)
      request.abort()
    }
  }, [key, version])
  const retry = () => {
    setFailed(false)
    setData(undefined)
    setVersion((v) => v + 1)
  }
  return { data, failed, retry }
}
