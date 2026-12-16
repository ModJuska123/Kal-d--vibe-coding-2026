export const GRINCH_EVENTS = [
  { id: 'obstacle', line: 'Cha! Sniego gniūžtė tavo kelyje!' },
  { id: 'stolen', line: 'Oi! Grinčas nugvelbė dovaną. Susigrąžink ją!' },
  { id: 'snow', line: 'Sniego pūga! Ar dar mane matai?' },
  { id: 'slush', line: 'Klampios pusnys! Grinčas užvertė takus — judėk atsargiau!' },
  { id: 'lights', line: 'Lemputės užgeso! Greitai jas pataisyk!' },
  { id: 'comment', line: 'Ho ho... Kalėdos? Aš jų negirdėjau!' },
  { id: 'icicles', line: 'Varvekliai virš tavęs dreba — pasitrauk!' },
  { id: 'coal', line: 'Anglių lietus! Saugokis juodų dūmų!' },
  { id: 'signs', line: 'Apversti ženklai! Kairė ir dešinė susikeitė!' },
  { id: 'keys', line: 'Surask tris rakto dalis — tik tada atsivers vartai!' },
  { id: 'tracks', line: 'Eik žaliais pėdsakais — kitur ledas lūžta!' },
  { id: 'shard', line: 'Grinčas sumaišė šukes. Ne viskas, kas blizga, yra tikra!' },
  { id: 'drifts', line: 'Peršok sniego kauburius!' },
  { id: 'fog', line: 'Žalias rūkas! Neįženk į jį!' },
  { id: 'bats', line: 'Šikšnosparnius išgąsdinsi tik užsidegęs žibintą!' },
  { id: 'needles', line: 'Ledo kerai! Saugokis eglių adatų!' },
  { id: 'riddle', line: 'Sniego senis užduoda kalėdinę mįslę!' },
  { id: 'penguins', line: 'Pikti pingvinai nori dalies tavo taškų!' },
  { id: 'laugh', line: 'CHA CHA CHA! Išsisuk nuo krentančių raidžių!' },
  { id: 'sequence', line: 'Įsimink lempučių seką ir pakartok ją!' },
]

export function getRandomGrinchEvent() {
  return GRINCH_EVENTS[Math.floor(Math.random() * GRINCH_EVENTS.length)]
}
