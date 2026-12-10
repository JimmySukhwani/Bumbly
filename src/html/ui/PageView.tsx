// The page preview: draws a page from Bumbly's page reader inside a little browser window.
// Only the reader's own tags are drawn, as plain boxes; pictures are Bumbly's own emoji;
// a link never leaves Bumbly: tapping it says where it would go.

import { Fragment, useState, type ReactNode } from 'react';
import { speak } from '../../practice/ui/speech';
import { pictureFor, readHtml, type HNode, type Page, type ReadError, type TagName } from '../reader';

interface Props {
  page: Page;
  error?: ReadError | null;
  /** In a choice or a match: smaller, and links are not buttons */
  small?: boolean;
  /** Above the window: "This page" */
  label?: string;
}

export function PageView({ page, error, small, label }: Props) {
  const [went, setWent] = useState<string | null>(null);
  const onLink = small
    ? undefined
    : (href: string) => {
        setWent(href);
        speak(`This link goes to ${href}. You stay in Bumbly.`);
      };
  return (
    <div className={`hp-window${small ? ' small' : ''}`}>
      {!small && (
        <div className="hp-bar" aria-hidden="true">
          <span className="hp-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="hp-addr">{label ?? 'my-page.html'}</span>
        </div>
      )}
      <div className="hp-page" translate="no">
        {page.length === 0 && !error && <span className="hp-empty">(an empty page)</span>}
        {draw(page, onLink)}
      </div>
      {went && !small && (
        <div className="hp-went" role="status">
          🔗 This link goes to <b>{went}</b>. You stay in Bumbly.
        </div>
      )}
      {error && (
        <div className="hp-oops" role="status">
          <b>Oops, line {error.line}:</b> {error.message}
        </div>
      )}
    </div>
  );
}

/** A page from code (for choices and matches). */
export function CodePage({ code, small, label }: { code: string; small?: boolean; label?: string }) {
  const r = readHtml(code);
  return <PageView page={r.page} error={r.error} small={small} label={label} />;
}

function draw(nodes: HNode[], onLink?: (href: string) => void, parent?: TagName): ReactNode[] {
  let number = 0;
  return nodes.map((n, k) => {
    if (n.t === 'text') return <Fragment key={k}>{n.text}</Fragment>;
    const kids = () => draw(n.kids, onLink);
    switch (n.tag) {
      case 'p':
      case 'h1':
      case 'h2':
      case 'h3':
        return (
          <div key={k} className={`hp-${n.tag}`}>
            {kids()}
          </div>
        );
      case 'b':
        return (
          <strong key={k} className="hp-b">
            {kids()}
          </strong>
        );
      case 'i':
        return (
          <em key={k} className="hp-i">
            {kids()}
          </em>
        );
      case 'br':
        return <br key={k} />;
      case 'ul':
      case 'ol':
        return (
          <div key={k} className={`hp-list hp-${n.tag}`}>
            {draw(n.kids, onLink, n.tag)}
          </div>
        );
      case 'li':
        number++;
        return (
          <div key={k} className="hp-li">
            <span className="hp-mark" aria-hidden="true">
              {parent === 'ol' ? `${number}.` : '•'}
            </span>
            <span>{kids()}</span>
          </div>
        );
      case 'img': {
        const pic = pictureFor(n.attrs.src);
        return pic ? (
          <span key={k} className="hp-img" role="img" aria-label={n.attrs.alt || n.attrs.src}>
            {pic}
          </span>
        ) : (
          <span key={k} className="hp-img broken" title={`No picture called ${n.attrs.src}`}>
            <span aria-hidden="true">🖼️</span>
            {n.attrs.alt ? ` ${n.attrs.alt}` : ''}
          </span>
        );
      }
      case 'a':
        return onLink ? (
          <button key={k} type="button" className="hp-a" onClick={() => onLink(n.attrs.href)}>
            {kids()}
          </button>
        ) : (
          <span key={k} className="hp-a">
            {kids()}
          </span>
        );
    }
  });
}
