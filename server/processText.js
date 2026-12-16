const WORDS = /([\p{L}\p{N}]+)/u

const matchers = {
  contains: (word, keyword) => word.includes(keyword),
  startsWith: (word, keyword) => word.startsWith(keyword),
  exact: (word, keyword) => word === keyword,
}

export function processText(text, rules) {
  // Texts repeat words, so each different word is checked against the rules only once.
  const rulesByWord = new Map()

  function findRules(word) {
    if (!rulesByWord.has(word)) {
      rulesByWord.set(word, rules.filter((rule) => matchers[rule.matchType](word, rule.keyword.toLowerCase())))
    }
    return rulesByWord.get(word)
  }

  // The capture group keeps spaces and punctuation as pieces, so joining the pieces gives back the text.
  return text.split(WORDS).map((piece) => ({ text: piece, rules: findRules(piece.toLowerCase()) }))
}
