function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function highlightText(value, keyword, className = 'highlight') {
  const text = String(value ?? '')
  const search = String(keyword ?? '')
  if (!search) return escapeHtml(text)

  const matcher = new RegExp(escapeRegExp(search), 'gi')
  let result = ''
  let lastIndex = 0
  let match

  while ((match = matcher.exec(text)) !== null) {
    result += escapeHtml(text.slice(lastIndex, match.index))
    result += `<span class="${className}">${escapeHtml(match[0])}</span>`
    lastIndex = matcher.lastIndex
  }

  return result + escapeHtml(text.slice(lastIndex))
}
