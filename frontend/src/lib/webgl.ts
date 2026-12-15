/**
 * Can this browser draw in 3D at all? Asked before the 3D code is downloaded, so a browser without
 * WebGL neither fetches three.js nor shows an error (13-4).
 *
 * The context made for the question is given back at once: browsers allow only a few at a time.
 */
export function webglAvailable(
  makeCanvas: () => HTMLCanvasElement = () => document.createElement('canvas'),
): boolean {
  try {
    const gl = makeCanvas().getContext('webgl2') // three.js needs WebGL 2
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
