import { createContext, useContext } from "react"
import messages from "./messages.json"

export const languages = { en: "English", es: "Español", fr: "Français", "zh-Hans": "简体中文" }
export type Language = keyof typeof languages
export const LanguageContext = createContext<Language>("en")
export type Message = keyof typeof messages
export const column = { es: 0, fr: 1, "zh-Hans": 2 }
export function translate(lang: Language, key: Message) {
  return lang === "en" ? key : messages[key][column[lang]]
}
export function useText() {
  const lang = useContext(LanguageContext)
  return { lang, t: (key: Message) => translate(lang, key) }
}
