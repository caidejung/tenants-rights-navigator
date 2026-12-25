import { useId, useState } from "react"
import { Search, ArrowRight } from "lucide-react"
import type { Choices } from "./Choices"
import { usePublicData } from "./data"
import { Status } from "./ui"

export function PostalSearch({ choices, close }: { choices: Choices; close: () => void }) {
  const [value, type] = useState("")
  const postal = usePublicData("postal", value.length > 0)
  const id = useId()
  const code = value.trim()
  const complete = /^[0-9]{5}$/.test(code)
  const invalid = !!code && !complete
  const codes =
    postal.data?.edition === choices.places.data?.edition ? (postal.data?.hints[code] ?? []) : []
  const areas = choices.places.data?.areas ?? []
  const options = complete
    ? codes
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
        ZIP code
        <span className="input">
          <Search size={20} aria-hidden="true" />
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="5 digits"
            value={value}
            aria-invalid={invalid}
            aria-describedby={id}
            onChange={(e) => type(e.target.value)}
          />
        </span>
      </label>
      <p className="small" role="status" id={id}>
        {invalid
          ? "Enter 5 digits, including any leading zeros."
          : !complete
            ? "Your ZIP stays in this browser. No street address needed."
            : !postal.data
              ? ""
              : options.length
                ? "Choose the area that matches your rental. ZIP areas can cross boundaries."
                : "No matching area. Choose a location below or skip this step."}
      </p>
      {complete && !postal.data && <Status {...postal} label="ZIP suggestions" />}
      {!!options.length && (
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
                {o.name}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
