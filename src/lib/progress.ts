// De 0 (topo da página) a 1 (fim do texto na tela).
// `bottom` é a posição do fim do texto em relação à tela.
export function readingProgress(
  bottom: number,
  viewport: number,
  scrolled: number,
) {
  const total = scrolled + bottom - viewport
  // Texto que cabe inteiro na tela não precisa de barra.
  if (total <= 0) return 0
  return Math.min(1, Math.max(0, scrolled / total))
}
