/**
 * Keeps comments to the shape AGENTS.md asks for: `//` comments are short
 * labels, JSDoc carries the why and stays under a line budget. Lint, not
 * review, so the rule costs a second in `npm run check` instead of a review
 * cycle. Ported from the TimeGummy ESLint rules; runs as an oxlint JS plugin.
 */

const DIRECTIVES =
  /^(\/ ?<reference|eslint|oxlint|@ts-|prettier-|oxfmt-|c8 |v8 |istanbul|TODO|FIXME|@type)/;
const SEPARATOR = /^[^\p{L}\p{N}]*$/u;

/** Inline `//` comments are labels: short, and not sentences. */
const lineCommentLabels = {
  meta: {
    type: "layout",
    docs: { description: "Keep inline // comments to short labels" },
    schema: [
      {
        type: "object",
        properties: { max: { type: "integer", minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const max = context.options[0]?.max ?? 60;
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type !== "Line") continue;
          const text = comment.value.trim();
          if (!text || DIRECTIVES.test(text) || SEPARATOR.test(text)) continue;
          if (text.length <= max) continue;
          context.report({
            loc: comment.loc,
            message:
              `Inline comment is ${text.length} chars (max ${max}). Inline ` +
              `comments are labels, not sentences: move the explanation ` +
              `into the enclosing JSDoc, or give the code a clearer name.`,
          });
        }
      },
    };
  },
};

/** JSDoc earns its length, but stops being a comment past a point. */
const jsdocBudget = {
  meta: {
    type: "layout",
    docs: { description: "Keep JSDoc blocks within a line budget" },
    schema: [
      {
        type: "object",
        properties: { max: { type: "integer", minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const max = context.options[0]?.max ?? 12;
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type !== "Block") continue;
          const lines = comment.loc.end.line - comment.loc.start.line + 1;
          if (lines <= max) continue;
          context.report({
            loc: comment.loc,
            message:
              `Doc block is ${lines} lines (max ${max}). Past this you are ` +
              `writing documentation, not a comment: keep the invariant and ` +
              `cut the rest, or move it to a doc under docs/.`,
          });
        }
      },
    };
  },
};

export default {
  meta: { name: "local" },
  rules: {
    "line-comment-labels": lineCommentLabels,
    "jsdoc-budget": jsdocBudget,
  },
};
