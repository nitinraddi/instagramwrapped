// Small, high-frequency markers. Unrecognized languages and ambiguous words do not vote.
const hindi = new Set(
  'hai hain hainn hun hoon hu hoga hogi tha thi theek nahi nhi nahin nai haan haa haanji kya kyu kyun kaise kab kahan kaha kitna kon kaun mujhe muje tum tumhe tumne tu tera teri mere mera meri mein hum apna apni usko uska uski bhi toh bahut bohot bas ye yeh vo woh ka ki ko ke se aur ya phir abhi aaj kal par yaar yar bhai acha achha accha sach sahi bilkul thik kar kr karna karte karu karo rha rhi raha rahi rahe mat kuch koi sab dekh bhej yr jao chal chalo lag gaya gya gayi hogaya mila milte bata bolo bta chaiye chahiye mast pagal arre arey arrey samajh'.split(
    ' ',
  ),
)
const english = new Set(
  'i we you it they she he his her them their the a an to too is are was were will would should had have do does did can could might this that these those then when why what where who which how if with and yes at on in from or by for of about my me your our yours just not no really hey hi hello please thanks thank see need want got get give like good nice going go come all now today tomorrow later tonight love don didn lets let so very there here yeah okay only wait literally bestie honestly omg bro real same'.split(
    ' ',
  ),
)
export type Language = 'Hindi' | 'English'
export type MusicLanguage = 'Auto' | Language
export function languageVotes(text: string, votes: Record<Language, number>) {
  const clean = text.toLowerCase().replace(/https?:\S+|[@#]\S+/gu, '')
  for (const word of clean.match(/[\p{L}\p{M}]+/gu) ?? []) {
    if (/[\u0900-\u097f]/.test(word) || hindi.has(word)) votes.Hindi++
    else if (english.has(word)) votes.English++
  }
}
export const automatic = (votes: Record<Language, number>): Language =>
  votes.Hindi > votes.English ? 'Hindi' : 'English'
