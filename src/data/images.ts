/**
 * Central image configuration.
 * Every photograph used in the app is referenced from here, so assets can be
 * swapped for the client's own photography without touching components.
 * Credits for licences that require attribution live in `photoCredits`.
 */
export const brandAssets = {
  /** Full Course Pay lockup (mark + wordmark), transparent PNG, trimmed from the supplied logo */
  logo: '/brand/coursepay-logo.png',
  /** Monogram only, cropped from the supplied logo */
  mark: '/brand/coursepay-mark.png',
  /** Untouched original file as supplied */
  source: '/brand/coursepay-logo-source.png',
} as const

export const sceneImages = {
  hero: '/images/scenes/hero-parent-child.jpg',
  parentLaptop: '/images/scenes/parent-laptop.jpg',
  ctaStudents: '/images/scenes/cta-students.jpg',
  catStem: '/images/scenes/cat-stem.jpg',
  catArts: '/images/scenes/cat-arts.jpg',
  catSports: '/images/scenes/cat-sports.jpg',
  catMusic: '/images/scenes/cat-music.jpg',
  catLanguages: '/images/scenes/cat-languages.jpg',
  catLifeSkills: '/images/scenes/cat-life-skills.jpg',
} as const

export const classImages = {
  coding: '/images/classes/coding.jpg',
  creativeArts: '/images/classes/creative-arts.jpg',
  sports: '/images/classes/sports.jpg',
  publicSpeaking: '/images/classes/public-speaking.jpg',
  robotics: '/images/classes/robotics.jpg',
  piano: '/images/classes/piano.jpg',
  creativeWriting: '/images/classes/creative-writing.jpg',
  french: '/images/classes/french.jpg',
  science: '/images/classes/science.jpg',
  dance: '/images/classes/dance.jpg',
  photography: '/images/classes/photography.jpg',
  entrepreneurship: '/images/classes/entrepreneurship.jpg',
} as const

export type PhotoCredit = {
  subject: string
  creator: string
  licence: string
  source: string
}

/** Photographs whose licence asks for attribution (Wikimedia Commons). */
export const photoCredits: PhotoCredit[] = [
  {
    subject: 'Students in purple uniforms',
    creator: 'Ramma Isa Danladi',
    licence: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:6.Children_Students.jpg',
  },
  {
    subject: 'Children playing football',
    creator: 'Cecil Dzwowa',
    licence: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Children_playing_football_in_street.jpg',
  },
  {
    subject: 'Dance class',
    creator: 'Jorge Royan',
    licence: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:New_Zealand_-_Dance_class_-_9580.jpg',
  },
  {
    subject: 'Cameras',
    creator: 'See-ming Lee',
    licence: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Canon_EOS_line-up.jpg',
  },
]
