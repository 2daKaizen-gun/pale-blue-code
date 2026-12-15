import { Component, type ReactNode } from 'react'

/** If the 3D view breaks or cannot be downloaded, the rest of the page stays as it is (13-4). */
export default class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('[debris] 3D view unavailable, showing the list only', error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
