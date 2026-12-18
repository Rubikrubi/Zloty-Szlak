// Stitched felt emblems for the shop, cut from assets/originals/skills.png.
// The other wares reuse the pickups from the level.
import { path } from './world.js'

export function skillIcon(type) {
  return `<img class="skill-icon" alt="" aria-hidden="true" draggable="false" src="${path('skill-' + type)}">`
}
