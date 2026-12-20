import { models } from '@/content/models'

/**
 * CC BY 4.0 requires attribution for every model. Rendered on the server from
 * the manifest written by scripts/models.mjs, so the credits can't drift from the files.
 */
export function Credits() {
  return (
    <footer className="grid-12 relative z-10 border-t border-bone-faint py-10">
      <h2 className="label col-span-12 mb-4 text-bone-dim md:col-span-3">3D model credits</h2>
      <ul className="col-span-12 space-y-1.5 text-small text-bone-dim md:col-span-9">
        {models.map((m) => (
          <li key={m.id}>
            “
            {m.credit.source ? (
              <a
                className="underline decoration-bone-faint underline-offset-4 hover:text-copper"
                href={m.credit.source}
              >
                {m.credit.title}
              </a>
            ) : (
              m.credit.title
            )}
            ” by{' '}
            {m.credit.authorUrl ? (
              <a
                className="underline decoration-bone-faint underline-offset-4 hover:text-copper"
                href={m.credit.authorUrl}
              >
                {m.credit.author}
              </a>
            ) : (
              m.credit.author
            )}
            , licensed under{' '}
            <a
              className="underline decoration-bone-faint underline-offset-4 hover:text-copper"
              href={m.credit.licenseUrl ?? 'https://creativecommons.org/licenses/by/4.0/'}
            >
              {m.credit.license.replace(/-/g, ' ')}
            </a>
            . Compressed for the web.
          </li>
        ))}
      </ul>
    </footer>
  )
}
