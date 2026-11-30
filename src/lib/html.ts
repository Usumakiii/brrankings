const BLOCKED_TAGS = ['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta'];
const HTML_TAG_PATTERN = /<[a-z][\s\S]*>/i;
const LIST_ITEM_PATTERN = /^\s*[-•*]\s+/;

export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  BLOCKED_TAGS.forEach((tag) => doc.querySelectorAll(tag).forEach((node) => node.remove()));
  doc.body.querySelectorAll('*').forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();
      if (name.startsWith('on') || value.startsWith('javascript:')) {
        element.removeAttribute(attribute.name);
      }
    });
  });
  return doc.body.innerHTML;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function blockToHtml(block: string): string {
  const lines = block.split('\n').filter((line) => line.trim() !== '');
  if (lines.length > 0 && lines.every((line) => LIST_ITEM_PATTERN.test(line))) {
    const items = lines.map((line) => `<li>${escapeHtml(line.replace(LIST_ITEM_PATTERN, ''))}</li>`);
    return `<ul>${items.join('')}</ul>`;
  }
  return `<p>${lines.map(escapeHtml).join('<br />')}</p>`;
}

export function renderRuleContent(content: string): string {
  if (HTML_TAG_PATTERN.test(content)) return sanitizeHtml(content);
  const blocks = content.split(/\n\s*\n/).filter((block) => block.trim() !== '');
  return blocks.map(blockToHtml).join('');
}
