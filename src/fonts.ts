import {staticFile} from 'remotion';

// These names are project-specific so Chromium cannot silently substitute a
// similarly named system font during a Studio preview or render.
export const fontFamilies = {
  display: 'Lume Roboto Condensed',
  body: 'Lume Arimo',
  italic: 'Lume Gelasio',
  label: 'Lume Barlow Condensed',
  number: 'Lume Oswald',
} as const;

const fontFiles = [
  {family: fontFamilies.display, file: 'Roboto_Condensed/RobotoCondensed-Bold.ttf', weight: '700'},
  {family: fontFamilies.display, file: 'Roboto_Condensed/RobotoCondensed-ExtraBold.ttf', weight: '800'},
  {family: fontFamilies.display, file: 'Roboto_Condensed/RobotoCondensed-Black.ttf', weight: '900'},
  {family: fontFamilies.body, file: 'Arimo/Arimo-Regular.ttf', weight: '400'},
  {family: fontFamilies.body, file: 'Arimo/Arimo-Bold.ttf', weight: '700'},
  {family: fontFamilies.italic, file: 'Gelasio/Gelasio-BoldItalic.ttf', weight: '700', style: 'italic'},
  {family: fontFamilies.label, file: 'Barlow_Condensed/BarlowCondensed-SemiBold.ttf', weight: '600'},
  {family: fontFamilies.number, file: 'Oswald/Oswald-Bold.ttf', weight: '700'},
] as const;

let loading: Promise<void> | undefined;

export const loadProjectFonts = (): Promise<void> => {
  if (typeof document === 'undefined') return Promise.resolve();
  loading ??= Promise.all(fontFiles.map(async ({family, file, weight, ...options}) => {
    const face = new FontFace(family, `url("${staticFile(`fonts/${file}`)}")`, {
      weight,
      style: 'style' in options ? options.style : 'normal',
    });
    document.fonts.add(await face.load());
  })).then(() => undefined);
  return loading;
};
