// Both readings use the same solar time convention. East of the reference
// meridian is positive. For the exercise the ship's local time is fixed at noon.
export const shipNoon = 12 * 60
export const latitudeChoices = [0, 30, 50, 60] as const

export const radians = (degrees: number) => (degrees * Math.PI) / 180

export function seaPosition(portMinutes: number, fast: boolean, latitude: number) {
  const watch = portMinutes + (fast ? 4 : 0)
  const longitude = (shipNoon - portMinutes) / 4
  const estimate = (shipNoon - watch) / 4
  // Distance along the selected parallel, using a mean-radius sphere.
  const degreeKm = 6371 * radians(1) * Math.cos(radians(latitude))
  return {
    watch,
    longitude,
    estimate,
    degreeKm,
    errorKm: Math.abs(estimate - longitude) * degreeKm,
  }
}
