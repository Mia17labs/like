export const GOOGLE_TYPES = [
'restaurant',
'cafe',
'bar',
'bakery',
'meal_takeaway',
'meal_delivery',
'pizza_restaurant',
'seafood_restaurant',
'steak_house',
'sushi_restaurant',
'ice_cream_shop',
'coffee_shop',
'night_club',
'hair_salon',
'beauty_salon',
'spa',
'nail_salon',
'barber_shop',
'gym',
'yoga_studio',
'dentist',
'doctor',
'veterinary_care',
'pharmacy',
'physiotherapist',
'chiropractor',
'hospital',
'medical_lab',
'car_repair',
'car_dealer',
'car_wash',
'gas_station',
'plumber',
'electrician',
'roofing_contractor',
'painter',
'locksmith',
'moving_company',
'real_estate_agency',
'lawyer',
'accounting',
'insurance_agency',
'travel_agency',
'florist',
'pet_store',
'clothing_store',
'shoe_store',
'jewelry_store',
'hardware_store',
'furniture_store',
'home_goods_store',
'electronics_store',
'book_store',
'convenience_store',
'supermarket',
'grocery_store',
'liquor_store',
'hotel',
'lodging',
'campground',
'laundry',
'tailor',
'storage',
'funeral_home',
'cemetery',
'church',
'mosque',
'synagogue',
'school',
'primary_school',
'secondary_school',
'university',
'library',
'museum',
'art_gallery',
'movie_theater',
'amusement_park',
'bowling_alley',
'casino',
'park',
'zoo',
'aquarium',
'tourist_attraction',
'stadium',
'performing_arts_theater',
'courier_service',
'post_office',
'bank',
'atm',
'bus_station',
'taxi_stand',
'parking',
'car_rental',
'bicycle_store',
'auto_parts_store',
'tire_shop',
'tanning_studio',
'makeup_artist',
'dental_clinic',
'medical_center',
'medical_clinic',
'skin_care_clinic',
'wellness_center',
'foot_care',
'tour_agency',
'shipping_service',
'catering_service',
'employment_agency',
'coworking_space',
'business_center',
'shopping_mall',
'department_store',
'discount_store',
'sporting_goods_store',
'toy_store',
'cosmetics_store',
'cell_phone_store',
'butcher_shop',
'warehouse_store',
'thrift_store',
'gift_shop',
'bed_and_breakfast',
'guest_house',
'golf_course',
'water_park',
'ski_resort',
'swimming_pool',
'tennis_court',
'concert_hall',
'comedy_club',
'live_music_venue',
'sports_club',
'video_arcade',
'botanical_garden',
'banquet_hall',
'wedding_venue',
'event_venue',
'train_station',
'subway_station',
'light_rail_station',
'transit_station',
'ferry_terminal',
'park_and_ride',
'bus_stop',
'tram_stop',
'taxi_service',
'electric_vehicle_charging_station',
'truck_stop',
'rest_stop',
];

export interface SectorDef {
  id: string;
  label: string;
  types: string[];
}

export const SECTORS: SectorDef[] = [
  { id: 'comida', label: 'Comida', types: ['restaurant', 'cafe', 'bar', 'bakery', 'meal_takeaway', 'meal_delivery', 'pizza_restaurant', 'seafood_restaurant', 'steak_house', 'sushi_restaurant', 'ice_cream_shop', 'coffee_shop'] },
  { id: 'ocio', label: 'Ocio y noches', types: ['night_club', 'movie_theater', 'amusement_park', 'bowling_alley', 'casino', 'park', 'zoo', 'aquarium', 'tourist_attraction', 'stadium', 'performing_arts_theater', 'museum', 'art_gallery', 'library', 'golf_course', 'water_park', 'ski_resort', 'swimming_pool', 'tennis_court', 'concert_hall', 'comedy_club', 'live_music_venue', 'sports_club', 'video_arcade', 'botanical_garden', 'banquet_hall', 'wedding_venue', 'event_venue'] },
  { id: 'belleza', label: 'Belleza', types: ['hair_salon', 'beauty_salon', 'spa', 'nail_salon', 'barber_shop', 'tanning_studio', 'makeup_artist'] },
  { id: 'salud', label: 'Salud y deporte', types: ['gym', 'yoga_studio', 'dentist', 'doctor', 'veterinary_care', 'pharmacy', 'physiotherapist', 'chiropractor', 'hospital', 'medical_lab', 'dental_clinic', 'medical_center', 'medical_clinic', 'skin_care_clinic', 'wellness_center', 'foot_care'] },
  { id: 'motor', label: 'Motor', types: ['car_repair', 'car_dealer', 'car_wash', 'gas_station', 'parking', 'car_rental', 'bicycle_store', 'auto_parts_store', 'tire_shop', 'bus_station', 'taxi_stand'] },
  { id: 'transporte', label: 'Transporte', types: ['train_station', 'subway_station', 'light_rail_station', 'transit_station', 'ferry_terminal', 'park_and_ride', 'bus_stop', 'tram_stop', 'taxi_service', 'electric_vehicle_charging_station', 'truck_stop', 'rest_stop'] },
  { id: 'hogar', label: 'Hogar y servicios', types: ['plumber', 'electrician', 'roofing_contractor', 'painter', 'locksmith', 'moving_company', 'laundry', 'tailor', 'storage', 'courier_service', 'post_office', 'funeral_home', 'cemetery', 'tour_agency', 'shipping_service', 'catering_service', 'employment_agency', 'coworking_space', 'business_center'] },
  { id: 'pro', label: 'Profesionales', types: ['real_estate_agency', 'lawyer', 'accounting', 'insurance_agency', 'travel_agency', 'bank', 'atm', 'school', 'primary_school', 'secondary_school', 'university'] },
  { id: 'tiendas', label: 'Tiendas y hotel', types: ['florist', 'pet_store', 'clothing_store', 'shoe_store', 'jewelry_store', 'hardware_store', 'furniture_store', 'home_goods_store', 'electronics_store', 'book_store', 'convenience_store', 'supermarket', 'grocery_store', 'liquor_store', 'hotel', 'lodging', 'campground', 'shopping_mall', 'department_store', 'discount_store', 'sporting_goods_store', 'toy_store', 'cosmetics_store', 'cell_phone_store', 'butcher_shop', 'warehouse_store', 'thrift_store', 'gift_shop', 'bed_and_breakfast', 'guest_house'] },
  { id: 'culto', label: 'Culto', types: ['church', 'mosque', 'synagogue'] },
];

export function sectorTypes(ids?: unknown, max?: number): string[] {
  const want = Array.isArray(ids) ? ids.map((x) => String(x)) : [];
  const out: string[] = [];
  const seen: Record<string, boolean> = {};
  for (const s of SECTORS) {
    if (want.indexOf(s.id) < 0) continue;
    for (const t of s.types) {
      if (!seen[t]) {
        seen[t] = true;
        out.push(t);
      }
    }
  }
  const m = Math.max(1, Math.min(max || out.length || 1, out.length));
  return out.slice(0, m);
}

export function autoTypes(n?: number): string[] {
  const len = GOOGLE_TYPES.length;
  const count = Math.max(4, Math.min(Number(n) || 10, len));
  if (count >= len) return GOOGLE_TYPES.slice();
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(GOOGLE_TYPES[Math.floor((i * len) / count)]);
  return out;
}

export const NOM_CATS = [
    { q: 'shop', label: 'Tiendas' }, { q: 'shop=clothes', label: 'Ropa' }, { q: 'shop=hairdresser', label: 'Peluquerías' }, { q: 'shop=beauty', label: 'Belleza' }, { q: 'shop=bakery', label: 'Panaderías' }, { q: 'shop=florist', label: 'Floristerías' }, { q: 'shop=car_repair', label: 'Talleres' }, { q: 'shop=furniture', label: 'Muebles' }, { q: 'shop=electronics', label: 'Electrónica' }, { q: 'shop=jewelry', label: 'Joyería' }, { q: 'shop=pet', label: 'Mascotas' }, { q: 'shop=convenience', label: 'Convenience' }, { q: 'shop=supermarket', label: 'Supermercados' },
    { q: 'amenity=restaurant', label: 'Restaurantes' }, { q: 'amenity=cafe', label: 'Cafeterías' }, { q: 'amenity=bar', label: 'Bares' }, { q: 'amenity=pub', label: 'Pubs' }, { q: 'amenity=fast_food', label: 'Comida rápida' }, { q: 'amenity=ice_cream', label: 'Heladerías' }, { q: 'amenity=dentist', label: 'Dentistas' }, { q: 'amenity=doctors', label: 'Médicos' }, { q: 'amenity=veterinary', label: 'Veterinarios' }, { q: 'amenity=pharmacy', label: 'Farmacias' }, { q: 'amenity=clinic', label: 'Clínicas' }, { q: 'amenity=hospital', label: 'Hospitales' }, { q: 'amenity=bank', label: 'Bancos' }, { q: 'amenity=fuel', label: 'Gasolineras' }, { q: 'amenity=car_wash', label: 'Lavado' }, { q: 'amenity=parking', label: 'Parking' },
    { q: 'office=lawyer', label: 'Abogados' }, { q: 'office=accountant', label: 'Gestorías' }, { q: 'office=estate_agent', label: 'Inmobiliarias' }, { q: 'office=insurance', label: 'Seguros' }, { q: 'office=travel_agent', label: 'Viajes' }, { q: 'office=it', label: 'IT' },
    { q: 'craft=electrician', label: 'Electricistas' }, { q: 'craft=plumber', label: 'Fontaneros' }, { q: 'craft=hairdresser', label: 'Peluquerías craft' }, { q: 'craft=carpenter', label: 'Carpinteros' }, { q: 'craft=painter', label: 'Pintores' }, { q: 'craft=photographer', label: 'Fotógrafos' },
    { q: 'leisure=fitness_centre', label: 'Gimnasios' }, { q: 'leisure=sports_centre', label: 'Deportes' }, { q: 'tourism=hotel', label: 'Hoteles' }, { q: 'tourism=apartment', label: 'Apartamentos' }, { q: 'tourism=guest_house', label: 'Hostales' }
];

export const OVERPASS_MIRRORS = [
'https://lz4.overpass-api.de/api/interpreter',
'https://overpass-api.de/api/interpreter',
'https://overpass.kumi.systems/api/interpreter',
'https://overpass.osm.ch/api/interpreter'
];

export function humanizeType(ty?: string | null) {
    if (!ty)
        return "";
    return String(ty)
        .replace(/_/g, " ")
        .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
}

export function typeLabel(typeId?: string, displayName?: string) {
    if (displayName && String(displayName).trim())
        return String(displayName).trim();
    const h = humanizeType(typeId);
    return h || "—";
}

export function typeEs(ty?: string, displayName?: string) {
    return typeLabel(ty, displayName);
}
export function osmSector(tags?: Record<string, string | undefined> | null) {
tags = tags || {};
    const v = tags.shop || tags.amenity || tags.office || tags.craft ||
        (tags.leisure === "fitness_centre" ? "fitness_centre" : "");

    return humanizeType(v) || "—";
}
