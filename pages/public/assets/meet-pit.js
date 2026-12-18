// The static page provides a poster, direct film links and host instructions.
const section = document.querySelector('#meet-pit')
const frame = section.querySelector('.pit-film')
const files = section.querySelector('#pit-files')
const feedback = section.querySelector('[role="status"]')
const controls = section.querySelector('#pit-controls').content.firstElementChild.cloneNode(true)
const hero = document.querySelectorAll('#home video')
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

let player
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
let inView = false
let autoplayPending = true
let startTimer

function canAutoplay() {
    return inView && !document.hidden && motion.matches
}

function startPlayback(video) {
    autoplayPending = false
    video.play().catch(error => {
        // A browser can require a gesture even for muted playback.
        if (error.name === 'NotAllowedError' && video === player && video.paused) video.muted = false
    })
}

function updateAutoplay() {
    clearTimeout(startTimer)
    if (!canAutoplay()) {
        // Only resume a film we paused ourselves. Never restart a finished film.
        if (!player.paused && player.muted) {
            player.pause()
            autoplayPending = true
        }
        return
    }

    if (!autoplayPending || player.ended || player.error) return
    // Skip brief crossings on the way to sections further down the page.
    startTimer = setTimeout(() => {
        const video = player
        if (!video.paused || !autoplayPending || !canAutoplay()) return
        video.muted = true
        if (!video.currentTime) video.textTracks[0].mode = 'showing'
        startPlayback(video)
    }, 250)
}

function coordinatePlayback(event) {
    const active = event.target
    if (active.paused || !active.isConnected) return
    if (active === player) autoplayPending = false
    for (const other of hero) {
        if (active === player) other.autoplay = false
        if (other !== active) other.pause()
    }
    if (active !== player) player.pause()
}

function showFailure(video, track, isCaption) {
    if (video !== player || !video.contains(track)) return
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
            player.load()
        }
        player.focus({ preventScroll: true })
    })
    feedback.replaceChildren(message, retry)
    feedback.after(files)
}

function watchCaptions(video, track) {
    track.addEventListener('error', () => showFailure(video, track, true))
}

function mountFilm(lang) {
    const next = section.querySelector(`#pit-${lang}`).content.querySelector('video').cloneNode(true)
    const captionsOn = player?.textTracks[0]?.mode === 'showing'
    const previous = player
    const switchingDuringPlayback = previous && !previous.paused && canAutoplay()
    player = next
    if (previous) {
        if (previous.ended) autoplayPending = true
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
        startPlayback(next)
    } else {
        updateAutoplay()
    }
}

// Native change only fires when the choice actually changes.
controls.addEventListener('change', event => mountFilm(event.target.value))
mountFilm(controls.querySelector(':checked').value)
frame.before(controls)
for (const video of hero) video.addEventListener('play', coordinatePlayback)

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        inView = entries.at(-1).intersectionRatio >= 0.5
        updateAutoplay()
    }, { threshold: 0.5 })
    observer.observe(frame)
    document.addEventListener('visibilitychange', updateAutoplay)
    motion.addEventListener('change', updateAutoplay)
}
