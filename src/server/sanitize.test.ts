import { describe, expect, it } from 'vitest'
import { cleanHtml } from './sanitize.server'

describe('limpeza do texto', () => {
  it('mantém só o permitido, sem atributos nem scripts', () => {
    const dirty =
      '<p style="color:red" onclick="x()">— Oi &amp; <b>tchau</b></p>' +
      '<script>alert(1)</script><img src=x onerror=alert(1)>' +
      '<p>&nbsp;</p><a href="javascript:x">link</a><hr class="a">'
    expect(cleanHtml(dirty)).toBe(
      '<p>— Oi &amp; <strong>tchau</strong></p>link<hr />',
    )
  })
})
