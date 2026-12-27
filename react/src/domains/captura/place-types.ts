
const ES: Record<string, string> = {
  restaurant: 'Restaurante', cafe: 'Cafetería', bar: 'Bar', bakery: 'Panadería', food: 'Comida', meal_takeaway: 'Para llevar', meal_delivery: 'A domicilio',
  store: 'Tienda', clothing_store: 'Ropa', shoe_store: 'Zapatería', jewelry_store: 'Joyería', furniture_store: 'Muebles', hardware_store: 'Ferretería', home_goods_store: 'Hogar',
  supermarket: 'Supermercado', grocery_store: 'Alimentación', convenience_store: 'Tienda 24 h', florist: 'Floristería', book_store: 'Librería', pet_store: 'Mascotas',
  beauty_salon: 'Salón de belleza', hair_care: 'Peluquería', hair_salon: 'Peluquería', barber_shop: 'Barbería', nail_salon: 'Uñas', spa: 'Spa', gym: 'Gimnasio', fitness_center: 'Fitness',
  dentist: 'Dentista', doctor: 'Médico', hospital: 'Hospital', pharmacy: 'Farmacia', physiotherapist: 'Fisioterapia', veterinary_care: 'Veterinario', health: 'Salud',
  lodging: 'Alojamiento', hotel: 'Hotel', car_repair: 'Taller', car_dealer: 'Concesionario', car_wash: 'Lavado de coches', gas_station: 'Gasolinera',
  real_estate_agency: 'Inmobiliaria', lawyer: 'Abogado', accounting: 'Gestoría', insurance_agency: 'Seguros', travel_agency: 'Agencia de viajes',
  stadium: 'Estadio', sports_complex: 'Complejo deportivo', sports_club: 'Club deportivo', park: 'Parque', school: 'Escuela', university: 'Universidad',
  church: 'Iglesia', museum: 'Museo', night_club: 'Discoteca', electrician: 'Electricista', plumber: 'Fontanero', locksmith: 'Cerrajero', painter: 'Pintor',
  argentinian_restaurant: 'Restaurante argentino', italian_restaurant: 'Restaurante italiano', pizza_restaurant: 'Pizzería', hamburger_restaurant: 'Hamburguesería',
  coffee_shop: 'Cafetería', ice_cream_shop: 'Heladería', steak_house: 'Parrilla', sushi_restaurant: 'Sushi', mexican_restaurant: 'Restaurante mexicano',
};
const SKIP = new Set(['point_of_interest', 'establishment', 'premise', 'political', 'locality', 'geocode']);

export function humanType(t: string): string {
  const k = String(t || '').trim().toLowerCase();
  if (!k || SKIP.has(k)) return '';
  if (ES[k]) return ES[k];
  const s = k.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function typeTags(list: Array<string | undefined>, max = 5): string[] {
  const out: string[] = [];
  for (const raw of list) {
    const v = /^[a-z_]+$/.test(String(raw || '')) ? humanType(String(raw)) : String(raw || '').trim();
    if (!v || v === '—' || v === '-') continue;
    if (out.some((o) => o.toLowerCase() === v.toLowerCase())) continue;
    out.push(v);
    if (out.length >= max) break;
  }
  return out;
}
