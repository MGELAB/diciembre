// Minificador de JS sin dependencias, prudente: quita comentarios y espacios que sobran entre
// tokens, pero conserva los saltos de línea (así la inserción automática de «;» no cambia) y deja
// intactos cadenas, plantillas y expresiones regulares. El build comprueba después que el
// resultado compila con vm.Script.

const ID = /[A-Za-z0-9_$À-￿]/;
const ANTES_DE_REGEX = new Set([
  "",
  "(",
  ",",
  "=",
  ":",
  "[",
  "!",
  "&",
  "|",
  "?",
  "{",
  "}",
  ";",
  "+",
  "-",
  "*",
  "%",
  "<",
  ">",
  "~",
  "^",
  "=>",
  "return",
  "typeof",
  "case",
  "do",
  "else",
  "in",
  "of",
  "new",
  "delete",
  "void",
  "throw",
]);

const SIGUE_TRAS = ";{,([=:?&|>";
const SIGUE_ANTES = "})].,;?:";

export function minificarJs(src) {
  let i = 0;
  const n = src.length;

  // Avanza sobre una cadena '...' o "..." que empieza en i.
  function cadena(j) {
    const q = src[j];
    let k = j + 1;
    while (k < n && src[k] !== q) {
      if (src[k] === "\\") k++;
      k++;
    }
    return k + 1;
  }

  // Avanza sobre una plantilla `...${expr}...`, con expresiones anidadas.
  function plantilla(j) {
    let k = j + 1;
    while (k < n && src[k] !== "`") {
      if (src[k] === "\\") k += 2;
      else if (src[k] === "$" && src[k + 1] === "{") k = expresion(k + 2);
      else k++;
    }
    return k + 1;
  }

  // Avanza sobre código hasta la llave que cierra (para ${...}).
  function expresion(j) {
    let k = j;
    let nivel = 1;
    let previo = "(";
    while (k < n) {
      const c = src[k];
      if (c === "'" || c === '"') k = cadena(k);
      else if (c === "`") k = plantilla(k);
      // Una «/» tras un operador abre una regex (`${ /a\//.source }`), no un comentario.
      else if (c === "/" && "(,=:[!&|?{};+-*%<>~^".includes(previo)) k = regex(k);
      else if (c === "/" && src[k + 1] === "/") k = src.indexOf("\n", k);
      else if (c === "/" && src[k + 1] === "*") k = src.indexOf("*/", k) + 2;
      else {
        if (c === "{") nivel++;
        else if (c === "}" && --nivel === 0) return k + 1;
        k++;
      }
      if (!/\s/.test(c)) previo = c === "'" || c === '"' || c === "`" || c === "/" ? "v" : c;
    }
    return k;
  }

  function regex(j) {
    let k = j + 1;
    let clase = false;
    while (k < n) {
      const c = src[k];
      if (c === "\\") k += 2;
      else {
        if (c === "[") clase = true;
        else if (c === "]") clase = false;
        else if (c === "/" && !clase) break;
        k++;
      }
    }
    k++;
    while (k < n && /[a-z]/.test(src[k])) k++;
    return k;
  }

  const tokens = [];
  let salto = false;
  let espacio = false;
  let anterior = "";
  // Por cada «(» abierto, si va tras if/while/for/with: tras su «)» empieza una sentencia, así
  // que una «/» ahí abre una regex (`if (x) /a/.test(y)`), no es una división.
  const parentesis = [];
  while (i < n) {
    const c = src[i];
    if (c === "\n") {
      salto = true;
      i++;
      continue;
    }
    if (c === " " || c === "\t" || c === "\r") {
      espacio = true;
      i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      const fin = src.indexOf("\n", i);
      i = fin < 0 ? n : fin;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      i = src.indexOf("*/", i) + 2;
      espacio = true;
      continue;
    }
    let fin;
    if (c === "'" || c === '"') fin = cadena(i);
    else if (c === "`") fin = plantilla(i);
    else if (c === "/" && ANTES_DE_REGEX.has(anterior)) fin = regex(i);
    else if (ID.test(c)) {
      fin = i + 1;
      while (fin < n && (ID.test(src[fin]) || (src[fin] === "." && /\d/.test(c)))) fin++;
    } else if (src.startsWith("=>", i)) fin = i + 2;
    else fin = i + 1;
    const t = src.slice(i, fin);
    tokens.push({ t, salto, espacio });
    salto = false;
    espacio = false;
    let tras = t;
    if (t === "(") parentesis.push(/^(if|while|for|with)$/.test(anterior));
    else if (t === ")") tras = parentesis.pop() ? "" : "valor";
    // Tras un valor (literal, «)» o «]») una «/» es división; tras un operador, una regex. Los
    // nombres se guardan tal cual: no están en ANTES_DE_REGEX salvo las palabras clave.
    else if (/^['"`0-9]/.test(t) || (t.startsWith("/") && t.length > 1) || t === "]")
      tras = "valor";
    anterior = tras;
    i = fin;
  }

  let out = "";
  for (let k = 0; k < tokens.length; k++) {
    const { t, salto: s, espacio: e } = tokens[k];
    if (k > 0) {
      const prev = out[out.length - 1];
      const sig = t[0];
      // El salto de línea solo se conserva donde la inserción automática de «;» podría usarlo:
      // tras «;{,([=:?&|>» o antes de «})].,;?:» la sentencia sigue igual sin él.
      const sobra = s && (SIGUE_TRAS.includes(prev) || SIGUE_ANTES.includes(sig));
      if (s && !sobra) out += "\n";
      else if ((e || s) && ID.test(prev) && ID.test(sig)) out += " ";
      else if ((e || s) && ((prev === "+" && sig === "+") || (prev === "-" && sig === "-")))
        out += " ";
    }
    out += t;
  }
  return out;
}
