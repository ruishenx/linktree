import { raw } from 'hast-util-raw';
import { bookHref } from '../src/components/book-url.mjs';

// Both Markdown links and literal HTML in course material refer to the book root.
export default function rehypeBookLinks({ base }) {
  if (base === '/') return;
  return tree => {
    const document = raw(tree);
    function visit(node) {
      if (node.type === 'element') {
        for (const key of ['href', 'src', 'dataUrl']) {
          if (typeof node.properties[key] === 'string') {
            node.properties[key] = bookHref(node.properties[key], base);
          }
        }
      }
      node.children?.forEach(visit);
    }
    visit(document);
    return document;
  };
}
