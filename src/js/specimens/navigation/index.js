/**
 * NAVIGATION BAR drawer: the designs on library/navigation.html, in display order.
 * Each id is a pair of files in this folder: <id>.js (meta + mount) and <id>.css.
 * To add a design: copy ../_template.js + ../_template.css here, rename both, add the id below.
 */

export default [
  'ink-underline',
  'magnetic',
  'scroll-hide',
  'hamburger-tear',
  'circle-reveal',
  'fold-dropdown',
  'elastic-sidebar',
  'dock',
  'breadcrumb-trail',
  'gooey-pagination',
  'load-in',
  'paper-tabs',
  'sticky-index',
  'book-tabs', // builds on paper-tabs
  // One per motion-effect family, in taxonomy order (shared bits: _nav.js + _nav.css)
  'displace-navbar', // Deformation
  'extend-breadcrumbs', // Scaling
  'wrap-sidebar', // Folding
  'break-pagination', // Fragmentation
  'liquefy-tabs', // Phase-change
  'skid-navbar', // Sliding
  'catapult-menu', // Rising
  'dive-dropdown', // Falling
  'crawl-breadcrumbs', // Locomotion
  'glide-sidebar', // Floating
  'ballistic-pagination', // Path-following
  'corkscrew-navbar', // Rotating
  'orbit-menu', // Orbiting
  'cam-tabs', // Mechanical-motion
  'damped-tabs', // Oscillating
  'ricochet-navbar', // Bouncing
  'chain-dropdown', // Physics-based-motion
  'follow-menu', // Secondary-motion
  'swarm-navbar', // Particle-motion
  'brownian-pagination', // Procedural-motion
  'blur-sidebar', // Motion-trail
  'pluck-breadcrumbs', // Wave-propagation
  'turbulence-dropdown', // Fluid-flow
  'holo-tabs', // Light-effect
  'pixel-burger', // Glitching
  // Second round: one more per motion-effect family, in taxonomy order
  'morph-pagination', // Deformation
  'expand-tabs', // Scaling
  'concertina-breadcrumbs', // Folding
  'shatter-dropdown', // Fragmentation
  'frost-sidebar', // Phase-change
  'scrape-navbar', // Sliding
  'eject-menu', // Rising
  'freefall-dropdown', // Falling
  'fly-breadcrumbs', // Locomotion
  'levitate-tabs', // Floating
  'spline-sidebar', // Path-following
  'somersault-navbar', // Rotating
  'ellipse-dropdown', // Orbiting
  'gear-pagination', // Mechanical-motion
  'resonance-navbar', // Oscillating
  'recoil-tabs', // Bouncing
  'reach-sidebar', // Physics-based-motion
  'windup-menu', // Secondary-motion
  'sand-tabs', // Particle-motion
  'boil-navbar', // Procedural-motion
  'echo-pagination', // Motion-trail
  'ripple-sidebar', // Wave-propagation
  'vortex-menu', // Fluid-flow
  'caustic-breadcrumbs', // Light-effect
  'sort-breadcrumbs', // Glitching
];
// Add new ids at the END so existing card numbers (used as >Element>N) never shift.
