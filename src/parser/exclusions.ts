export function metaAI(name: string) {
  return /^metaai(?:assistant|official|bymeta)?$/i.test(
    name.normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, ''),
  )
}
export function aiPath(path: string) {
  return /(?:^|\/)(?:ai_conversations(?:_\d+)?\.json|meta[_. -]?ai(?:_\d+)?\/message(?:_\d+)?\.json)$/i.test(
    path,
  )
}
