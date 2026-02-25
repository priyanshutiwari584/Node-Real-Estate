/* services/favoriteService.ts */
import Favorite          from '../models/Favorite';
import Property          from '../models/Property';
import { AppError, IFavorite, IProperty } from '../types';

/* ── lazy-init the buyer's favorites doc ── */
const getOrInit = async (buyerId: string): Promise<IFavorite> => {
  let fav = await Favorite.findOne({ buyerId });
  if (!fav) fav = await Favorite.create({ buyerId, properties: [] });
  return fav;
};

/* ── add ── */
export const addFavorite = async (buyerId: string, propertyId: string): Promise<void> => {
  const property = await Property.findById(propertyId);
  if (!property || property.status !== 'approved')
    throw new AppError(404, 'Property not found or not approved');

  const fav = await getOrInit(buyerId);
  if (fav.properties.some(id => id.toString() === propertyId))
    throw new AppError(409, 'Already in favourites');

  fav.properties.push(propertyId as unknown as typeof fav.properties[0]);
  await fav.save();
};

/* ── remove ── */
export const removeFavorite = async (buyerId: string, propertyId: string): Promise<void> => {
  const fav = await getOrInit(buyerId);
  const idx = fav.properties.findIndex(id => id.toString() === propertyId);
  if (idx === -1) throw new AppError(404, 'Property not in favourites');

  fav.properties.splice(idx, 1);
  await fav.save();
};

/* ── list (populated) ── */
export const getFavorites = async (buyerId: string): Promise<IProperty[]> => {
  const fav = await Favorite.findOne({ buyerId }).populate<{ properties: IProperty[] }>('properties');
  return fav ? fav.properties : [];
};
