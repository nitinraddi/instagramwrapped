// Witty uses the headline defined by each slide. The other voices keep
// the underlying measurement and subject intact.
const alternatives: Record<string, string[]> = {
  casefile: ['Accounts you kept finding', 'Back here again?', 'Your repeat button broke.'],
  suspects: ['The people showing up', 'The usual suspects, allegedly', 'The receipts department'],
  fan: ['Your loudest cheerleader', 'They did the heavy lifting.', 'Carrying your engagement.'],
  besties: ['Better together.', 'A very busy inbox.', 'The group project was texting.'],
  dealers: ['Sharing is caring.', 'Full-time forwarding.', 'The send button needs leave.'],
  ghost: ['A little breathing room.', 'The reply went on vacation.', 'Still loading that reply?'],
  autopsy: ['Making a little room.', 'A moment of silence.', 'The feed lost a few seats.'],
  groups: ['Where you fit in', 'A little group therapy.', 'The mute button is right there.'],
  comments: ['You joined in.', 'You had to say it.', 'The floor was apparently yours.'],
  stories: ['You showed up.', 'The reaction department.', 'Another day, another tap.'],
  map: ['Your little universe', 'A mild case of networking.', 'The contacts are multiplying.'],
  orbit: ['Your brightest hour', 'Your peak screen era.', 'Your phone knows your shift.'],
  comet: ['One day at a time.', 'Taking a break is legal.', 'Your charger deserves credit.'],
  quick: ['Always in the moment.', 'Typing before thinking?', 'Your keyboard needs a union.'],
  words: ['A word you loved.', 'Thesaurus on holiday.', 'One word. Whole personality.'],
}
export function headline(id: string, level: number, original: string) {
  return level === 1 ? original : (alternatives[id]?.[level === 0 ? 0 : level - 1] ?? original)
}
