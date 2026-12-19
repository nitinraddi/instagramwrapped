import '@fontsource-variable/dm-sans'
import '@fontsource-variable/space-grotesk'
import '@fontsource/grand-hotel/latin.css'
export const fonts = () =>
  Promise.all(
    ['900 50px "DM Sans Variable"', '700 50px "Space Grotesk Variable"', '50px "Grand Hotel"'].map(
      (f) => document.fonts.load(f),
    ),
  )
