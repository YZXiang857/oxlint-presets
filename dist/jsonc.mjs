/**
 * Reads JSON with comments and trailing commas. The shipped presets are strict JSON, but the loader
 * stays tolerant so a local edit that adds a comment does not break the import path.
 */
const stripComments = (source) => {
    let out = "";
    let index = 0;
    let quote = null;
    while (index < source.length) {
        const char = source[index];
        if (quote) {
            out += char;
            if (char === "\\") {
                out += source[index + 1];
                index += 2;
                continue;
            }
            if (char === quote) {
                quote = null;
            }
            index++;
            continue;
        }
        if (char === '"') {
            quote = char;
            out += char;
            index++;
            continue;
        }
        if (char === "/" && source[index + 1] === "/") {
            while (index < source.length && source[index] !== "\n") {
                index++;
            }
            continue;
        }
        if (char === "/" && source[index + 1] === "*") {
            index += 2;
            while (index < source.length && !(source[index] === "*" && source[index + 1] === "/")) {
                index++;
            }
            index += 2;
            continue;
        }
        out += char;
        index++;
    }
    return out;
};
const stripTrailingCommas = (source) => {
    let out = "";
    let index = 0;
    let quote = null;
    while (index < source.length) {
        const char = source[index];
        if (quote) {
            out += char;
            if (char === "\\") {
                out += source[index + 1];
                index += 2;
                continue;
            }
            if (char === quote) {
                quote = null;
            }
            index++;
            continue;
        }
        if (char === '"') {
            quote = char;
            out += char;
            index++;
            continue;
        }
        if (char === ",") {
            let next = index + 1;
            while (next < source.length && (/\s/u).test(source[next])) {
                next++;
            }
            if (source[next] === "}" || source[next] === "]") {
                index++;
                continue;
            }
        }
        out += char;
        index++;
    }
    return out;
};
/** Parses JSON with comments and trailing commas, the format oxlint itself accepts. */
export const parseJsonc = (source) => JSON.parse(stripTrailingCommas(stripComments(source)));
