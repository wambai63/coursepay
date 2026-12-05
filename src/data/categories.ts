import type { CategoryInfo, ClassCategory, CourseClass } from '@/types'
import { sceneImages } from './images'

/** Filter chips shown on the classes page */
export const categoryFilters: ClassCategory[] = [
  'STEM',
  'Arts',
  'Sports',
  'Languages',
  'Music',
  'Communication',
  'Life Skills',
]

/** Featured category groups shown on the landing page */
export const categories: CategoryInfo[] = [
  {
    id: 'stem',
    title: 'STEM & Technology',
    blurb: 'Coding, robotics and hands-on science',
    image: sceneImages.catStem,
    imageAlt: 'A student solving a maths problem on a whiteboard',
    filters: ['STEM'],
  },
  {
    id: 'arts',
    title: 'Arts & Creativity',
    blurb: 'Painting, writing and photography',
    image: sceneImages.catArts,
    imageAlt: 'Children painting with a teacher at a bright table',
    filters: ['Arts'],
  },
  {
    id: 'sports',
    title: 'Sports & Fitness',
    blurb: 'Football, fitness and teamwork',
    image: sceneImages.catSports,
    imageAlt: 'Children playing football together outdoors',
    filters: ['Sports'],
  },
  {
    id: 'music',
    title: 'Music & Performance',
    blurb: 'Piano, dance and the stage',
    image: sceneImages.catMusic,
    imageAlt: 'Guitars and a keyboard in a sunlit music room',
    filters: ['Music'],
  },
  {
    id: 'languages',
    title: 'Languages & Communication',
    blurb: 'French, debate and public speaking',
    image: sceneImages.catLanguages,
    imageAlt: 'A teacher explaining a diagram on a whiteboard to students',
    filters: ['Languages', 'Communication'],
  },
  {
    id: 'life-skills',
    title: 'Life Skills',
    blurb: 'Money, ideas and independence',
    image: sceneImages.catLifeSkills,
    imageAlt: 'Two students sharing a phone on a sofa',
    filters: ['Life Skills'],
  },
]

export const countClassesIn = (classes: CourseClass[], filters: ClassCategory[]) =>
  classes.filter((c) => filters.includes(c.category)).length

export const categoryHref = (filters: ClassCategory[]) =>
  `/classes?category=${encodeURIComponent(filters.join(','))}`
