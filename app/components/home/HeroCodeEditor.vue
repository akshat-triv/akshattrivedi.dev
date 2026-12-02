<script setup lang="ts">
type TokenType
  = 'plain'
    | 'comment'
    | 'keyword'
    | 'variable'
    | 'property'
    | 'function'
    | 'punctuation'

interface Token {
  type: TokenType
  text: string
}

const CODE_LINES: Token[][] = [
  [{ type: 'comment', text: '// My journey as a developer & writer' }],
  [
    { type: 'keyword', text: 'const' },
    { type: 'plain', text: ' ' },
    { type: 'variable', text: 'journey' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '=' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '{' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'property', text: 'learn' },
    { type: 'punctuation', text: ':' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '()' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '=>' },
    { type: 'plain', text: ' ' },
    { type: 'function', text: 'everyday++' },
    { type: 'punctuation', text: ',' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'property', text: 'build' },
    { type: 'punctuation', text: ':' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '()' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '=>' },
    { type: 'plain', text: ' ' },
    { type: 'function', text: 'solveRealProblems()' },
    { type: 'punctuation', text: ',' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'property', text: 'write' },
    { type: 'punctuation', text: ':' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '()' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '=>' },
    { type: 'plain', text: ' ' },
    { type: 'function', text: 'shareKnowledge()' },
    { type: 'punctuation', text: ',' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'property', text: 'improve' },
    { type: 'punctuation', text: ':' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '()' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '=>' },
    { type: 'plain', text: ' ' },
    { type: 'function', text: 'neverStop()' },
    { type: 'punctuation', text: ',' },
  ],
  [{ type: 'punctuation', text: '};' }],
  [],
  [
    { type: 'keyword', text: 'while' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '(' },
    { type: 'variable', text: 'journey' },
    { type: 'punctuation', text: '.' },
    { type: 'function', text: 'isActive()' },
    { type: 'punctuation', text: ')' },
    { type: 'plain', text: ' ' },
    { type: 'punctuation', text: '{' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'variable', text: 'journey' },
    { type: 'punctuation', text: '.' },
    { type: 'function', text: 'learn()' },
    { type: 'punctuation', text: ';' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'variable', text: 'journey' },
    { type: 'punctuation', text: '.' },
    { type: 'function', text: 'build()' },
    { type: 'punctuation', text: ';' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'variable', text: 'journey' },
    { type: 'punctuation', text: '.' },
    { type: 'function', text: 'write()' },
    { type: 'punctuation', text: ';' },
  ],
  [
    { type: 'plain', text: '  ' },
    { type: 'variable', text: 'journey' },
    { type: 'punctuation', text: '.' },
    { type: 'function', text: 'improve()' },
    { type: 'punctuation', text: ';' },
  ],
  [{ type: 'punctuation', text: '}' }],
  [{ type: 'comment', text: '// One step at a time. Consistency compounds.' }],
]

const LINE_COUNT = CODE_LINES.length
const CHAR_DELAY_MS = 28
const LINE_PAUSE_MS = 180

const DESKTOP_QUERY = '(min-width: 56rem)'

const { prefersReducedMotion } = useReducedMotion()

function cloneFullCode(): Token[][] {
  return CODE_LINES.map(line => line.map(token => ({ ...token })))
}

const visibleLines = ref<Token[][]>(cloneFullCode())
const currentLineTokens = ref<Token[]>([])
const isTyping = ref(false)

let typingTimeout: ReturnType<typeof setTimeout> | null = null
let typingResolve: (() => void) | null = null
let animationRun = 0
let desktopMedia: MediaQueryList | null = null

function clearTypingTimeout() {
  if (typingTimeout !== null) {
    clearTimeout(typingTimeout)
    typingTimeout = null
  }

  if (typingResolve) {
    const resolve = typingResolve
    typingResolve = null
    resolve()
  }
}

function wait(delay: number) {
  return new Promise<void>((resolve) => {
    clearTypingTimeout()
    typingResolve = resolve
    typingTimeout = setTimeout(() => {
      typingTimeout = null
      typingResolve = null
      resolve()
    }, delay)
  })
}

function revealAll() {
  visibleLines.value = cloneFullCode()
  currentLineTokens.value = []
  isTyping.value = false
}

function shouldAnimate() {
  return Boolean(desktopMedia?.matches) && !prefersReducedMotion.value
}

async function typeCode(runId: number) {
  visibleLines.value = []
  currentLineTokens.value = []
  isTyping.value = true

  for (let lineIndex = 0; lineIndex < CODE_LINES.length; lineIndex += 1) {
    if (runId !== animationRun) {
      return
    }

    const sourceLine = CODE_LINES[lineIndex] ?? []
    currentLineTokens.value = []

    for (let tokenIndex = 0; tokenIndex < sourceLine.length; tokenIndex += 1) {
      const token = sourceLine[tokenIndex]
      if (!token || runId !== animationRun) {
        return
      }

      let built = ''
      for (const character of token.text) {
        if (runId !== animationRun) {
          return
        }

        built += character
        currentLineTokens.value = [
          ...sourceLine.slice(0, tokenIndex).map(entry => ({ ...entry })),
          { type: token.type, text: built },
        ]

        await wait(CHAR_DELAY_MS)
      }
    }

    if (runId !== animationRun) {
      return
    }

    visibleLines.value = [
      ...visibleLines.value,
      sourceLine.map(token => ({ ...token })),
    ]
    currentLineTokens.value = []

    if (lineIndex < CODE_LINES.length - 1) {
      await wait(LINE_PAUSE_MS)
    }
  }

  if (runId === animationRun) {
    isTyping.value = false
  }
}

function startOrReveal() {
  animationRun += 1
  clearTypingTimeout()

  if (shouldAnimate()) {
    void typeCode(animationRun)
    return
  }

  revealAll()
}

const displayedLines = computed(() => {
  if (isTyping.value) {
    return [...visibleLines.value, currentLineTokens.value]
  }

  return visibleLines.value
})

const lineNumbers = computed(() =>
  Array.from(
    { length: Math.max(displayedLines.value.length, 1, LINE_COUNT) },
    (_, index) => index + 1,
  ),
)

onMounted(() => {
  desktopMedia = window.matchMedia(DESKTOP_QUERY)
  desktopMedia.addEventListener('change', startOrReveal)
  startOrReveal()
})

watch(prefersReducedMotion, () => {
  startOrReveal()
})

onUnmounted(() => {
  animationRun += 1
  clearTypingTimeout()
  desktopMedia?.removeEventListener('change', startOrReveal)
})
</script>

<template>
  <div
    class="code-editor"
    aria-hidden="true"
  >
    <span class="code-editor__dot code-editor__dot--a" />
    <span class="code-editor__dot code-editor__dot--b" />
    <span class="code-editor__dot code-editor__dot--c" />

    <div class="code-editor__badge">
      <span>&lt;/&gt;</span>
    </div>

    <div class="code-editor__window">
      <div class="code-editor__titlebar">
        <div class="code-editor__traffic">
          <span class="code-editor__traffic-light code-editor__traffic-light--close" />
          <span class="code-editor__traffic-light code-editor__traffic-light--minimize" />
          <span class="code-editor__traffic-light code-editor__traffic-light--zoom" />
        </div>

        <div class="code-editor__tab">
          <span class="code-editor__js-icon">JS</span>
          <span class="code-editor__filename">journey.js</span>
          <span class="code-editor__tab-close">×</span>
        </div>
      </div>

      <div class="code-editor__body">
        <div class="code-editor__gutter">
          <span
            v-for="number in lineNumbers"
            :key="number"
            class="code-editor__line-number"
          >{{ number }}</span>
        </div>

        <div class="code-editor__code">
          <div
            v-for="(line, lineIndex) in displayedLines"
            :key="lineIndex"
            class="code-editor__line"
          >
            <span
              v-for="(token, tokenIndex) in line"
              :key="`${lineIndex}-${tokenIndex}`"
              :class="`token token--${token.type}`"
            >{{ token.text }}</span>
            <span
              v-if="isTyping && lineIndex === displayedLines.length - 1"
              class="code-editor__cursor"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.code-editor {
  position: relative;
  width: min(100%, 28rem);
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}

.code-editor__dot {
  position: absolute;
  z-index: 0;
  border-radius: 50%;
  background: var(--color-accent);
  opacity: 0.55;
}

.code-editor__dot--a {
  inset-block-start: 18%;
  inset-inline-end: -0.35rem;
  width: 0.55rem;
  height: 0.55rem;
}

.code-editor__dot--b {
  inset-block-start: 42%;
  inset-inline-end: -0.85rem;
  width: 0.35rem;
  height: 0.35rem;
  opacity: 0.4;
}

.code-editor__dot--c {
  inset-block-end: 28%;
  inset-inline-end: -0.15rem;
  width: 0.45rem;
  height: 0.45rem;
  opacity: 0.35;
}

.code-editor__badge {
  position: absolute;
  inset-block-start: -0.65rem;
  inset-inline-end: -0.55rem;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 2.35rem;
  height: 2.35rem;
  border: 1px solid var(--color-border);
  border-radius: 0.65rem;
  background: var(--color-surface);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--color-text) 12%, transparent);
  color: var(--color-accent);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: -0.04em;
}

.code-editor__window {
  position: relative;
  z-index: 1;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 0.9rem;
  background: var(--color-surface);
  box-shadow:
    0 24px 48px color-mix(in srgb, var(--color-text) 12%, transparent),
    0 2px 8px color-mix(in srgb, var(--color-text) 8%, transparent);
}

.code-editor__titlebar {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 2.5rem;
  padding: 0.45rem 0.75rem 0;
  border-block-end: 1px solid var(--color-border);
  background: var(--color-bg-accent);
}

.code-editor__traffic {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding-inline: 0.15rem 0.25rem;
}

.code-editor__traffic-light {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
}

.code-editor__traffic-light--close {
  background: var(--color-danger);
}

.code-editor__traffic-light--minimize {
  background: var(--color-warning);
}

.code-editor__traffic-light--zoom {
  background: var(--color-success);
}

.code-editor__tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 1.85rem;
  padding: 0.2rem 0.7rem 0.2rem 0.55rem;
  border: 1px solid var(--color-border);
  border-block-end: 0;
  border-radius: 0.45rem 0.45rem 0 0;
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.72rem;
}

.code-editor__js-icon {
  display: inline-grid;
  place-items: center;
  width: 1.05rem;
  height: 1.05rem;
  border-radius: 0.2rem;
  background: var(--color-warning);
  color: var(--color-bg);
  font-size: 0.55rem;
  font-weight: 800;
  letter-spacing: -0.05em;
}

.code-editor__filename {
  line-height: 1;
}

.code-editor__tab-close {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  line-height: 1;
}

.code-editor__body {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.85rem;
  min-height: 19.5rem;
  padding: 1rem 1.1rem 1.15rem 0.75rem;
  background-image: linear-gradient(
    color-mix(in srgb, var(--color-text) 3%, transparent),
    color-mix(in srgb, var(--color-text) 3%, transparent)
  );
  background-size: 2px 2px;
}

.code-editor__gutter {
  display: flex;
  flex-direction: column;
  padding-block-start: 0.05rem;
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.55;
  text-align: end;
  user-select: none;
}

.code-editor__line-number {
  min-height: 1.55em;
}

.code-editor__code {
  overflow: hidden;
  color: var(--color-text);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.55;
  white-space: pre;
}

.code-editor__line {
  min-height: 1.55em;
}

.code-editor__cursor {
  display: inline-block;
  width: 0.45em;
  height: 1.05em;
  margin-inline-start: 1px;
  vertical-align: text-bottom;
  background: var(--color-text);
  animation: cursor-blink 1s steps(1) infinite;
}

.token--comment {
  color: var(--color-success);
}

.token--keyword {
  color: var(--color-accent);
}

.token--variable,
.token--property {
  color: var(--color-focus);
}

.token--function {
  color: var(--color-warning);
}

.token--punctuation,
.token--plain {
  color: var(--color-text);
}

@keyframes cursor-blink {
  0%,
  50% {
    opacity: 1;
  }

  50.01%,
  100% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .code-editor__cursor {
    animation: none;
  }
}
</style>
