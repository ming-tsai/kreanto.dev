import type { Strings } from './en'

export const es: Strings = {
  hi: (name) => `Hola, soy ${name}.`,
  projects: 'Proyectos',
  projectsIntro:
    'Los nombres siguen ocultos hasta que un proyecto se publica. Elige un estado para filtrar la lista.',
  filter: 'Filtrar por estado',
  all: 'todos',
  whoami: '# kreanto.dev / quién soy',
  explorer: 'EXPLORADOR',
  linksHeading: 'ENLACES',
  archivedCount: (n) => `${n} archivados`,
  privacy: 'Privacidad',
  terms: 'Términos',
  liveCount: (n) => `${n} en vivo`,
  buildingCount: (n) => `${n} en desarrollo`,
  hiddenName: 'Nombre oculto hasta que el proyecto esté terminado',
  why: 'por qué',
  next: 'siguiente',
  by: (date) => `para el ${date}`,
  updated: 'actualizado',
  link: 'enlace',
  lastTouched: 'último cambio',
  overdue: 'atrasado',
  status: {
    building: 'en desarrollo',
    mvp: 'mvp',
    live: 'en vivo',
    paused: 'en pausa',
    archived: 'archivado',
  },
  meta: {
    title: 'Kreanto | El estudio de proyectos de Ming Tsai',
    description:
      'Ming Tsai, desarrollador full-stack y líder de equipo que usa IA para mejorar la calidad del código. Kreanto: ideas de software, lo que se está construyendo, lo que funciona y lo que se archivó.',
  },
  language: 'Idioma',
}
