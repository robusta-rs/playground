import vitesseLight from "shiki/themes/vitesse-light.mjs";
import vitesseDark from "shiki/themes/vitesse-dark.mjs";

// Share syntax colors between Monaco and the formatted code.
// Override only editor chrome to match the playground's surfaces and accent.
export const highlightThemes = [
  {
    ...vitesseLight,
    name: "robusta-light",
    colors: {
      ...vitesseLight.colors,
      "editor.foreground": vitesseLight.colors!["editor.foreground"]!,
      "editor.background": "#FFFDF9",
      "editorLineNumber.foreground": "#B3A595",
      "editorLineNumber.activeForeground": "#95461A",
      "editor.lineHighlightBackground": "#F8F1E8",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#F0D9C0",
      "editor.inactiveSelectionBackground": "#F3E8DB",
      "editorCursor.foreground": "#95461A",
      "editorIndentGuide.background1": "#EFE6DA",
      "editorIndentGuide.activeBackground1": "#D8C9B7",
      "editorWidget.background": "#FFFDF9",
      "editorWidget.border": "#E0D4C5",
      "editorOverviewRuler.border": "#00000000",
    },
  },
  {
    ...vitesseDark,
    name: "robusta-dark",
    colors: {
      ...vitesseDark.colors,
      "editor.foreground": vitesseDark.colors!["editor.foreground"]!,
      "editor.background": "#18120E",
      "editorLineNumber.foreground": "#66564A",
      "editorLineNumber.activeForeground": "#E9B17A",
      "editor.lineHighlightBackground": "#211913",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#56361D",
      "editor.inactiveSelectionBackground": "#3A2A1D",
      "editorCursor.foreground": "#E9B17A",
      "editorIndentGuide.background1": "#2F241C",
      "editorIndentGuide.activeBackground1": "#5D4C40",
      "editorWidget.background": "#211913",
      "editorWidget.border": "#44362C",
      "editorOverviewRuler.border": "#00000000",
    },
  },
].map((theme) => ({
  ...theme,
  colors: {
    ...theme.colors,
    "editor.foreground": opaqueColor(
      theme.colors["editor.foreground"]!,
      theme.colors["editor.background"],
    ),
  },
  tokenColors: theme.tokenColors?.map((token) => ({
    ...token,
    settings: {
      ...token.settings,
      ...(token.settings.foreground && {
        foreground: opaqueColor(token.settings.foreground, theme.colors["editor.background"]),
      }),
    },
  })),
}));

// Monaco token colors discard alpha. Flatten translucent foregrounds against
// the shared canvas so quote punctuation and comments match the HTML output.
function opaqueColor(color: string, background: string): string {
  if (!/^#[\da-f]{8}$/i.test(color)) return color;
  const alpha = Number.parseInt(color.slice(7, 9), 16) / 255;
  const channels = [1, 3, 5].map((offset) => {
    const foreground = Number.parseInt(color.slice(offset, offset + 2), 16);
    const backdrop = Number.parseInt(background.slice(offset, offset + 2), 16);
    return Math.round(foreground * alpha + backdrop * (1 - alpha))
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}
