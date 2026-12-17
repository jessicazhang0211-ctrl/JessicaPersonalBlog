import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import BlockArt, { PencilFilter, ProjectTitle } from './BlockArt'
import Scenery from './Scenery'
import { createPlayground, isPortrait, projectDrop, position, projects, tapsToFall, timeStep } from './blockPhysics'
import './projects.css'

// Only update the transforms while the blocks move. The artwork and links
// stay mounted throughout a drag, a collapse and a visit to a project.
function setupPlayground(section) {
  const stage = section.querySelector('.block-stage')
  const intro = section.querySelector('.blocks-intro')
  const resetButton = section.querySelector('.blocks-reset')
  const tiles = [...stage.querySelectorAll('.project-block')]
  const marker = stage.querySelector('.landing')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let simulation, scale, bounds, press, frame, lastFrame
  let elapsed = 0
  let suppressClick = false

  function paint() {
    simulation.blocks.forEach((block, i) => {
      const { x, y, angle } = position(block)
      const left = (x - block.w / 2) * scale
      const top = -(y + block.h / 2) * scale
      const transform = `translate3d(${left}px,${top}px,0) rotate(${angle}deg)`
      tiles[i].style.transform = transform
      if (press?.dragging && press.block === block) {
        const { dx, drop } = projectDrop(simulation.blocks, block, bounds)
        marker.hidden = Math.hypot(dx, drop) * scale < 5
        marker.style.transform = `translate(${dx * scale}px, ${drop * scale}px) ${transform}`
      }
    })
  }

  function tick(now) {
    frame = null
    elapsed += Math.max(0, Math.min((now - lastFrame) / 1000, 0.05))
    lastFrame = now
    let moving = true
    const skipMotion = reduced.matches && !press?.dragging
    // Keep the tap interval in real time, then fast-forward to the resting pose.
    if (skipMotion && !simulation.rocking) elapsed = 0.5
    while (elapsed >= timeStep && moving) {
      moving = simulation.step()
      elapsed -= timeStep
    }
    if (!moving) elapsed = 0
    if (!skipMotion || !moving) paint()
    if (moving) frame = requestAnimationFrame(tick)
  }

  function play() {
    if (frame != null) return
    lastFrame = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function reset() {
    cancelAnimationFrame(frame)
    frame = null
    elapsed = 0
    press?.tile.classList.remove('is-dragging')
    press = null
    marker.hidden = true
    simulation = createPlayground(bounds)
    section.classList.toggle('portrait-castle', isPortrait(bounds))
    section.classList.remove('rebuilding')
    paint()
  }

  function resize() {
    const { width, height, bottom } = stage.getBoundingClientRect()
    const wasPortrait = bounds && isPortrait(bounds)
    // Leave space for the heading in the starting layout only. The world
    // itself includes the whole area above the pencil line.
    const space = bottom - Math.max(intro.getBoundingClientRect().bottom, resetButton.getBoundingClientRect().bottom)
    const castleHeight = isPortrait({ w: width, h: height }) ? 755 : 695
    scale = Math.min(width / 1070, space / castleHeight)
    bounds = { w: width / scale, h: height / scale }
    projects.forEach((b, i) => {
      tiles[i].style.width = `${b.w * scale}px`
      tiles[i].style.height = `${b.h * scale}px`
    })
    const outside = b => {
      const { x, y } = position(b)
      return Math.abs(x) >= bounds.w / 2 || y >= bounds.h
    }
    if (!simulation || press || wasPortrait !== isPortrait(bounds) || simulation.blocks.some(outside)) return reset()
    simulation.resize(bounds)
    paint()
  }

  function pointerPosition(event) {
    const rect = stage.getBoundingClientRect()
    return {
      x: (event.clientX - rect.left - rect.width / 2) / scale,
      y: (rect.bottom - event.clientY) / scale,
    }
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || press) return
    suppressClick = false
    const tile = event.target.closest('.project-block')
    if (!tile) return
    const block = simulation.blocks[tiles.indexOf(tile)]
    const { x, y } = pointerPosition(event)
    const anchor = simulation.pickPoint(block, x, y)
    tile.setPointerCapture(event.pointerId)
    press = { tile, block, anchor, id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function move(event) {
    if (!press || press.id !== event.pointerId) return
    const { block, tile } = press
    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    if (!press.dragging) {
      if (Math.hypot(dx, dy) < 6) return
      press.dragging = true
      suppressClick = true
      section.classList.add('rebuilding')
      tile.classList.add('is-dragging')
      marker.style.width = tile.style.width
      marker.style.height = tile.style.height
      simulation.grab(block, press.anchor)
    }
    const { x, y } = pointerPosition(event)
    simulation.drag(x, y)
    play()
  }

  function release(event) {
    if (!press || (event.pointerId != null && event.pointerId !== press.id)) return
    const { tile, dragging } = press
    press = null
    if (!dragging) return
    tile.classList.remove('is-dragging')
    marker.hidden = true
    simulation.release()
    play()
  }

  function click(event) {
    if (suppressClick && event.detail) {
      event.preventDefault()
      return
    }
    if (event.target.closest('.blocks-reset')) return reset()
    if (event.target.closest('a') || press) return
    if (simulation.tap() === tapsToFall) section.classList.add('rebuilding')
    play()
  }

  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  observer.observe(intro)
  const listeners = { pointerdown: start, pointermove: move, pointerup: release,
    pointercancel: release, lostpointercapture: release, click }
  for (const [type, handler] of Object.entries(listeners)) section.addEventListener(type, handler)
  window.addEventListener('blur', release)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    for (const [type, handler] of Object.entries(listeners)) section.removeEventListener(type, handler)
    window.removeEventListener('blur', release)
  }
}

function ProjectPreview({ project }) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const page = dialog.current
    page.showModal()
    return () => page.close()
  }, [])
  return (
    <dialog ref={dialog} className="project-preview" aria-labelledby="preview-title"
      onCancel={() => { window.location.hash = 'projects' }}>
      <div className="preview-content">
        <div className="preview-art"><BlockArt project={project} /></div>
        <p>PROJECT {project.id}</p>
        <h2 id="preview-title">待上传</h2>
        <a href="#projects">← 返回项目积木</a>
      </div>
    </dialog>
  )
}

export default function ProjectBlocks() {
  const section = useRef(null)
  const [hash, setHash] = useState(window.location.hash)
  const project = projects.find(p => p.href === hash)

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useLayoutEffect(() => {
    // The browser may look for the fragment before React mounts the stage.
    if (window.location.hash === '#projects') section.current.scrollIntoView({ behavior: 'instant' })
    return setupPlayground(section.current)
  }, [])

  return (
    <>
      <section ref={section} id="projects" className="projects" aria-label="我的项目积木">
        <PencilFilter />
        <header className="blocks-intro">
          <h2 aria-label="My Projects"><ProjectTitle /></h2>
          <p>点击查看项目<i />拎住一角拖动<i />连点空白处推倒</p>
        </header>
        <div className="block-stage">
          <Scenery />
          <div className="landing" hidden />
          {projects.map(item => (
            <a key={item.id} href={item.href} className="project-block" draggable="false"
              aria-label={`项目 ${item.id}，待上传`}>
              <BlockArt project={item} />
            </a>
          ))}
        </div>
        <button type="button" className="blocks-reset">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8C10 -1 23 5 20 14S5 23 4 14M4 3L4.5 9L10 8" />
          </svg>
          重新搭建
        </button>
      </section>
      {project && <ProjectPreview project={project} />}
    </>
  )
}
