import Markdown, { defaultUrlTransform } from 'react-markdown';
export function SafeMarkdown({ children }: { children: string }) {
  return (
    <Markdown
      skipHtml
      disallowedElements={['img']}
      urlTransform={(url) => {
        const safe = defaultUrlTransform(url);
        return safe.startsWith('https://') || safe.startsWith('#') ? safe : '';
      }}
      components={{
        a: ({ href, children }) => (
          <a
            href={href}
            onClick={(event) => {
              if (href?.startsWith('#') && !href.startsWith('#/')) {
                event.preventDefault();
                (
                  document.getElementById(`lesson-${href.slice(1)}`) ??
                  document.getElementById(href.slice(1))
                )?.focus();
              }
            }}
          >
            {children}
          </a>
        ),
      }}
    >
      {children}
    </Markdown>
  );
}
