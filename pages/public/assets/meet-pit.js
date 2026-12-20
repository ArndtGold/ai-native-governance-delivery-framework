// The static page provides a poster, direct film links and host instructions.
const section = document.querySelector('#meet-pit')
const frame = section.querySelector('.pit-film')
const files = section.querySelector('#pit-files')
const feedback = section.querySelector('[role="status"]')
const controls = section.querySelector('#pit-controls').content.firstElementChild.cloneNode(true)
const opening = document.querySelector('#home video:not([autoplay])')
const menu = document.querySelector('.mobile-nav')

document.querySelector('header').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]')
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    menu.open = false
    if (link.hash === '#meet-pit') {
        // Let normal fragment navigation update history and scroll just once.
        requestAnimationFrame(() => section.querySelector('h2').focus({ preventScroll: true }))
    }
})

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary').focus()
    }
})

const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const home = { frame: opening, video: opening, pending: true }
const pit = { frame, video: null, pending: true }
const films = [home, pit]

function canAutoplay(film) {
    return film.inView && !document.hidden && motion.matches
}

function startPlayback(film) {
    const video = film.video
    film.pending = false
    video.play().catch(error => {
        // A browser can require a gesture even for muted playback.
        if (error.name === 'NotAllowedError' && video === film.video && video.paused) video.muted = false
    })
}

function updateAutoplay(film) {
    const video = film.video
    clearTimeout(film.timer)
    if (!canAutoplay(film)) {
        // Only resume a film we paused ourselves. Never restart a finished film.
        if (!video.paused && video.muted) {
            video.pause()
            film.pending = true
        }
        return
    }

    if (!film.pending || video.ended || video.error) return
    // Skip brief crossings on the way to sections further down the page.
    film.timer = setTimeout(() => {
        if (video !== film.video || !video.paused || !film.pending || !canAutoplay(film)) return
        video.muted = true
        if (film === pit && !video.currentTime) video.textTracks[0].mode = 'showing'
        startPlayback(film)
    }, 250)
}

function coordinatePlayback(event) {
    const active = event.target
    if (active.paused || !active.isConnected) return
    for (const film of films) {
        if (film.video === active) film.pending = false
        else film.video.pause()
    }
}

const openingStatus = document.querySelector('#opening-status')
const recovery = document.querySelector('#opening-recovery').content.firstElementChild

function showOpeningFailure() {
    // WebKit can leave the failed player at 0:00 with paused === false.
    // Restore the native Play control and wait for a deliberate retry.
    clearTimeout(home.timer)
    home.pending = false
    opening.pause()
    openingStatus.replaceChildren(recovery)
}

function retryOpening() {
    recovery.remove()
    // Keep load and play together in the gesture, including with reduced motion.
    opening.load()
    startPlayback(home)
    opening.focus({ preventScroll: true })
}

// A failed <source> need not set video.error. Ignore the separate no-script player.
opening.querySelector('source').addEventListener('error', showOpeningFailure)
opening.addEventListener('error', showOpeningFailure)
recovery.querySelector('button').addEventListener('click', retryOpening)
opening.addEventListener('play', () => {
    if (recovery.isConnected && !opening.paused) retryOpening()
})

function showFailure(video, track, isCaption) {
    if (video !== pit.video || !video.contains(track)) return
    if (isCaption && video.error) return

    const message = document.createElement('p')
    message.textContent = `The ${track.label} ${isCaption ? 'captions' : 'film'} could not be loaded.`
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.className = 'btn-nav mt-2'
    retry.textContent = isCaption ? 'Retry captions' : 'Retry film'
    retry.addEventListener('click', () => {
        feedback.replaceChildren()
        files.remove()
        if (isCaption) {
            // Replacing the timed text alone preserves playback and position.
            const replacement = track.cloneNode()
            watchCaptions(video, replacement)
            track.replaceWith(replacement)
            replacement.track.mode = 'showing'
        } else {
            mountFilm(track.srclang)
            pit.video.load()
        }
        pit.video.focus({ preventScroll: true })
    })
    feedback.replaceChildren(message, retry)
    feedback.after(files)
}

function watchCaptions(video, track) {
    track.addEventListener('error', () => showFailure(video, track, true))
}

function mountFilm(lang) {
    const next = section.querySelector(`#pit-${lang}`).content.querySelector('video').cloneNode(true)
    const previous = pit.video
    const captionsOn = previous?.textTracks[0]?.mode === 'showing'
    const switchingDuringPlayback = previous && !previous.paused && canAutoplay(pit)
    pit.video = next
    if (previous) {
        if (previous.ended) pit.pending = true
        previous.pause()
        previous.replaceChildren()
        previous.removeAttribute('src')
        previous.load()
    }

    const track = next.querySelector('track')
    watchCaptions(next, track)
    next.addEventListener('error', () => showFailure(next, next.querySelector('track'), false))
    next.addEventListener('play', coordinatePlayback)
    frame.replaceChildren(next)
    feedback.replaceChildren()
    files.remove()
    if (captionsOn) track.track.mode = 'showing'
    if (switchingDuringPlayback) {
        // The language change is a user gesture. Preserve their sound and caption choices.
        next.muted = previous.muted
        startPlayback(pit)
    } else {
        updateAutoplay(pit)
    }
}

// Native change only fires when the choice actually changes.
controls.addEventListener('change', event => mountFilm(event.target.value))
mountFilm(controls.querySelector(':checked').value)
frame.before(controls)
opening.addEventListener('play', coordinatePlayback)

if ('IntersectionObserver' in window) {
    for (const film of films) {
        const observer = new IntersectionObserver(entries => {
            film.inView = entries.at(-1).intersectionRatio >= 0.5
            updateAutoplay(film)
        }, { threshold: 0.5, rootMargin: '-64px 0px 0px' }) // Exclude the fixed header.
        observer.observe(film.frame)
    }
    const refresh = () => films.forEach(updateAutoplay)
    document.addEventListener('visibilitychange', refresh)
    motion.addEventListener('change', refresh)
}
