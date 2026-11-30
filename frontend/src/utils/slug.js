// Convierte un texto en slug para URLs, igual que Str::slug de Laravel:
// "Frutos secos" -> "frutos-secos", "Lácteos" -> "lacteos"
export function slugify(text) {
  return text
    .normalize('NFD')                  // separa las letras de sus tildes
    .replace(/[̀-ͯ]/g, '')   // quita las tildes
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')       // todo lo que no sea letra o número, a guion
    .replace(/^-+|-+$/g, '')           // sin guiones al principio ni al final
}
