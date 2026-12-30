import express, { Express, Request, RequestHandler, Response } from 'express'
import { Repository } from 'typeorm'
import { Restaurant } from './entities/Restaurant'

const MAX_LOGO_LENGTH = 300_000
const LOGO_PATTERN = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/

// Must be registered before the global JSON parser, whose 100kb limit is too
// small for a logo.
export const businessBodyParser = express.json({ limit: '400kb' })

const businessResponse = (restaurant: Restaurant | null) => ({
  name: restaurant?.name || null,
  brandColor: restaurant?.brandColor || null,
  logo: restaurant?.logo || null
})

export const registerBusinessRoutes = (
  app: Express,
  getRepository: () => Repository<Restaurant>,
  ...adminOnly: RequestHandler[]
) => {
  // Each installation serves a single restaurant (see /auth/bootstrap).
  const loadBusiness = async () => {
    const [restaurant] = await getRepository().find({
      select: { id: true, name: true, brandColor: true, logo: true },
      order: { id: 'ASC' },
      take: 1
    })
    return restaurant || null
  }

  app.get('/public/business', async (_req: Request, res: Response) => {
    try {
      res.json(businessResponse(await loadBusiness()))
    } catch (error) {
      console.error('Business error:', error)
      res.status(500).json({ error: 'Error al obtener los datos del negocio' })
    }
  })

  app.put('/business', ...adminOnly, async (req: Request, res: Response) => {
    try {
      const { name, brandColor, logo } = req.body || {}
      const changes: Partial<Restaurant> = {}

      if (name !== undefined) {
        const trimmed = typeof name === 'string' ? name.trim() : ''
        if (!trimmed || trimmed.length > 80) return res.status(400).json({ error: 'El nombre debe tener entre 1 y 80 caracteres' })
        changes.name = trimmed
      }
      if (brandColor !== undefined) {
        if (brandColor !== null && (typeof brandColor !== 'string' || !/^#[0-9a-f]{6}$/i.test(brandColor))) {
          return res.status(400).json({ error: 'El color debe tener el formato #RRGGBB' })
        }
        changes.brandColor = brandColor === null ? null : brandColor.toLowerCase()
      }
      if (logo !== undefined) {
        if (logo !== null && (typeof logo !== 'string' || logo.length > MAX_LOGO_LENGTH || !LOGO_PATTERN.test(logo))) {
          return res.status(400).json({ error: 'El logo debe ser una imagen PNG, JPG o WebP más liviana' })
        }
        changes.logo = logo
      }
      if (Object.keys(changes).length === 0) return res.status(400).json({ error: 'No hay cambios para guardar' })

      const restaurant = await loadBusiness()
      if (!restaurant) return res.status(404).json({ error: 'El negocio todavía no está configurado' })
      await getRepository().update(restaurant.id!, changes)
      res.json(businessResponse({ ...restaurant, ...changes }))
    } catch (error) {
      console.error('Update business error:', error)
      res.status(500).json({ error: 'Error al guardar los datos del negocio' })
    }
  })
}
