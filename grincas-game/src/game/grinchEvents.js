export const GRINCH_EVENTS = [
  { id: 'obstacle', line: 'Cha! Sniego gniūžtė tavo kelyje!' },
  { id: 'stolen', line: 'Oi! Grinčas nugvelbė dovaną. Susigrąžink ją!' },
  { id: 'snow', line: 'Sniego pūga! Ar dar mane matai?' },
  { id: 'slush', line: 'Klampios pusnys! Grinčas užvertė takus — judėk atsargiau!' },
  { id: 'lights', line: 'Lemputės užgeso! Greitai jas pataisyk!' },
  { id: 'comment', line: 'Ho ho... Kalėdos? Aš jų negirdėjau!' },
]

export function getRandomGrinchEvent() {
  return GRINCH_EVENTS[Math.floor(Math.random() * GRINCH_EVENTS.length)]
}
