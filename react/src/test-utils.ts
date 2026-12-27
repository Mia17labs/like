export function normHtml(h: string): string {
  return h
    .replace(/="true"/g, '')
    .replace(/ hidden=""/g, ' hidden')
    .replace(/ selected=""/g, ' selected')
    .replace(/<br\/>/g, '<br>')
    .replace(/<(circle|path|rect|input)([^>]*)><\/\1>/g, '<$1$2/>')
    .replace(/<(circle|path|rect|input)([^>]*)\/>/g, '<$1$2>')
    .replace(/ data-stop=""/g, ' data-stop')

    .replace(/ data-arg-this=""/g, ' data-arg-this')
    .replace(/ data-arg-event=""/g, ' data-arg-event')
    .replace(/ data-input-value=""/g, ' data-input-value')
    .replace(/ autoComplete=/g, ' autocomplete=')
    .replace(/" >/g, '">')
    .replace(/\s+">/g, '">')
    .replace(/='([^']*)'/g, (_m, v: string) => '="' + v.replace(/"/g, '&quot;') + '"');
}

export function attrVal(html: string, name: string): string | null {
  const m = html.match(new RegExp(name + '=(?:"([^"]*)"|\'([^\']*)\')'));
  if (!m) return null;
  return (m[1] !== undefined ? m[1] : m[2])
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}
