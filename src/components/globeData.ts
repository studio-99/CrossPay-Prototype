import { feature } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'
import type { Feature, FeatureCollection, Geometry } from 'geojson'

export type GlobeCity = {
  name: string
  shortName: string
  country: string
  lat: number
  lng: number
  isHub?: boolean
}

export type GlobeArc = {
  startLat: number
  startLng: number
  endLat: number
  endLng: number
  destination: string
}

export const globeCities: GlobeCity[] = [
  { name: 'Kolkata', shortName: 'Kolkata', country: 'India', lat: 22.5726, lng: 88.3639, isHub: true },
  { name: 'New York', shortName: 'New York', country: 'USA', lat: 40.7128, lng: -74.006 },
  { name: 'London', shortName: 'London', country: 'UK', lat: 51.5072, lng: -0.1276 },
  { name: 'Dubai', shortName: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Singapore', shortName: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Sydney', shortName: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 },
  { name: 'Toronto', shortName: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832 },
  { name: 'Berlin', shortName: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.405 },
]

const hub = globeCities[0]
export const globeArcs: GlobeArc[] = globeCities.slice(1).map((city) => ({
  startLat: hub.lat,
  startLng: hub.lng,
  endLat: city.lat,
  endLng: city.lng,
  destination: city.country,
}))

export const globeLabels = globeCities.filter((city) => ['Kolkata', 'New York', 'London', 'Dubai'].includes(city.name))
export const globeCountries = (feature(world, world.objects.countries) as FeatureCollection<Geometry>).features as Feature<Geometry>[]
