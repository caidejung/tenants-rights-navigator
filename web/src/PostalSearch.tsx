import { useText } from "./language"
import { useId, useState } from "react"
import { Search, ArrowRight } from "lucide-react"
import type { Choices } from "./Choices"
import { usePublicData } from "./data"
import { Status } from "./ui"

function postalArea(value: string) {
  const entered = value.trim().normalize("NFKC")
  return /^([0-9]{5})(?:-?[0-9]{4})?$/.exec(entered)?.[1]
}

export function PostalSearch({ choices, close }: { choices: Choices; close: () => void }) {
  const { t } = useText()
  const [value, type] = useState("")
  const id = useId()
  const entered = value.trim().normalize("NFKC")
  const matched = postalArea(value)
  const code = matched ?? entered
  const complete = matched !== undefined
  const [requested, requestIndex] = useState(false)
  const postal = usePublicData("postal", requested)
  const [touched, blur] = useState(false)
  const invalid = !!code && !complete && (touched || !/^[0-9]{1,4}$/.test(code))
  const mismatch = postal.data && postal.data.edition !== choices.places.data?.edition
  const codes =
    postal.data?.edition === choices.places.data?.edition ? (postal.data?.hints[code] ?? []) : []
  const candidates = Array.from(new Set([...codes, ...codes.map((k) => k.slice(0, 2))]))
  const areas = choices.places.data?.areas ?? []
  const options = complete
    ? candidates
        .flatMap((key) => {
          const state = areas.find((a) => a.code === key.slice(0, 2))
          if (!state) return []
          const city = choices.cityList.find((c) => c.code === key)
          const county = areas.find((a) => a.code === key && a.state)
          const only =
            city?.counties.length === 1 && codes.includes(city.counties[0])
              ? areas.find((a) => a.code === city.counties[0])
              : undefined
          if (key.length > 2 && !city && !county) return []
          return [
            {
              key,
              state: state.code,
              county: county?.code ?? only?.code ?? "",
              city: city?.code ?? "",
              name: [city?.name, county?.name ?? only?.name, state.name].filter(Boolean).join(", "),
            },
          ]
        })
        .sort((a, b) => b.key.length - a.key.length)
    : []
  return (
    <div className="postal">
      <label>
        {t("ZIP code")}
        <span className="input">
          <Search size={20} aria-hidden="true" />
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder={t("5 digits")}
            value={value}
            aria-invalid={invalid}
            aria-describedby={id}
            onBlur={() => blur(true)}
            onChange={(e) => {
              blur(false)
              if (postalArea(e.target.value)) requestIndex(true)
              type(e.target.value)
            }}
          />
        </span>
      </label>
      <p className="small" role={code ? "status" : undefined} id={id}>
        {invalid
          ? t("Enter 5 digits, including any leading zeros.")
          : !complete
            ? t("Your ZIP stays in this browser. No street address needed.")
            : !postal.data
              ? ""
              : mismatch
                ? t("Location data changed. Reload or use the manual choices.")
                : options.length
                  ? t("Choose the area that matches your rental. ZIP areas can cross boundaries.")
                  : t("No matching area. Choose a location below or skip this step.")}
      </p>
      {complete && !postal.data && <Status {...postal} label="ZIP suggestions" />}
      {!!options.length && (
        <>
          {" "}
          <ul>
            {options.map((o) => (
              <li key={o.key}>
                <button
                  className="text-link"
                  onClick={() => {
                    choices.updateArea(o.state, o.county, o.city)
                    close()
                  }}
                >
                  <span>
                    {o.key.length === 2 ? t("Use state only") + " · " : ""}
                    <span lang="en">{o.name}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className="small">
            {t("Suggestions use 2020 Census ZIP areas. Confirm where you rented.")}
          </p>
        </>
      )}
    </div>
  )
}
