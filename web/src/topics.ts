import type { Topic } from "./data"
import { column, translate, type Language } from "./language"
import names from "./topicNames.json"
import messages from "./messages.json"

export function localTopic(topic: Topic, lang: Language): Topic {
  const phrases: string[] = names[topic.code as keyof typeof names] ?? []
  const label = lang === "en" ? undefined : phrases[column[lang]]
  const group = Object.hasOwn(messages, topic.group)
    ? translate(lang, topic.group as keyof typeof messages)
    : topic.group
  return {
    ...topic,
    groupKey: topic.group,
    title: label?.split("/")[0] ?? topic.title,
    group,
    terms: [...topic.terms, topic.title, ...phrases],
  }
}
