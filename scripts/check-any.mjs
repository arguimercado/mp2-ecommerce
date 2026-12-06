// Fails the build if the `any` type appears anywhere in src/ (graded requirement: zero `any`).
// Complements ESLint's no-explicit-any with a plain-text scan that also catches comments
// such as `@ts-ignore` and casts inside files ESLint might skip.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = join(import.meta.dirname, '..', 'src')
const EXTENSIONS = ['.ts', '.tsx']
const PATTERNS = [
  { label: 'any type', regex: /(:\s*any\b|\bas\s+any\b|<any\b|\bany\[\]|Array<any>|Record<[^>]*\bany\b)/ },
  { label: '@ts-ignore', regex: /@ts-ignore/ },
  { label: '@ts-nocheck', regex: /@ts-nocheck/ },
]

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path)
    return EXTENSIONS.some((ext) => path.endsWith(ext)) ? [path] : []
  })
}

const findings = []
for (const file of walk(ROOT)) {
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .forEach((line, index) => {
      for (const { label, regex } of PATTERNS) {
        if (regex.test(line)) {
          findings.push(`${relative(process.cwd(), file)}:${index + 1}  [${label}]  ${line.trim()}`)
        }
      }
    })
}

if (findings.length > 0) {
  console.error(`check:any failed — ${findings.length} occurrence(s):\n`)
  console.error(findings.join('\n'))
  process.exit(1)
}
console.log('check:any passed — no `any` found in src/.')
