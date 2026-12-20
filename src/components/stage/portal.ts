import { createRef } from 'react'

/**
 * The stage's fixed container. drei <Html> mounts into the R3F event source by
 * default, which is <body> here (so parts stay hoverable under the DOM), and
 * that would make labels scroll away with the page. Labels portal here instead.
 */
export const stagePortal = createRef<HTMLDivElement>()
