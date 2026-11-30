import { useCallback, useMemo, useState } from 'react'
import { Editor, type EditorDiagnostic } from '../components/Editor'
import { Messages, Running, Unavailable } from '../components/RunOutput'
import { RUN_KEYS } from '../components/WorkView'
import type { CompilerMessage, StackFrame } from '../lib/kotlin'
import {
  PLAYGROUND_FILE,
  PLAYGROUND_PRESETS,
  PLAYGROUND_STARTER,
  preparePlaygroundFiles,
  sanitizePlaygroundMessages,
} from '../lib/playground'
import { useKotlinRunner } from '../lib/runner'
import { usePersistent } from '../lib/store'

function formatFrame(f: StackFrame): string {
  const loc = f.fileName ? (f.lineNumber > 0 ? `${f.fileName}:${f.lineNumber}` : f.fileName) : 'Native Method'
  return `at ${f.className}.${f.methodName}(${loc})`
}

export function PlaygroundPage() {
  const [code, setCode] = usePersistent<string>('playground:code', PLAYGROUND_STARTER)
  const [stdin, setStdin] = usePersistent<string>('playground:stdin', '')
  const [args, setArgs] = usePersistent<string>('playground:args', '')
  const [baseline, setBaseline] = usePersistent<string>('playground:baseline', PLAYGROUND_STARTER)
  const [selectedPreset, setSelectedPreset] = useState('')
  const [goto, setGoto] = useState<{ line: number; col: number; n: number } | undefined>()
  const [ranLineCount, setRanLineCount] = useState(() => code.split('\n').length)
  const { state, run, clear, cancel } = useKotlinRunner()

  const go = useCallback(() => {
    setRanLineCount(code.split('\n').length)
    const files = preparePlaygroundFiles(code, stdin)
    void run(files, 'run', args)
  }, [code, stdin, args, run])

  const jump = useCallback((m: { line: number; col?: number }) => {
    setGoto((g) => ({ line: m.line, col: m.col ?? 1, n: (g?.n ?? 0) + 1 }))
  }, [])

  const onPresetChange = (id: string) => {
    if (!id) {
      setSelectedPreset('')
      return
    }
    const preset = PLAYGROUND_PRESETS.find((p) => p.id === id)
    if (!preset) return
    const edited = code.trim() !== baseline.trim()
    if (edited && !window.confirm(`Replace your current code with “${preset.title}”?`)) {
      setSelectedPreset('')
      return
    }
    setCode(preset.code)
    setBaseline(preset.code)
    setStdin(preset.stdin ?? '')
    setArgs(preset.args ?? '')
    setSelectedPreset(id)
    clear()
  }

  const onReset = () => {
    const modified = code !== PLAYGROUND_STARTER || stdin !== '' || args !== ''
    if (modified && !window.confirm('Reset code, stdin and arguments to the starter?')) return
    setCode(PLAYGROUND_STARTER)
    setBaseline(PLAYGROUND_STARTER)
    setStdin('')
    setArgs('')
    setSelectedPreset('')
    clear()
  }

  const messages: CompilerMessage[] = useMemo(() => {
    if (state.status !== 'done') return []
    return sanitizePlaygroundMessages(state.result.messages, ranLineCount)
  }, [state, ranLineCount])

  const errors = useMemo(() => messages.filter((m) => m.severity === 'ERROR'), [messages])
  const warnings = useMemo(() => messages.filter((m) => m.severity !== 'ERROR'), [messages])

  const diagnostics: EditorDiagnostic[] = useMemo(
    () =>
      messages
        .filter((m) => m.file === PLAYGROUND_FILE)
        .map((m) => ({ line: m.line, col: m.col, message: m.message, severity: m.severity })),
    [messages],
  )

  const statusInfo = useMemo(() => {
    if (state.status === 'idle') return null
    if (state.status === 'running') return { label: 'Running…', kind: 'running' as const }
    if (state.status === 'unavailable') return { label: 'Server unreachable', kind: 'warn' as const }
    if (errors.length > 0) return { label: 'Compilation failed', kind: 'bad' as const }
    if (state.result.exception) return { label: 'Exception', kind: 'bad' as const }
    const warnSuffix = warnings.length ? ` · ${warnings.length} warning${warnings.length === 1 ? '' : 's'}` : ''
    return { label: `Finished in ${state.durationMs} ms${warnSuffix}`, kind: 'good' as const }
  }, [state, errors.length, warnings.length])

  return (
    <div className="workbench pg-workbench">
      <div className="levelbar pg-bar">
        <h1>Playground</h1>
        <div className="pg-preset-wrap">
          <label htmlFor="pg-preset" className="pg-label">
            Preset
          </label>
          <select
            id="pg-preset"
            className="pg-select"
            value={selectedPreset}
            onChange={(e) => onPresetChange(e.target.value)}
          >
            <option value="">Choose a preset…</option>
            {PLAYGROUND_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div className="levelbar-actions pg-actions">
          <button className="btn" disabled={state.status === 'running'} onClick={go}>
            {state.status === 'running' ? 'Running…' : 'Run'}
            {state.status !== 'running' && (
              <kbd className="btn-kbd" aria-hidden="true">
                {RUN_KEYS}
              </kbd>
            )}
          </button>
          <button className="btn btn-quiet btn-small" onClick={onReset}>
            Reset
          </button>
          <button className="btn btn-quiet btn-small" disabled={state.status === 'idle'} onClick={clear}>
            Clear output
          </button>
        </div>
      </div>

      <div className="pg-panes">
        <section className="pg-pane pg-editor-pane" aria-label="Editor and input">
          <div className="pane-bar pg-pane-bar">
            <span className="pane-file">{PLAYGROUND_FILE}</span>
          </div>
          <div className="editor-box pg-editor-box">
            <Editor
              value={code}
              onChange={setCode}
              onRun={go}
              fill
              label="Kotlin playground code"
              diagnostics={diagnostics}
              goto={goto}
            />
          </div>

          <div className="pg-inputs">
            <div className="pg-field">
              <label htmlFor="pg-stdin" className="pg-field-label">
                Input (stdin)
              </label>
              <textarea
                id="pg-stdin"
                className="pg-textarea"
                rows={3}
                spellCheck={false}
                placeholder="Lines read by readln() / readlnOrNull()…"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
              />
            </div>
            <div className="pg-field">
              <label htmlFor="pg-args" className="pg-field-label">
                Program arguments
              </label>
              <input
                id="pg-args"
                type="text"
                className="pg-input"
                spellCheck={false}
                placeholder="Space-separated values passed to main(args)"
                value={args}
                onChange={(e) => setArgs(e.target.value)}
              />
            </div>
            <p className="pg-note">
              <strong>How input works here:</strong> stdin is loaded into <code>System.in</code> before{' '}
              <code>main</code> runs so <code>readln()</code> and <code>readlnOrNull()</code> read it line by line;
              program arguments are split on spaces and passed to <code>fun main(args: Array&lt;String&gt;)</code>.
            </p>
          </div>
        </section>

        <section className="pg-pane pg-output-pane" aria-label="Output">
          <div className="pane-bar pg-pane-bar">
            <h2 className="pane-title">Output</h2>
            {statusInfo && (
              <span className={`pg-status pg-status-${statusInfo.kind}`} data-testid="pg-status">
                {statusInfo.label}
              </span>
            )}
          </div>

          <div className="pg-output-body" aria-live="polite" aria-atomic="false">
            {state.status === 'idle' && (
              <p className="out-idle">
                Press <strong>Run</strong> (or <kbd>{RUN_KEYS}</kbd>) to compile and run your program.
              </p>
            )}

            {state.status === 'running' && (
              <Running since={state.since} what="Compiling and running…" onCancel={cancel} />
            )}

            {state.status === 'unavailable' && <Unavailable reason={state.reason} />}

            {state.status === 'done' && (
              <div className="pg-results">
                {errors.length > 0 && (
                  <div className="pg-section out out-bad">
                    <p className="out-title">Compiler errors</p>
                    <Messages messages={errors} file={PLAYGROUND_FILE} onGoto={jump} />
                  </div>
                )}

                {warnings.length > 0 && (
                  <div className="pg-section out out-warn">
                    <p className="out-title">Compiler warnings</p>
                    <Messages messages={warnings} file={PLAYGROUND_FILE} onGoto={jump} />
                  </div>
                )}

                {errors.length === 0 && (
                  <>
                    <div className="pg-section out">
                      <p className="out-label">Standard output (stdout)</p>
                      <pre className="out-text" data-testid="pg-stdout">
                        {state.result.stdout || (state.result.exception ? '' : '(no output)')}
                      </pre>
                      {state.result.stderr && (
                        <>
                          <p className="out-label">Standard error (stderr)</p>
                          <pre className="out-text out-stderr">{state.result.stderr}</pre>
                        </>
                      )}
                    </div>

                    {state.result.exception && (
                      <div className="pg-section out out-bad" data-testid="pg-exception">
                        <p className="out-title">Runtime exception</p>
                        <p className="out-exception">
                          <code>{state.result.exception.fullName ?? state.result.exception.name}</code>
                          {state.result.exception.message ? `: ${state.result.exception.message}` : ''}
                          {state.result.exception.file === PLAYGROUND_FILE && state.result.exception.line && (
                            <>
                              {' '}
                              <button
                                className="msg-where msg-goto"
                                onClick={() => jump({ line: state.result.exception!.line! })}
                              >
                                (line {state.result.exception.line})
                              </button>
                            </>
                          )}
                        </p>
                        {state.result.exception.stackTrace && state.result.exception.stackTrace.length > 0 && (
                          <pre className="out-text pg-stack">
                            {state.result.exception.stackTrace.map(formatFrame).join('\n')}
                          </pre>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <p className="pg-server-note">
            Code runs on JetBrains’ public Kotlin compiler server (needs internet, time limit, no file system or network
            access in programs).
          </p>
        </section>
      </div>
    </div>
  )
}
