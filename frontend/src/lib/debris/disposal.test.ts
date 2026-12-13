import { describe, it, expect } from 'vitest'
import data from '../../data/debris.json'
import { BORDER_KM, chooseDisposal, circularSpeed, pushFuelKg, ROCKET_KG } from './disposal'

describe('chooseDisposal', () => {
  it('a low object goes down, a high one goes far', () => {
    expect(chooseDisposal(960, 980).direction).toBe('down')
    expect(chooseDisposal(1590, 1610).direction).toBe('far')
  })

  it('anything passing below 550 km is left alone, however high its other end', () => {
    expect(chooseDisposal(540, 900).direction).toBe('leave')
    expect(chooseDisposal(540, 1990).borderline).toBe(false)
  })

  it('the direction switches at about 1,245 km, where the disputed band starts', () => {
    expect(chooseDisposal(1244, 1244).direction).toBe('down')
    expect(chooseDisposal(1246, 1246).direction).toBe('far')
    expect(BORDER_KM[0]).toBe(1245)
  })

  it('only altitudes where the criteria disagree are marked', () => {
    expect(chooseDisposal(1236, 1236).borderline).toBe(false) // both say down
    expect(chooseDisposal(1300, 1300).borderline).toBe(true)
    expect(chooseDisposal(1401, 1401).borderline).toBe(false) // both say far
  })

  it('going nowhere costs nothing, never less', () => {
    expect(chooseDisposal(500, 500).downMs).toBe(0)
    expect(chooseDisposal(2100, 2100).farMs).toBe(0)
  })
})

describe('speed and fuel', () => {
  it('a circular orbit at 400 km moves at about 7.67 km/s', () => {
    expect(circularSpeed(400) / 1000).toBeCloseTo(7.67, 2)
  })

  it.each([
    [760, 'down', 112, 32],
    [970, 'down', 220, 62],
    [1600, 'far', 191, 54],
  ] as const)('SL-8 at %i km: %s, %i m/s, about %i kg of fuel', (km, direction, ms, kg) => {
    const d = chooseDisposal(km, km)
    const deltaV = direction === 'down' ? d.downMs : d.farMs
    expect(d.direction).toBe(direction)
    expect(Math.round(deltaV)).toBe(ms)
    expect(Math.round(pushFuelKg(1434, deltaV))).toBe(kg)
  })

  it('has no mass for SL-14, so no fuel figure can be made up', () => {
    expect(ROCKET_KG['SL-14']).toBeNull()
  })
})

// A refreshed snapshot may move an object or two across a line; then update these on purpose.
describe('the committed snapshot', () => {
  const answers = data.items.map((d) => chooseDisposal(d.perigeeKm, d.apogeeKm))
  const count = (direction: string) => answers.filter((a) => a.direction === direction).length

  it('391 objects: 291 down, 93 far, 7 left alone, 5 disputed', () => {
    expect(data.items).toHaveLength(391)
    expect([count('down'), count('far'), count('leave')]).toEqual([291, 93, 7])
    expect(answers.filter((a) => a.borderline)).toHaveLength(5)
  })

  it('has no elongated orbits and no object twice', () => {
    expect(data.items.every((d) => d.apogeeKm <= 2000)).toBe(true)
    expect(new Set(data.items.map((d) => d.id)).size).toBe(data.items.length)
  })
})
