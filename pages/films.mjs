// Shared by the static page, build headers and Worker. Keep routes exact.
export const openingFilm = '/assets/agdf.mp4'
export const pitFilms = [
    { lang: 'en', label: 'English' },
    { lang: 'de', label: 'Deutsch' },
].map(({ lang, label }) => {
    const path = `/assets/meet-pit/${lang}`
    return { lang, label, src: path + '.mp4', poster: path + '.jpg', captions: path + '.vtt' }
})

export const filmPaths = [openingFilm, ...pitFilms.map(film => film.src)]
