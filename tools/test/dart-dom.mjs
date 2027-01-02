// 0.1.8: Mangayomi's Document/Element for the hand-written YomiHub sources (repo/yomihub/*.js), shared by yhtest.mjs and host-sim.mjs
import { parseDocument } from 'htmlparser2'; import { selectAll, selectOne } from 'css-select';
import * as DU from 'domutils'; import render from 'dom-serializer';
export class El { constructor(n, base) { this.n = n; this.base = base; }
  select(c) { try { return selectAll(c, this.n).map(x => new El(x, this.base)); } catch (e) { return []; } }
  selectFirst(c) { try { const x = selectOne(c, this.n); return x ? new El(x, this.base) : null; } catch (e) { return null; } }
  get text() { return DU.textContent(this.n).replace(/\s+/g, ' ').trim(); }
  attr(k) { return (this.n.attribs || {})[k] || ''; }
  get getHref() { const h = this.attr('href'); try { return h ? new URL(h, this.base).href : ''; } catch (e) { return h; } }
  get outerHtml() { return render(this.n); } get innerHtml() { return render(this.n.children || []); }
  get children() { return (this.n.children || []).filter(x => x.type === 'tag').map(x => new El(x, this.base)); } }
export class Document extends El { constructor(html, base) { super(parseDocument(html || ''), base || globalThis.__lastUrl || ''); } }
